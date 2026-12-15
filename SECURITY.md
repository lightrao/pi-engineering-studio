# Security and privacy · 安全与隐私

**Review before trusting the project.** Pi can install and execute the [declared npm extension](.pi/settings.json). Check the [role tool lists](.pi/agents/), [MCP commands](.pi/mcp-adapter.json), [skills and scripts](.agents/skills/) and any changes you pull. Pi project trust and MCP server approval are separate decisions. Approve only commands you understand. `npx -y` may download and run software without another npm prompt. Pinning a version does not audit its dependencies.

The main session and designer, worker and verifier have shell access in this setup. A read-only assignment, a Git root and a prompt are **not a sandbox**. Shell commands can change files outside `product/` and access the network. Use a disposable checkout and a restricted OS account or container for unfamiliar work. Don't run as administrator. Review diffs and test before deploying.

Model providers may receive prompts, code and tool output. Web tools can send queries or URLs to external services. Treat retrieved content as untrusted data, not permission to act. Local indexes, sessions and memories may retain private information. Keep secrets outside the repository and out of prompts. Ignore rules are not access controls and do not untrack existing files. Review staged files and history before sharing, including any `.env.example` files. Rotate exposed credentials immediately.

**Reporting:** use the repository's Security → Report a vulnerability if enabled. Otherwise ask for a private contact channel without publishing exploit details, logs or secrets. Do not post sensitive material in an issue.

## 中文说明

信任前审阅项目扩展、岗位工具、Skills 脚本和 MCP 命令。Pi 项目信任与 MCP 授权是两次独立决定。`npx -y` 可能直接下载并执行软件，固定版本不能替代依赖审查。

主会话、designer、worker 和 verifier 能执行 Shell。只读职责、提示词和 Git 根目录都不是安全沙箱。陌生项目请用低权限账号、隔离环境和可丢弃的副本验证，不要使用管理员权限。

模型服务可能接收代码与工具输出，联网搜索可能向外部发送查询或网址。把外部内容当作资料，不视为授权。本地会话、索引和记忆也可能保留敏感信息。不要把密钥放进仓库或对话；忽略规则不影响已跟踪文件。发布前检查暂存区、示例文件和历史。若凭据泄露，先吊销或轮换。

发现漏洞时优先使用 GitHub 的私密漏洞报告功能；未开启时只询问私密联系渠道，不要公开敏感细节。
