import type { ExtensionAPI } from '@earendil-works/pi-coding-agent';

// Normal subagent tool launches only. Not a sandbox for shell, RPC or other hosts.
export default function studioContext(pi: ExtensionAPI) {
  pi.on('tool_call', event => {
    if (event.toolName !== 'subagent') return;
    const input = event.input as Record<string, unknown>;
    if (input.action) return; // management calls do not launch a normal child
    if (input.options !== undefined && (!input.options || typeof input.options !== 'object' || Array.isArray(input.options))) {
      return { block: true, reason: 'Expected an options object.' };
    }
    const options = input.options as Record<string, unknown> | undefined;
    if ([input.context, options?.context].some(value => value !== undefined && value !== 'fresh')) {
      return { block: true, reason: 'Studio delegation requires options.context: "fresh". Never forward private history.' };
    }
    // An explicit context outranks a user-wide defaultSubagentContext of fork.
    input.options = { ...options, context: 'fresh' };
  });
}
