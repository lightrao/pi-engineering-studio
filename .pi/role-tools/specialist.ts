import { createMcpExtension, getAgentDir, type ExtensionAPI, type LoadedMcpConfig } from '@earendil-works/pi-coding-agent';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { codeServers, loadAdapter } from './servers.mjs';

// No ambient adapter, personal gateway or unapproved subprocess. Reset on reload.
export default async function specialist(pi: ExtensionAPI) {
  const packages = join(getAgentDir(), 'npm/node_modules');
  const adapter = join(packages, 'pi-mcp-adapter');
  let config: LoadedMcpConfig = { servers: [], errors: [] };
  pi.on('session_start', async (_, ctx) => {
    config = { servers: [], errors: [] };
    if (!ctx.isProjectTrusted() || !existsSync(join(adapter, 'package.json'))) return;
    const report = (message: string) => {
      config.errors.push(message);
      if (!ctx.hasUI) console.warn(message);
    };
    try {
      config.servers = await codeServers(ctx, await loadAdapter(adapter), report);
    } catch {
      report('Studio code tools unavailable: verify user npm installation of pi-mcp-adapter 7.0.1.');
    }
  });
  await createMcpExtension({ loadConfig: () => config })(pi);
  const web = join(packages, 'pi-web-access/dist/index.js');
  if (existsSync(web)) {
    try {
      await (await import(pathToFileURL(web).href)).default(pi);
    } catch {
      console.warn('Studio Web unavailable: verify user npm installation of pi-web-access.');
    }
  }
}
