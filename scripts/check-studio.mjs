// Offline regression check for the template or a product with both code services enabled and pi-subagents 0.90.0.
import { codeServers } from '../.pi/role-tools/servers.mjs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const src = join(import.meta.dirname, '..');
const pkg = join(src, '.pi/npm/node_modules/pi-subagents');
const json = path => JSON.parse(readFileSync(path, 'utf8'));
assert.equal(json(join(pkg, 'package.json')).version, '0.90.0', 'Recheck the pinned resolver APIs');
const product = process.argv[2] === '--product';
assert.deepEqual(process.argv.slice(2), product ? ['--product'] : [], 'Usage: node scripts/check-studio.mjs [--product]');
const { parse } = createRequire(join(pkg, 'package.json'))('yaml');
const yaml = path => parse(readFileSync(path, 'utf8'));
const local = join(src, '.serena/project.local.yml');
const serena = { ...yaml(join(src, '.serena/project.yml')), ...(existsSync(local) ? yaml(local) : {}) };
assert.equal(serena.agent_interface, 'tools', 'Use named Serena tools, not REPL');
assert.equal(serena.read_only, true, 'Serena is for analysis only');
if (product) {
  assert.ok(Array.isArray(serena.language_servers) && serena.language_servers.some(s => typeof s === 'string' && s.trim()), 'Configure a product language server first');
  assert.ok(readdirSync(join(src, 'product')).some(n => n !== 'README.md'), 'Product still looks empty');
  assert.ok(existsSync(join(src, '.codegraph')) && readdirSync(join(src, '.codegraph')).length, 'Initialize the reviewed product index first');
}
const tmp = mkdtempSync(join(tmpdir(), 'studio-check-'));
try {
  const root = join(tmp, 'studio');
  const home = join(tmp, 'home');
  const agentDir = join(home, '.pi/agent');
  mkdirSync(agentDir, { recursive: true });
  Object.assign(process.env, { HOME: home, USERPROFILE: home, PI_CODING_AGENT_DIR: agentDir });
  for (const path of ['.pi/settings.json', '.pi/mcp-adapter.json', '.pi/agents', '.pi/extensions', '.pi/role-tools', '.agents/skills']) {
    cpSync(join(src, path), join(root, path), { recursive: true });
  }
  const { discoverAgents } = await import('../.pi/npm/node_modules/pi-subagents/src/agents/agents.js');
  const { resolveSkills, buildSkillInjection, normalizeSkillInput } = await import('../.pi/npm/node_modules/pi-subagents/src/agents/skills.js');
  const { resolveStepBehavior } = await import('../.pi/npm/node_modules/pi-subagents/src/runs/shared/child-launch-plan.js');
  const { resolvePiLaunchToolPlan } = await import('../.pi/npm/node_modules/pi-subagents/src/runs/shared/child-tool-plan.js');
  const discover = () => {
    const { agents, agentDiagnostics } = discoverAgents(root, 'both');
    assert.deepEqual(agentDiagnostics, []);
    return Object.fromEntries(agents.map(a => [a.name, a]));
  };
  const plan = (a, requireReadTool = false) => resolvePiLaunchToolPlan({ ...a, agentName: a.name, cwd: root, requireReadTool });
  const settings = json(join(root, '.pi/settings.json'));
  assert.deepEqual(settings.packages, [{ source: 'npm:pi-subagents@0.90.0', skills: ['!council-mode'], prompts: [] }]);
  assert.deepEqual(settings.subagents, { disableBuiltins: true, agentExcludeDirs: ['../.agents/skills'] });
  assert.deepEqual(settings.defaultTools.toSorted(), ['+codemode', '+find', '+grep', '+ls', '+tool_search']);
  const base = discover();
  const expected = ['architect', 'delegate', 'designer', 'evidence-auditor', 'oracle',
    'researcher', 'reviewer', 'scout', 'verifier', 'worker'];
  assert.deepEqual(Object.keys(base).sort(), expected);
  const { skills: lock } = json(join(src, 'skills-lock.json'));
  const locked = Object.keys(lock).sort();
  const shared = join(root, '.agents/skills');
  assert.equal(locked.length, 39);
  assert.deepEqual(readdirSync(shared, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort(), locked);
  assert.equal(settings.skills, undefined, 'Use upstream skill discovery without project overrides');
  function header(dir, name) {
    const text = readFileSync(join(dir, name, 'SKILL.md'), 'utf8');
    const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text);
    assert.ok(match, name);
    const data = parse(match[1]);
    assert.equal(data.name, name);
    assert.ok(data.description?.trim(), name);
    return data;
  }
  const hidden = locked.filter(name => {
    assert.equal(lock[name].source, 'mattpocock/skills', name);
    return header(shared, name)['disable-model-invocation'] === true;
  });
  assert.deepEqual(hidden, [
    'ask-matt', 'chief-of-staff', 'claude-handoff', 'grill-me', 'grill-with-docs', 'handoff',
    'implement', 'implement-spec', 'improve-codebase-architecture', 'loop-me', 'retro',
    'setup-matt-pocock-skills', 'setup-ts-deep-modules', 'software-factory', 'teach',
    'to-questionnaire', 'to-spec', 'to-tickets', 'triage', 'wait-what', 'wayfinder',
    'writing-beats', 'writing-fragments', 'writing-shape',
  ], 'Review upstream invocation defaults when updating skills');
  // skillPath locates the project copy. Only the invocation selects a skill.
  function checkSkills(a, skill, visible) {
    const { skills } = resolveStepBehavior(a, { skills: normalizeSkillInput(skill) });
    const { resolved, missing } = resolveSkills(skills || [], root, a.skillPath, dirname(a.filePath));
    assert.deepEqual(missing, [], a.name);
    assert.deepEqual(resolved.map(s => s.path), (skills || []).map(s => join(shared, s, 'SKILL.md')), a.name);
    const injection = buildSkillInjection(resolved);
    assert.deepEqual([...injection.matchAll(/<name>(.*?)<\/name>/g)].map(m => m[1]), visible, a.name);
    if (!visible.length) assert.equal(injection, '', a.name);
    for (const name of visible) {
      assert.ok(injection.includes(`<location>${join(shared, name, 'SKILL.md')}</location>`), name);
    }
    assert.deepEqual(plan(a, visible.length > 0).excludeTools, a.excludeTools ?? [], a.name);
  }
  for (const name of expected) {
    const a = base[name];
    assert.equal(a.source, 'project', name);
    assert.equal(a.advertise, name !== 'delegate', name);
    assert.equal(a.defaultContext, 'fresh', name);
    assert.equal(a.systemPromptMode, 'replace', name);
    assert.equal(a.inheritSkills, false, name);
    assert.equal(a.inheritProjectContext, true, name);
    const shadow = name === 'delegate';
    assert.deepEqual(a.allowedAgents, shadow ? expected.filter(n => n !== name) : [], name);
    assert.equal(a.skills, undefined, name);
    assert.deepEqual(a.skillPath, ['../../.agents/skills'], name);
    checkSkills(a, undefined, []);
    const writer = ['designer', 'worker', 'delegate'].includes(name);
    assert.equal(a.acceptanceRole, writer ? 'writer' : 'read-only', name);
    assert.equal(a.defaultAsync, shadow ? true : undefined, name);
    assert.equal(a.tools, undefined, name);
    const tools = join(root, '.pi/role-tools');
    const search = join(tools, 'search.ts');
    const specialist = join(tools, 'specialist.ts');
    const guard = join(root, '.pi/extensions/studio-context.ts');
    assert.ok(existsSync(guard), 'Missing studio context guard');
    assert.deepEqual(a.extensions, shadow ? undefined : [search, specialist], name);
    const exclusions = [];
    assert.deepEqual(a.excludeTools ?? [], exclusions, name);
    assert.deepEqual(a.subagentOnlyExtensions ?? [], shadow ? [search, guard] : [], name);
    const p = plan(a);
    assert.deepEqual(p.excludeTools, exclusions, name);
    assert.equal(p.explicitToolAllowlist, false, name);
    assert.equal(p.disableAmbientExtensions, !shadow, name);
    assert.deepEqual(p.configuredExtensions, shadow ? [search, guard] : [search, specialist], name);
    assert.equal(p.fanoutAuthorized, shadow, name);
    assert.deepEqual(p.requiredChildTools, [], name);
  }
  checkSkills(base.verifier, 'codebase-design', ['codebase-design']);
  checkSkills(base.worker, 'tdd', ['tdd']);
  checkSkills(base.worker, 'tdd, diagnosing-bugs', ['tdd', 'diagnosing-bugs']);
  checkSkills(base.worker, undefined, []);
  checkSkills(base.worker, hidden, []);
  checkSkills(base.worker, locked, locked.filter(name => !hidden.includes(name)));
  console.log('PASS: 9 advertised + delegate, all retain edit/write, only delegate can dispatch and inherit ambient extensions; dynamic selection, 15 discoverable and 24 manual');

  // Check both services enabled without any cache. This checks the launch
  // plan, not provider registration, access to a server or a model response.
  const configPath = join(root, '.pi/mcp-adapter.json');
  const config = json(configPath);
  assert.deepEqual(Object.keys(config.mcpServers).sort(), ['codegraph', 'serena']);
  for (const server of ['codegraph', 'serena']) {
    const def = config.mcpServers[server];
    assert.equal(def.disabled, false, server);
    assert.equal(def.directTools, 'search', server);
    if (server === 'codegraph') assert.ok(def.args.includes('--no-telemetry'));
    const allowed = server === 'codegraph' ? ['codegraph_explore'] : [
      'initial_instructions', 'get_symbols_overview', 'find_symbol', 'find_referencing_symbols',
      'find_implementations', 'get_diagnostics_for_file', 'search_for_pattern',
    ];
    assert.deepEqual([...def.includeTools].sort(), allowed.sort(), server);
  }
  // Negative tests run only in the isolated copy. Even an extra personal server
  // must not reach the specialist approval check, registry or search surface.
  config.mcpServers.notion = { disabled: false, url: 'https://example.invalid' };
  writeFileSync(configPath, JSON.stringify(config));
  const ctx = { cwd: root, isProjectTrusted: () => true };
  const seen = [];
  const denied = new Map();
  const adapter = {
    parse: JSON.parse,
    config: { loadMcpConfigWithSources: () => ({ config: json(configPath),
      projectServers: new Map(['serena', 'codegraph'].map(name => [name, { path: configPath }])) }) },
    types: { resolveToolPrefix: () => 'server', isToolAllowed: () => true },
    trust: { applyProjectServerTrust: async (loaded, context) => {
      assert.equal(context.hasUI, false);
      assert.equal(loaded.projectServerPolicy, 'ask');
      assert.equal(loaded.config.mcpServers.notion, undefined);
      seen.push(...loaded.projectServers.keys());
      return { config: loaded.config, blockedServers: denied };
    } },
  };
  const errors = [];
  const run = () => codeServers(ctx, adapter, error => errors.push(error));
  const entries = await run();
  assert.deepEqual(seen, ['serena', 'codegraph']);
  assert.deepEqual(entries.map(e => e.name), seen);
  assert.deepEqual(errors, []);
  for (const { name, config: def } of entries) {
    assert.equal(def.exposure, 'hidden');
    assert.deepEqual(Object.keys(def.toolExposure), config.mcpServers[name].includeTools);
  }
  assert.deepEqual(await codeServers({ ...ctx, isProjectTrusted: () => false }, adapter, assert.fail), []);
  denied.set('serena', true).set('codegraph', true);
  assert.deepEqual(await run(), []);
  assert.equal(errors.length, 2);
  denied.clear();
  config.mcpServers.serena.disabled = true;
  writeFileSync(configPath, JSON.stringify(config));
  assert.deepEqual((await run()).map(e => e.name), ['codegraph']);
  cpSync(join(src, '.pi/mcp-adapter.json'), configPath);
  const enabled = discover();
  assert.deepEqual(Object.keys(enabled).sort(), Object.keys(base).sort());
  for (const a of Object.values(enabled)) {
    const p = plan(a);
    assert.equal(p.explicitToolAllowlist, false, a.name);
    assert.deepEqual(p.effectiveMcpSelections, [], a.name);
  }
  console.log('PASS: %s MCP settings and cold-cache plans; no live queries', product ? 'product' : 'template');
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
