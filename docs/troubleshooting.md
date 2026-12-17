# Troubleshooting · 常见问题

| Symptom | Check first |
| --- | --- |
| Creation stopped before Pi opened | Check the first failed command. If the repository was created but cloning failed, use [recovery](getting-started.md#restore-an-existing-studio), not `gh repo create` again. Inspect partial directories before retrying. |
| `origin` points to the template | You cloned the source. Keep any edits safe and [create an independent studio](getting-started.md#create-a-repository) before adding product work. A local archive copy normally has no remote. |
| No models or API key | Run `/login`, then `/model` in Pi. Use a tool-capable model with available quota. |
| Sophia works but a child reports a model or billing error | Check the role’s `model:` and the run’s resolved model. Verify OpenRouter access and credit separately from the main session. See [role configuration](configuration.md). |
| No delegation tool | Check `git rev-parse --show-toplevel` and start Pi there. Review trust and allow network access for the first package install. Restart and run `/subagents-doctor`. A standalone `pi list` without project trust can omit project packages. |
| Wrong roles or no skills | Check `.pi/agents/`, `.agents/skills/` and `.pi/settings.json` are present. Review user-level overrides. Don't eject built-ins or duplicate the skills. |
| An optional tool is missing | Check [shared tools](../TOOLING_REFERENCE.md#shared-tools), user extensions and the child transcript. The parent and child need not expose the same tools. Specialists use `tool_search`, not the personal gateway. |
| Only `serena_repl` or no symbols | Check `agent_interface: tools`, local overrides, the language server and the activated root. Reconnect and recheck metadata before retrying. |
| No committed diff | Check the exact range with Git or supply the fixed versions and patch to reviewer. A clean working tree does not cover committed changes. |
| MCP blocked | Both code services need approval. Only Sophia and background delegate inherit Notion. After [setup](../TOOLING_REFERENCE.md#mcp-setup) check `/mcp` with the adapter installed. Review the command, use `/reload` to revisit a declined prompt and restart after approval. Do not blanket-approve projects. |
| Parent succeeds but child fails | Check the child transcript and requested tools. Use background delegate for personal integrations. Specialists need the explicit role extensions, pi-mcp-adapter 7.0.1 and saved approvals for this copy. See [verification](engineering/maintenance.md#v030-发行复核). For writers, also check independent review requirements. |
| No CodeGraph index | A tool response isn't a working index. See [CodeGraph](../TOOLING_REFERENCE.md#codegraph) after adding source. |
| Unexpected costs | Stop extra runs in `/subagents-fleet`. Ask for one small task, no parallel delegation and no retries without approval. Check provider usage. |

Pi 1.10.0’s bundled OpenRouter catalog lacks the pinned `1214` ID. The offline check reads locally available models without extensions. A configured credential can make a model visible without proving it works. If missing, check the current catalog in an online Pi session or explicitly select an available parent model via `model: inherit`; test a small authorized delegation before real work.

中文：主会话成功不代表子代理有额度。用 `pi --list-models deepseek-v4.1-flash-1214` 核对 OpenRouter 条目，再单独检查凭据和余额。列表受凭据配置和本地目录影响，不证明凭据有效或有余额。Pi 1.10.0 内置目录不含 `1214`，缺失时在联网会话核对目录或改用 `model: inherit`，再用获准的最小任务验证。没有岗位先检查启动位置、信任和首次安装，再运行 `/subagents-doctor`。MCP 受阻时检查 `/mcp` 并重新审阅授权。主会话可用但专岗不可用时检查[桥接限制](../TOOLING_REFERENCE.md#specialist-bridge--专岗桥接范围)、同名覆盖和适配器版本。后台任务要看子会话实际调用记录，区分工具缺失、索引缺失和审查未完成。不要把写出文件当成通过验收。

[Background task diagnostics · 后台任务排障](engineering/maintenance.md#child-diagnostics--后台任务排障) · [Return to setup](getting-started.md) · [安全说明](../SECURITY.md)

## Why do I see 40 skills? · 为什么显示 40 个技能？

Expect 39 original Matt skills and `pi-subagents`. The project filters `council-mode` and all six package prompts. Other installed packages or personal skills can change the total. Compare names and sources, not just the count.

| 观察 | 核对方法 |
| --- | --- |
| 能输入 `/skill:to-spec`，但模型没有自行选用 | 这是原版手动入口。40 个技能中 16 个可自动发现、24 个仅手动调用。不要为此重装技能。 |
| 看到 41 个技能、`council-mode` 或 `/parallel-review` | 在工作室根目录检查 `pi list`、项目版本和[包过滤规则](../.pi/settings.json)。确认项目已受信任，排除个人同名资源后重启。不要直接删除包内文件。 |
| 同名警告或调用了不同的正文 | 比对实际文件路径和[配置范围](configuration.md#configuration-boundaries--配置边界)。原版应来自 `.agents/skills/`，委派指南来自项目包。先备份个人改动，再移除重复配置。 |
| 主会话与岗位的技能目录不同 | 岗位默认零绑定。核对委派的 `options.skill` 与岗位的 `skillPath`，再用 fresh 检查[实际解析路径](configuration.md)。fork 可能显示父会话目录。 |
| 命令总数不是 61 | 61 是 v0.2.0 空用户环境下的 RPC 观察值，包含非技能命令。个人模板和扩展会改变总数；按名称和来源排查。 |
