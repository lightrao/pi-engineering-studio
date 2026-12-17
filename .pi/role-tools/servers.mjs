import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Reuse the main session's saved approval for the exact project definition. Never
// forward a global config, a one-process trust override, or a personal service.
export async function codeServers(ctx, checkTrust) {
  if (!ctx.isProjectTrusted()) return [];
  const { cwd } = ctx;
  const source = join(cwd, '.pi/mcp-adapter.json');
  const { mcpServers } = JSON.parse(readFileSync(source, 'utf8'));
  const names = ['serena', 'codegraph'].filter(name => mcpServers[name]?.disabled === false);
  const loaded = {
    config: { mcpServers: Object.fromEntries(names.map(name => [name, mcpServers[name]])) },
    projectServers: new Map(names.map(name => [name, { path: source }])),
    projectServerPolicy: 'ask',
  };
  const { config, blockedServers } = await checkTrust(loaded, {
    cwd, hasUI: false, mode: 'print', isProjectTrusted: () => ctx.isProjectTrusted(),
  });
  return names.flatMap(name => {
    const def = config.mcpServers[name];
    if (blockedServers.has(name) || def?.disabled !== false) return [];
    const { command, args, includeTools } = def;
    return [{ name, source, scope: 'extension', config: {
      command, args, exposure: 'hidden',
      toolExposure: Object.fromEntries(includeTools.map(tool => [tool, 'deferred'])),
    }}];
  });
}
