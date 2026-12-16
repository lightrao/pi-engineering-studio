// Offline regression check for the uncustomized template and pi-subagents 0.90.0.
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const src = join(import.meta.dirname, '..');
const pkg = join(src, '.pi/npm/node_modules/pi-subagents');
const json = path => JSON.parse(readFileSync(path, 'utf8'));
assert.equal(json(join(pkg, 'package.json')).version, '0.90.0', 'Recheck the pinned resolver APIs');
const serena = readFileSync(join(src, '.serena/project.yml'), 'utf8');
assert.match(serena, /^agent_interface: tools$/m, 'Use named Serena tools, not REPL');
assert.match(serena, /^read_only: true$/m, 'Serena is for analysis only');
const tmp = mkdtempSync(join(tmpdir(), 'studio-check-'));
try {
  const root = join(tmp, 'studio');
  const home = join(tmp, 'home');
  const agentDir = join(home, '.pi/agent');
  mkdirSync(agentDir, { recursive: true });
  Object.assign(process.env, { HOME: home, USERPROFILE: home, PI_CODING_AGENT_DIR: agentDir });
  for (const path of ['.pi/settings.json', '.pi/mcp-adapter.json', '.pi/agents', '.agents/skills']) {
    cpSync(join(src, path), join(root, path), { recursive: true });
  }
  const { discoverAgents } = await import('../.pi/npm/node_modules/pi-subagents/src/agents/agents.js');
  const { resolveSkills, buildSkillInjection } = await import('../.pi/npm/node_modules/pi-subagents/src/agents/skills.js');
  const { resolvePiLaunchToolPlan } = await import('../.pi/npm/node_modules/pi-subagents/src/runs/shared/child-tool-plan.js');
  const discover = () => {
    const { agents, agentDiagnostics } = discoverAgents(root, 'both');
    assert.deepEqual(agentDiagnostics, []);
    return Object.fromEntries(agents.map(a => [a.name, a]));
  };
  const plan = a => resolvePiLaunchToolPlan({ ...a, agentName: a.name, cwd: root, requireReadTool: !!a.skills });
  const settings = json(join(root, '.pi/settings.json'));
  assert.deepEqual(settings.packages, ['npm:pi-subagents@0.90.0']);
  assert.deepEqual(settings.defaultTools.toSorted(), ['+codemode', '+find', '+grep', '+ls', '+tool_search']);
  const base = discover();
  const expected = {
    architect: ['codebase-design'], reviewer: ['codebase-design'],
    worker: ['tdd', 'codebase-design', 'diagnosing-bugs'],
    designer: [], verifier: [], scout: [], oracle: [], delegate: [], researcher: [], 'evidence-auditor': [],
  };
  assert.deepEqual(Object.keys(base).sort(), Object.keys(expected).sort());
  const { skills: lock } = json(join(src, 'skills-lock.json'));
  const locked = Object.keys(lock).sort();
  const shared = join(root, '.agents/skills');
  assert.equal(locked.length, 39);
  assert.deepEqual(readdirSync(shared, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort(), locked);
  for (const name of locked) {
    assert.equal(lock[name].source, 'mattpocock/skills', name);
    assert.match(readFileSync(join(shared, name, 'SKILL.md'), 'utf8'), new RegExp(`^name: ${name}\\s*$`, 'm'));
  }
  for (const [name, skills] of Object.entries(expected)) {
    const a = base[name];
    assert.equal(a.source, 'project', name);
    assert.equal(a.advertise, name !== 'delegate', name);
    assert.equal(a.defaultContext, name === 'oracle' ? 'fork' : 'fresh', name);
    assert.equal(a.systemPromptMode, 'replace', name);
    assert.equal(a.inheritSkills, false, name);
    assert.equal(a.inheritProjectContext, true, name);
    assert.deepEqual(a.allowedAgents, [], name);
    assert.deepEqual(a.skills ?? [], skills, name);
    assert.deepEqual(a.skillPath ?? [], skills.length ? ['../../.agents/skills'] : [], name);
    const { resolved, missing } = resolveSkills(skills, root, a.skillPath, dirname(a.filePath));
    assert.deepEqual(missing, [], name);
    const injection = buildSkillInjection(resolved);
    for (const skill of skills) {
      assert.ok(injection.includes(`<location>${join(shared, skill, 'SKILL.md')}</location>`), skill);
    }
    const writer = ['designer', 'worker'].includes(name);
    assert.equal(a.acceptanceRole, writer ? 'writer' : 'read-only', name);
    assert.equal(a.defaultAsync, undefined, name);
    assert.equal(a.tools, undefined, name);
    assert.equal(a.extensions, undefined, name);
    assert.deepEqual(a.excludeTools ?? [], [], name);
    assert.deepEqual(a.subagentOnlyExtensions ?? [], [], name);
    const p = plan(a);
    assert.equal(p.explicitToolAllowlist, false, name);
    assert.equal(p.disableAmbientExtensions, false, name);
    assert.equal(p.fanoutAuthorized, false, name);
    assert.deepEqual(p.requiredChildTools, [], name);
  }
  console.log('PASS: 10 fixed roles, shared tool policy, no nested launches, 39 Matt Pocock skills and 5 bindings across 3 roles');

  // Simulate enabling both services without any cache. This checks the launch
  // plan, not provider registration, access to a server or a model response.
  const configPath = join(root, '.pi/mcp-adapter.json');
  const config = json(configPath);
  assert.deepEqual(config.mcpServers.notion, { disabled: true });
  for (const server of ['codegraph', 'serena']) {
    const def = config.mcpServers[server];
    assert.equal(def.disabled, true, server);
    assert.equal(def.directTools, 'search', server);
    const allowed = server === 'codegraph' ? ['codegraph_explore'] : [
      'initial_instructions', 'get_symbols_overview', 'find_symbol', 'find_referencing_symbols',
      'find_implementations', 'get_diagnostics_for_file', 'search_for_pattern',
    ];
    assert.deepEqual([...def.includeTools].sort(), allowed.sort(), server);
    def.disabled = false;
  }
  writeFileSync(configPath, JSON.stringify(config));
  const enabled = discover();
  assert.deepEqual(Object.keys(enabled).sort(), Object.keys(base).sort());
  for (const a of Object.values(enabled)) {
    const p = plan(a);
    assert.equal(p.explicitToolAllowlist, false, a.name);
    assert.deepEqual(p.effectiveMcpSelections, [], a.name);
  }
  console.log('PASS: project MCP defaults and cold-cache launch plans; no provider required');
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
