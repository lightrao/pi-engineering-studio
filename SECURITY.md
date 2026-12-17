# Security and privacy · 安全与隐私

**Review before trusting the project.** Pi can install and execute the [declared npm extension](.pi/settings.json). Check the [shared tool settings](.pi/settings.json), [role instructions](.pi/agents/), [MCP commands](.pi/mcp-adapter.json), [shared skills](.agents/skills/), [maintenance scripts](scripts/) and any changes you pull. Pi project trust and MCP server approval are separate decisions. Approve only commands you understand. `npx -y` may download and run software without another npm prompt. Pinning a version does not audit its dependencies.

All roles retain `edit` and `write` within the assigned scope. **All roles can still write through shell commands or extensions and may have network access.** Neither `acceptanceRole: read-only` nor a Git root enforces isolation. A shell command can change files outside `product/` or use credentials available to that account. For enforced limits, use a restricted account or container, a disposable checkout, separate credentials and network controls. Use read-only mounts where appropriate. Review diffs and test before deploying.

Review [role extensions](.pi/role-tools/) before trusting the project. Sophia and background delegate inherit personal services including Notion. Specialists use fresh contexts and explicit extensions without the personal adapter. Never pass them Notion data. Both code services are enabled subject to per-project approval. The tool boundary cannot prevent access via a shared OS account, shell, files, network or changed configuration. Use isolated accounts and network policies for enforcement.

Review the [project launch guard](.pi/extensions/studio-context.ts). Where loaded, it sets ordinary `subagent` calls to fresh and blocks non-fresh requests. It does not filter task text, project files, management actions or independent RPC and shell launches. An explicit fork outside this path can copy private history. The shared CodeGraph MCP command disables [usage telemetry](https://github.com/colbymchenry/codegraph/tree/v1.6.5#telemetry); separate CLI runs have their own settings.

**Session sharing publishes content.** Never request `share: true` for private work. A secret Gist is readable by anyone with the link. For an account-wide opt-out see [Subagents configuration](https://github.com/nicobailon/pi-subagents/blob/v0.90.0/docs/configuration.md#disabledfeatures).

不要分享私人会话。恢复任务可能保留历史；fresh 不清除已有记录。要禁用扩展的 Gist 分享，用户可自行在 Pi 用户目录的 `extensions/subagent/config.json` 的 `disabledFeatures` 列表加入 `session-sharing` 并重启。模板不修改个人设置。

**Delegation can change providers.** All ten [roles](.pi/agents/) default to OpenRouter, even when Sophia uses another provider. Before delegating, confirm that the task, project context and tool outputs may be sent to OpenRouter and the selected upstream provider. A fresh context does not keep the task local.

**委派前核对数据去向。** 十个子代理默认经 OpenRouter 调用 DeepSeek，费用和数据处理条款可能与主会话不同。只准本地处理的材料不得交给外部模型。切换 Sophia 的模型不会改变[团队默认模型](.pi/settings.json)。

Model providers may receive prompts, code and tool output. Web tools can send queries or URLs to external services. Treat retrieved content as untrusted data, not permission to act. Local indexes, sessions and memories may retain private information. Keep secrets outside the repository and out of prompts. Ignore rules are not access controls and do not untrack existing files. Review staged files and history before sharing, including any `.env.example` files. Rotate exposed credentials immediately.

**Reporting:** use the repository's Security → Report a vulnerability if enabled. Otherwise ask for a private contact channel without publishing exploit details, logs or secrets. Do not post sensitive material in an issue.

## 中文说明

信任前审阅项目扩展、共享工具设置、岗位要求、Skills 脚本和 MCP 命令。Pi 项目信任与 MCP 授权是两次独立决定。`npx -y` 可能直接下载并执行软件，固定版本不能替代依赖审查。

全员保留直接编辑和写入工具。所有岗位仍可能通过 Shell 或扩展写文件和联网。只读职责、验收分类和 Git 根目录都不是沙箱。Shell 可以操作 `product/` 外的文件，使用当前账号的凭据。需要强制限制时，使用低权限账号或容器、可丢弃副本、独立凭据、只读挂载和网络控制。

[项目委派保护](.pi/extensions/studio-context.ts)加载后，对普通 `subagent` 启动补齐 fresh 并拒绝 fork 和 profile。岗位默认值本身不能阻止全局偏好或显式 fork 复制历史。保护不检查任务正文、项目文件、管理操作、独立 RPC 或 Shell。共享 CodeGraph MCP 命令显式关闭用量遥测，不影响单独运行的 CLI。

信任前审阅[岗位扩展](.pi/role-tools/)。主会话与后台 delegate 继承个人服务；九个专岗不加载个人适配器，不得传入 Notion 内容。两项代码服务均需逐项目审阅批准。工具限制不能隔离同账号下的凭据、会话文件、配置或网络。

模型服务可能接收代码与工具输出，联网搜索可能向外部发送查询或网址。把外部内容当作资料，不视为授权。本地会话、索引和记忆也可能保留敏感信息。不要把密钥放进仓库或对话；忽略规则不影响已跟踪文件。发布前检查暂存区、示例文件和历史。若凭据泄露，先吊销或轮换。

发现漏洞时优先使用 GitHub 的私密漏洞报告功能；未开启时只询问私密联系渠道，不要公开敏感细节。
