import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { codeServers, convertServer, loadAdapter } from '../.pi/role-tools/servers.mjs';

const selectors = { resolveToolPrefix: () => 'server', isToolAllowed: t => t !== 'excluded' };
const def = { command: 'mock', includeTools: ['allowed', 'excluded'] };
const convert = patch => convertServer('serena', { ...def, ...patch }, {}, selectors);
assert.deepEqual(convert({}).toolExposure, { allowed: 'deferred' });
assert.equal(convert({ includeTools: ['excluded'] }), undefined);
for (const patch of [
  { includeTools: undefined }, { includeTools: [] }, { includeTools: ['*'] }, { includeTools: [1] },
  { excludeTools: 'allowed' }, { excludeTools: [null] }, { disabled: 'false' }, { args: 'not-array' },
  { env: { MODE: '!command' } }, { env: { MODE: '${TOKEN}' } }, { cwd: '../other' },
  { args: ['$env:TOKEN'] }, { command: '{env:COMMAND}' },
  { requestTimeoutMs: -1 }, { url: 'https://example.invalid' }, { approveTools: true }, { inheritEnv: false },
]) assert.throws(() => convert(patch));
const cwd = mkdtempSync(join(tmpdir(), 'studio-invalid-'));
try {
  mkdirSync(join(cwd, '.pi'));
  const file = join(cwd, '.pi/mcp-adapter.json');
  for (const text of [undefined, '{', '{}', 'null', '{"mcpServers":[]}']) {
    if (text !== undefined) writeFileSync(file, text);
    const errors = [];
    const entries = await codeServers({ cwd, isProjectTrusted: () => true }, { parse: JSON.parse }, e => errors.push(e));
    assert.deepEqual(entries, []);
    assert.match(errors[0], /mcp-adapter.json/);
  }
  writeFileSync(join(cwd, 'package.json'), JSON.stringify({ name: 'pi-mcp-adapter', version: '7.0.2' }));
  await assert.rejects(loadAdapter(cwd), /7\.0\.1/);
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
console.log('PASS: fail closed on malformed files, policies, tool names, dynamic values and version drift');
