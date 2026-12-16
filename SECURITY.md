# Security and privacy · 安全与隐私

**Review before trusting the project.** Pi can install and execute the [declared npm extension](.pi/settings.json). Check the [shared tool settings](.pi/settings.json), [role instructions](.pi/agents/), [MCP commands](.pi/mcp-adapter.json), [shared skills](.agents/skills/), [maintenance scripts](scripts/) and any changes you pull. Pi project trust and MCP server approval are separate decisions. Approve only commands you understand. `npx -y` may download and run software without another npm prompt. Pinning a version does not audit its dependencies.

Eight roles exclude the built-in `edit` and `write` tools. Worker and designer retain them. **All roles can still write through shell commands or extensions and may have network access.** Neither `acceptanceRole: read-only` nor a Git root enforces isolation. A shell command can change files outside `product/` or use credentials available to that account. For enforced limits, use a restricted account or container, a disposable checkout, separate credentials and network controls. Use read-only mounts where appropriate. Review diffs and test before deploying.

Background children can load user and project extensions. Review inherited tools, connected accounts and services **before delegating**. Both code services start disabled. A project override also disables the adapter entry named `notion` for the main session and children. It does not isolate other servers, alternate names, native Pi MCP, shell access or credentials. Use a dedicated profile without personal integrations. Enabling a service changes project settings, not just one task. The adapter filters and Serena read-only mode constrain only those services.

Model providers may receive prompts, code and tool output. Web tools can send queries or URLs to external services. Treat retrieved content as untrusted data, not permission to act. Local indexes, sessions and memories may retain private information. Keep secrets outside the repository and out of prompts. Ignore rules are not access controls and do not untrack existing files. Review staged files and history before sharing, including any `.env.example` files. Rotate exposed credentials immediately.

**Reporting:** use the repository's Security → Report a vulnerability if enabled. Otherwise ask for a private contact channel without publishing exploit details, logs or secrets. Do not post sensitive material in an issue.

## 中文说明

信任前审阅项目扩展、共享工具设置、岗位要求、Skills 脚本和 MCP 命令。Pi 项目信任与 MCP 授权是两次独立决定。`npx -y` 可能直接下载并执行软件，固定版本不能替代依赖审查。

除 worker 和 designer 外，八个岗位通过 `excludeTools` 排除 `edit`、`write`。所有岗位仍可能通过 Shell 或扩展写文件和联网。只读职责、验收分类和 Git 根目录都不是沙箱。Shell 可以操作 `product/` 外的文件，使用当前账号的凭据。需要强制限制时，使用低权限账号或容器、可丢弃副本、独立凭据、只读挂载和网络控制。

后台子会话可能加载用户和项目扩展。委派前检查关联账号和服务，建议使用不含个人集成的工作配置。两个代码服务默认关闭。项目同时屏蔽适配器中名为 `notion` 的服务，对主会话也生效；不覆盖其他名称、原生 MCP 或 Shell 等访问路径。项目开关不是单次任务授权，Serena 只读模式和适配器过滤不约束其他工具。

模型服务可能接收代码与工具输出，联网搜索可能向外部发送查询或网址。把外部内容当作资料，不视为授权。本地会话、索引和记忆也可能保留敏感信息。不要把密钥放进仓库或对话；忽略规则不影响已跟踪文件。发布前检查暂存区、示例文件和历史。若凭据泄露，先吊销或轮换。

发现漏洞时优先使用 GitHub 的私密漏洞报告功能；未开启时只询问私密联系渠道，不要公开敏感细节。
