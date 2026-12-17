import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Supply the installed Pi package directory, not a live account or session.
assert.ok(process.argv[2], 'Pass the pi-coding-agent package directory');
const pkg = resolve(process.argv[2]);
assert.equal(JSON.parse(readFileSync(join(pkg, 'package.json'))).version, '1.10.0');
const home = mkdtempSync(join(tmpdir(), 'studio-sdk-'));
try {
  const agentDir = join(home, 'agent');
  mkdirSync(agentDir);
  Object.assign(process.env, { HOME: home, USERPROFILE: home, PI_CODING_AGENT_DIR: agentDir, PI_OFFLINE: '1' });
  const { DefaultResourceLoader } = await import(pathToFileURL(join(pkg, 'dist/index.js')).href);
  const paths = ['extensions/studio-context.ts', 'role-tools/search.ts', 'role-tools/specialist.ts']
    .map(file => resolve(import.meta.dirname, '../.pi', file));
  const cwd = join(home, 'project');
  const guardPath = join(cwd, '.pi/extensions/studio-context.ts');
  mkdirSync(join(cwd, '.pi/extensions'), { recursive: true });
  copyFileSync(paths[0], guardPath);
  paths[0] = guardPath;
  const loader = new DefaultResourceLoader({ cwd, agentDir,
    noSkills: true, noPromptTemplates: true, noThemes: true, noContextFiles: true,
    additionalExtensionPaths: paths.slice(1) });
  await loader.reload();
  const { extensions, errors } = loader.getExtensions();
  assert.deepEqual(errors, []);
  const loaded = paths.map(path => extensions.find(e => e.path === path));
  assert.ok(loaded.every(Boolean), 'Missing project extension');
  assert.ok(loaded[2].handlers.get('session_start').length >= 2);
  // Invoke only the bridge preflight, not Pi's following transport startup hook.
  const [start] = loaded[2].handlers.get('session_start');
  const adapterDir = join(agentDir, 'npm/node_modules/pi-mcp-adapter');
  mkdirSync(adapterDir, { recursive: true });
  writeFileSync(join(adapterDir, 'package.json'), '{"name":"pi-mcp-adapter","version":"0.0.0"}');
  const warnings = [];
  const warn = console.warn;
  const ctx = { cwd, hasUI: false, isProjectTrusted: () => true };
  try {
    console.warn = message => warnings.push(message);
    await start({}, ctx);
    assert.match(warnings.pop(), /7\.0\.1/);
    if (process.argv[3]) {
      rmSync(adapterDir, { recursive: true });
      symlinkSync(resolve(process.argv[3]), adapterDir, 'junction');
      await start({}, ctx);
      assert.match(warnings.pop(), /mcp-adapter\.json/);
    }
  } finally {
    console.warn = warn;
  }
  const roles = new URL('../.pi/agents/', import.meta.url);
  const headerOf = file => readFileSync(new URL(file, roles), 'utf8').split(/^---\r?$/m)[1];
  const delegate = headerOf('delegate.md');
  assert.match(delegate, /^subagentOnlyExtensions: .*\.\.\/extensions\/studio-context\.ts/m, 'Keep the foreground delegate guard');
  const specialists = readdirSync(roles).filter(f => f.endsWith('.md') && f !== 'delegate.md');
  assert.match(delegate, /^allowNestedSubagents: true$/m);
  assert.deepEqual(delegate.match(/^allowedAgents: (.+)$/m)?.[1].split(/, */).sort(),
    specialists.map(f => f.slice(0, -3)).sort(), 'Delegate may dispatch specialists only');
  for (const file of specialists) {
    const header = headerOf(file);
    assert.match(header, /^allowedAgents:$/m, file);
    assert.match(header, /^extensions: \.\.\/role-tools\/search\.ts, \.\.\/role-tools\/specialist\.ts$/m, file);
  }
  const [guard] = loaded[0].handlers.get('tool_call');
  const call = input => guard({ toolName: 'subagent', input });
  for (const input of [{ agent: 'worker' }, { agent: 'delegate', options: { skill: 'tdd' } }, { workflow: true }]) {
    const before = structuredClone(input);
    assert.equal(await call(input), undefined);
    assert.deepEqual(input, { ...before, options: { ...before.options, context: 'fresh' } });
  }
  for (const input of [{ context: 'fork' }, { options: { context: 'fork' } }, { options: { context: 'profile' } }]) {
    assert.equal((await call(input)).block, true);
  }
  for (const options of [null, 'bad', []]) assert.equal((await call({ options })).block, true);
  const list = { action: 'list' };
  await call(list);
  assert.deepEqual(list, { action: 'list' });
  console.log('PASS: Pi SDK loaded project extensions; normal subagent calls require fresh, management is unchanged');
} finally {
  rmSync(home, { recursive: true, force: true });
}
