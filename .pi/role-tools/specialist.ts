import { createMcpExtension, getAgentDir, type ExtensionAPI } from '@earendil-works/pi-coding-agent';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { codeServers } from './servers.mjs';

// No ambient adapter, global MCP files, personal gateways or unapproved subprocesses.
export default async function specialist(pi: ExtensionAPI) {
  const packages = join(getAgentDir(), 'npm/node_modules');
  const adapter = join(packages, 'pi-mcp-adapter');
  let servers = [];
  pi.on('session_start', async (_, ctx) => {
    servers = [];
    if (!ctx.isProjectTrusted() || !existsSync(join(adapter, 'package.json'))) return;
    // The approval reader is internal to the pinned adapter. Fail closed on upgrades.
    if (JSON.parse(readFileSync(join(adapter, 'package.json'), 'utf8')).version !== '7.0.1') {
      ctx.ui.notify('Studio code tools require a reviewed pi-mcp-adapter 7.0.1 approval reader.', 'warning');
      return;
    }
    const { applyProjectServerTrust } = await import(join(adapter, 'dist/project-server-trust.js'));
    servers = await codeServers(ctx, applyProjectServerTrust);
  });
  await createMcpExtension({ loadConfig: () => ({ servers, errors: [] }) })(pi);
  const web = join(packages, 'pi-web-access/dist/index.js');
  if (existsSync(web)) await (await import(web)).default(pi);
}
