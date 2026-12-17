// Model discovery is opt-in. Pi may initialize local stores but sends no completion.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const user = join(process.env.PI_CODING_AGENT_DIR || join(homedir(), '.pi/agent'), 'npm/node_modules');
const project = join(root, '.pi/npm/node_modules');
const read = path => readFileSync(path, 'utf8');
function fail(message) { console.error(message); process.exitCode = 1; }
function pi(args) {
  return spawnSync('pi', args, { cwd: root, encoding: 'utf8', timeout: 20000,
    env: { ...process.env, NO_COLOR: '1', PI_OFFLINE: '1' } });
}
const version = pi(['--version']);
if (version.status !== 0) fail('Pi unavailable on PATH. See docs/environment.md.');
else console.log(`Pi ${version.stdout.trim()} (reference 1.10.0); Node ${process.versions.node}`);
for (const [dir, name, expected] of [[project, 'pi-subagents', '0.90.0'],
  [user, 'pi-mcp-adapter', '7.0.1'], [user, 'pi-web-access', '0.49.0']]) {
  const file = join(dir, name, 'package.json');
  if (dir === user && !existsSync(file)) { console.log(`${name}: optional, not found in user npm`); continue; }
  try {
    const pkg = JSON.parse(read(file));
    if (pkg.name !== name || pkg.version !== expected) fail(`${name}: check installation (expected ${expected})`);
    else console.log(`${name}: ${expected}`);
  } catch { fail(`${name}: missing or invalid package. See docs/environment.md.`); }
}
if (process.argv.includes('--models') && !process.exitCode) {
  const { parse } = createRequire(join(project, 'pi-subagents/package.json'))('yaml');
  const dir = join(root, '.pi/agents');
  const models = new Set(readdirSync(dir).filter(f => f.endsWith('.md')).map(f => {
    const header = /^---\r?\n([\s\S]*?)\r?\n---/u.exec(read(join(dir, f)));
    return parse(header[1]).model;
  }));
  for (const model of models) {
    if (!model || model === 'inherit') { console.log('Check parent model and overrides in Pi.'); continue; }
    const list = pi(['--offline', '--no-extensions', '--list-models', model.slice(model.indexOf('/') + 1)]);
    if (list.status !== 0 || !list.stdout.split('\n').some(row => row.trim().split(/\s+/).slice(0, 2).join('/') === model)) {
      fail(`${model}: not found in offline provider list. Check credentials, catalog and overrides (docs/troubleshooting.md).`);
    } else console.log(`${model}: listed only; billing and access untested`);
  }
}
