import { readFileSync } from 'node:fs';
import { isAbsolute, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

// Keep all version-sensitive adapter access here. The approval reader and JSONC
// parser are internal. A new release must pass the real approval tests first.
export async function loadAdapter(dir) {
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  if (pkg.name !== 'pi-mcp-adapter' || pkg.version !== '7.0.1') {
    throw new Error('Studio requires the reviewed pi-mcp-adapter 7.0.1');
  }
  const load = file => import(pathToFileURL(join(dir, 'dist', file)).href);
  const [config, trust, utils, types] = await Promise.all([
    load('config.js'), load('project-server-trust.js'), load('utils.js'), load('types.js'),
  ]);
  // Match the adapter's Pi 1.10 host discovery, even in a detached child.
  config.setPiMcpConfigEnabled(true);
  return { config, trust, parse: utils.parseJsonWithComments, types };
}

const fields = new Set(['command', 'args', 'cwd', 'env', 'description', 'requestTimeoutMs',
  'disabled', 'includeTools', 'excludeTools', 'directTools', 'exposeResources']);
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const literal = value => typeof value === 'string' && !value.includes('\0') && !value.includes('${') && !value.includes('$env:') && !value.includes('{env:') && !value.startsWith('~');

// This is a deliberately narrow stdio profile, not a second adapter. In particular,
// never turn an env value into a shell command or a selector into a Pi wildcard.
export function convertServer(name, def, settings, types) {
  const { approveTools = false } = settings;
  const noApproval = approveTools === false || (Array.isArray(approveTools) && !approveTools.length);
  if (!noApproval || Object.keys(def).some(key => !fields.has(key)) ||
      (def.disabled !== undefined && def.disabled !== false) ||
      (def.directTools !== undefined && def.directTools !== 'search') ||
      (def.exposeResources !== undefined && typeof def.exposeResources !== 'boolean')) {
    throw new Error('unsupported adapter policy or field');
  }
  const { command, args = [], env, cwd, description, includeTools, excludeTools = [] } = def;
  if (!literal(command) || !command.trim() || !Array.isArray(args) || !args.every(literal) ||
      (cwd !== undefined && (!literal(cwd) || !isAbsolute(cwd))) ||
      (description !== undefined && typeof description !== 'string') ||
      (env !== undefined && (!record(env) || !Object.entries(env).every(([key, value]) =>
        /^[A-Za-z_][A-Za-z0-9_]*$/.test(key) && literal(value) && !value.trimStart().startsWith('!'))))) {
    throw new Error('expected literal stdio values and absolute cwd');
  }
  if (!Array.isArray(includeTools) || !includeTools.length ||
      !includeTools.every(t => typeof t === 'string' && /^[a-zA-Z0-9_.-]+$/.test(t)) ||
      !Array.isArray(excludeTools) || !excludeTools.every(t => typeof t === 'string' && t.trim())) {
    throw new Error('expected explicit raw tool names and valid exclusions');
  }
  const prefix = types.resolveToolPrefix(def, settings.toolPrefix);
  const tools = includeTools.filter(t => types.isToolAllowed(t, name, prefix, includeTools, excludeTools));
  if (!tools.length) return;
  const ms = def.requestTimeoutMs ?? settings.requestTimeoutMs;
  if (ms !== undefined && !Number.isSafeInteger(ms)) throw new Error('invalid request timeout');
  return { command, args, ...(env && { env }), ...(cwd && { cwd }),
    ...(description !== undefined && { description }), ...(ms > 0 && { timeout: ms / 1000 }),
    exposure: 'hidden', toolExposure: Object.fromEntries(tools.map(t => [t, 'deferred'])),
  };
}

export async function codeServers(ctx, adapter, report) {
  if (!ctx.isProjectTrusted()) return [];
  const cwd = resolve(ctx.cwd);
  const source = adapter.config.getProjectPiConfigPath(cwd);
  let raw, effective;
  try {
    raw = adapter.parse(readFileSync(source, 'utf8')).mcpServers;
    if (!record(raw)) throw new Error();
    effective = adapter.config.loadMcpConfigWithSources(undefined, cwd);
  } catch {
    report('Studio: check .pi/mcp-adapter.json and adapter configuration.');
    return [];
  }
  const settings = effective.config.settings ?? {};
  /** @type {import("@earendil-works/pi-coding-agent").McpServerEntry[]} */
  const servers = [];
  for (const name of ['serena', 'codegraph']) {
    const local = raw[name];
    if (local === undefined || local?.disabled === true) continue;
    const def = effective.config.mcpServers[name];
    const expected = { ...local };
    // Only this non-execution default may be inherited. Never copy same-name
    // global env, commands or credentials, even when the merged entry is approved.
    if (expected.exposeResources === undefined && settings.exposeResources !== undefined) {
      expected.exposeResources = settings.exposeResources;
    }
    if (!record(local) || effective.projectServers.get(name)?.path !== source || !isDeepStrictEqual(expected, def)) {
      report(`Studio ${name}: check project source and conflicting inherited fields.`);
      continue;
    }
    const loaded = {
      config: { mcpServers: { [name]: def } }, projectServers: new Map([[name, { path: source }]]),
      projectServerPolicy: 'ask', // never inherit a blanket or one-process override
    };
    try {
      const checked = await adapter.trust.applyProjectServerTrust(loaded, {
        cwd, hasUI: false, mode: 'print', isProjectTrusted: () => ctx.isProjectTrusted(),
      });
      if (checked.blockedServers.has(name) || !isDeepStrictEqual(checked.config.mcpServers[name], def)) {
        report(`Studio ${name}: review and save project approval in the main session.`);
        continue;
      }
    } catch {
      report(`Studio ${name}: approval check failed.`);
      continue;
    }
    try {
      const config = convertServer(name, def, settings, adapter.types);
      if (config) servers.push({ name, source, scope: 'extension', config });
    } catch {
      report(`Studio ${name}: unsupported stdio, tool list or approval policy. See TOOLING_REFERENCE.md.`);
    }
  }
  return ctx.isProjectTrusted() ? servers : [];
}
