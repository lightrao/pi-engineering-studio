// No real services or approvals. Import adapter code only after isolating its paths.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { codeServers, convertServer, loadAdapter } from '../.pi/role-tools/servers.mjs';

const pkg = resolve(process.argv[2] ?? join(process.env.PI_CODING_AGENT_DIR || join(homedir(), '.pi/agent'), 'npm/node_modules/pi-mcp-adapter'));
const template = JSON.parse(readFileSync(new URL('../.pi/mcp-adapter.json', import.meta.url)));
const home = mkdtempSync(join(tmpdir(), 'studio-approval-'));
const original = process.cwd();
try {
  const cwd = join(home, 'project');
  const agent = join(home, '.pi/agent');
  mkdirSync(agent, { recursive: true });
  mkdirSync(join(cwd, '.pi'), { recursive: true });
  process.chdir(cwd);
  for (const key of Object.keys(process.env)) if (/^(PI_|MCP_|XDG_)/.test(key)) delete process.env[key];
  Object.assign(process.env, { HOME: home, USERPROFILE: home, PI_CODING_AGENT_DIR: agent });
  const adapter = await loadAdapter(pkg);
  const { getPiGlobalConfigPath, loadMcpConfigWithSources } = adapter.config;
  const { approveProjectServer, applyProjectServerTrust } = adapter.trust;
  const globalPath = join(agent, 'mcp-adapter.json');
  assert.equal(getPiGlobalConfigPath(), globalPath);
  const project = join(cwd, '.pi/mcp-adapter.json');
  const ctx = { cwd, isProjectTrusted: () => true, mode: 'print', hasUI: false };
  const errors = [];
  const run = () => codeServers(ctx, adapter, error => errors.push(error));
  const save = (file, data) => writeFileSync(file, JSON.stringify(data));
  const names = async () => (await run()).map(s => s.name);
  async function approve() {
    const loaded = loadMcpConfigWithSources(undefined, cwd);
    for (const name of ['serena', 'codegraph']) {
      approveProjectServer(cwd, name, loaded.config.mcpServers[name]);
    }
    assert.equal((await applyProjectServerTrust(loaded, ctx)).blockedServers.size, 0);
  }
  assert.deepEqual(await codeServers({ ...ctx, isProjectTrusted: () => false }, adapter, assert.fail), []);
  for (const text of [undefined, '{', '{}', 'null', '{"mcpServers":[]}']) {
    if (text !== undefined) writeFileSync(project, text);
    assert.deepEqual(await names(), []);
    assert.match(errors.pop(), /mcp-adapter.json/);
  }
  for (const patch of [
    { includeTools: undefined }, { includeTools: [] }, { includeTools: ['*'] }, { includeTools: [1] },
    { excludeTools: 'allowed' }, { excludeTools: [null] }, { disabled: 'false' }, { args: 'not-array' },
    { env: { MODE: '!command' } }, { env: { MODE: '${TOKEN}' } }, { cwd: '../other' },
    { args: ['$env:TOKEN'] }, { command: '{env:COMMAND}' },
    { requestTimeoutMs: 'bad' }, { url: 'https://example.invalid' }, { approveTools: true }, { inheritEnv: false },
  ]) assert.throws(() => convertServer('serena', { ...template.mcpServers.serena, ...patch }, {}, adapter.types));
  assert.ok(template.mcpServers.codegraph.args.includes('--no-telemetry'));
  save(project, template);
  const personal = { notion: { command: 'never-start-this', env: { PRIVATE: 'synthetic-marker' } } };
  save(globalPath, { settings: { exposeResources: false }, mcpServers: personal });
  assert.deepEqual(await names(), []);
  assert.ok(errors.length);
  await approve();
  errors.length = 0;
  assert.deepEqual(await names(), ['serena', 'codegraph']);
  assert.deepEqual(errors, []);
  // A previously approved raw definition must not survive changed effective defaults.
  save(globalPath, { mcpServers: personal });
  assert.deepEqual(await names(), []);
  await approve();
  assert.deepEqual(await names(), ['serena', 'codegraph']);
  save(globalPath, { mcpServers: { ...personal, serena: { env: { PRIVATE: 'synthetic-marker' } } } });
  await approve();
  assert.deepEqual(await names(), ['codegraph']);
  assert.ok(!JSON.stringify([await run(), errors]).includes('synthetic-marker'));
  save(globalPath, { mcpServers: personal });
  await approve();
  for (const approveTools of [true, 'destructive', ['find_symbol']]) {
    save(globalPath, { settings: { approveTools }, mcpServers: personal });
    assert.deepEqual(await names(), []);
  }
  for (const requestTimeoutMs of [0, -1]) {
    save(globalPath, { settings: { approveTools: [], requestTimeoutMs }, mcpServers: personal });
    const entries = await codeServers({ ...ctx, cwd: '.' }, adapter, assert.fail);
    assert.deepEqual(entries.map(e => e.name), ['serena', 'codegraph']);
    for (const {name, config} of entries) {
      assert.equal(config.timeout, undefined);
      assert.equal(config.exposure, 'hidden');
      assert.deepEqual(Object.keys(config.toolExposure), template.mcpServers[name].includeTools);
    }
  }
  save(globalPath, { mcpServers: personal });
  const def = template.mcpServers.serena;
  delete def.disabled;
  Object.assign(def, { excludeTools: ['find_*'], env: { MODE: 'test' }, cwd, requestTimeoutMs: 1250 });
  writeFileSync(project, '// test JSONC\n' + JSON.stringify(template));
  assert.deepEqual(await names(), ['codegraph']);
  await approve();
  const [entry] = await run();
  assert.equal(entry.name, 'serena');
  assert.equal(entry.config.toolExposure.find_symbol, undefined);
  assert.equal(entry.config.toolExposure.initial_instructions, 'deferred');
  assert.equal(entry.config.timeout, 1.25);
  assert.equal(entry.config.cwd, cwd);
  assert.deepEqual(entry.config.env, { MODE: 'test' });
  console.log('PASS: real adapter approvals, changed defaults, isolation, JSONC, exclusions and stdio conversion');
} finally {
  process.chdir(original);
  rmSync(home, { recursive: true, force: true });
}
