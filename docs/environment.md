# Reproduce a studio · 复现工作室开发环境

**Start with the team, then add tools.** A new repository carries the roles, skills and project settings. It does not carry your Pi installation, accounts or approvals. To resume an existing product, [restore its own repository](getting-started.md#restore-an-existing-studio) instead of generating another studio.

**先复现团队，再按需接入工具。** 新建工作室用模板；换机继续开发已有产品，克隆自己的产品仓库。两种情况都从仓库根目录启动 Pi，不从 `product/` 启动。

Baseline / 核对基线：[40e7071](https://github.com/lightrao/pi-engineering-studio/commit/40e70715358a153e926ffcc32a9c1564c6c73833) 与 [v0.3.1](getting-started.md#reproduce-a-release) 仅有文档差异。下表记录本机观察值，不是最低版本要求，也不锁定间接依赖或模型输出。The baseline differs from v0.3.1 only in documentation. Versions below are observations, not a full lockfile.

## User scope · 每台机器准备

| Component / 组件 | Observed / 本机版本 | What to restore / 复现要求 |
| --- | --- | --- |
| Host / 主机 | macOS arm64 · Git 2.54.0 · Node.js 26.15.0 · npm 11.21.3 | Git, Node.js ≥ 22.19 and npm. 其他平台未验证。 |
| [Pi Coding Agent](https://github.com/earendil-works/pi) | 1.10.0 | Required. 本机用 Homebrew；新环境也可按 [Quick start](../README.md#quick-start) 用 npm 安装同版，选一种即可。 |
| Model access / 模型授权 | Sophia: session model / 主会话模型 | Use your own provider. 用 `/login`、`/model` 配置；子岗位另见下表。 |
| [Pi Web Access](https://github.com/nicobailon/pi-web-access) | 0.49.0 | Optional research. 可选联网研究；[历史实测](engineering/maintenance.md) 使用 0.48.0，不代表已复测 0.49.0。 |
| [Pi MCP Adapter](https://github.com/nicobailon/pi-mcp-adapter) | 7.0.1 | Optional code services. [专岗](../.pi/role-tools/specialist.ts)依赖此版本读取审批；版本不符时不加载代码服务。 |
| [Serena](https://github.com/oraios/serena) | serena-agent 2.1.0 · uv 0.13.9 | Optional CLI on PATH. 用 Python 3.13 安装；语言服务按产品另配。 |

Run `node scripts/check-environment.mjs` from the studio root to compare local versions. 专岗按 Pi 用户目录下的 `npm/node_modules` 查找可选包，不查找 Git 或其他安装路径。下方命令为推荐基线；历史测试版本见[维护记录](engineering/maintenance.md)。

Optional commands for a **new** user environment. Run only the lines you need, outside the repository. These change user settings. 新环境按需逐条执行；已有环境先查 `pi list` 和 `uv tool list`，不要覆盖现有配置。

```sh
pi install npm:pi-web-access@0.49.0
pi install npm:pi-mcp-adapter@7.0.1
uv tool install -p 3.13 'serena-agent==2.1.0'
```

Reference profile / 个人配置差异：`~/.pi/agent/settings.json` 中两个 Pi 包均按扩展入口过滤，启用 `builtin:tool-search`，关闭 `builtin:mcp` 和 `builtin:llama.cpp`。这些是参考机选择，不是项目要求。专岗仍可通过项目代码使用 Pi SDK 的 MCP 接口。Do not copy an entire profile. Personal prompts, Notion, Graphify and Playwright CLI are not required. 不要迁移个人凭据、审批记录或缓存到模板，参见[安全说明](../SECURITY.md)。

## Project scope · 每个仓库自带什么

| Component / 组件 | Tracked / 随仓库分发 | Local action / 本地操作 |
| --- | --- | --- |
| [Pi Subagents](https://github.com/nicobailon/pi-subagents) 0.90.0 | [Package declaration and filters](../.pi/settings.json) | Review and allow project installation on first launch. 首次信任后由 Pi 安装到 `.pi/npm/`，不再全局安装。内置岗位、`council-mode` 和包内提示模板已排除。 |
| [Team / 岗位](../.pi/agents/) | 9 specialists + `delegate` · [role tools](../.pi/role-tools/) | Sophia is the main session, not another install. 十岗默认 `openrouter/deepseek/deepseek-v4.1-flash-1214`；授权 OpenRouter，或改用 `model: inherit` 并核对[覆盖顺序](configuration.md)。 |
| [Matt Pocock Skills](https://github.com/mattpocock/skills) | [39 copies](../.agents/skills/) · [source lock](../skills-lock.json) | No reinstall. 15 个可发现、24 个手动调用。[Skills CLI](https://github.com/vercel-labs/skills) 是维护工具，启动不需要重新拉取技能。 |
| [Serena MCP](../.serena/project.yml) | Read-only / 只读，`language_servers: []` | Choose a language server for real product code. 空列表不是可用的符号分析环境。 |
| [CodeGraph](https://github.com/colbymchenry/codegraph) | [MCP command](../.pi/mcp-adapter.json) · `@colbymchenry/codegraph@1.6.5` | `npx` may download the package. 有源码后审查索引范围，按[索引指南](../TOOLING_REFERENCE.md#codegraph)在仓库根目录初始化；缓存不是项目索引。 |

## Verification · 如何判断复现成功

From the studio root / 在工作室根目录执行：

```sh
git rev-parse HEAD
node --version
pi --version
pi list
node scripts/check-studio.mjs
```

1. **Files / 配置** — Expect `pi-subagents@0.90.0` under Project packages. 两个可选 Pi 扩展若已安装，应列在 User packages。离线检查应报告 `9 advertised + delegate`、`15 discoverable and 24 manual`。这一步不调用模型或 MCP。
2. **Team / 委派** — Follow [First session](getting-started.md#first-session) and [Full team check](getting-started.md#full-team-check). 先确认 `verifier` 真正完成并返回两个相同的 Git 根目录，再验证后台委派。记录主模型、岗位模型和结果；仅收到启动通知不算成功。
3. **Optional tools / 可选服务** — Approve reviewed commands per project. 按[工具验收](../TOOLING_REFERENCE.md#product-acceptance--产品验收)逐项目审批和验证。用已知符号核对定义和跨文件调用方；没有产品源码时标记为未验证。联网研究另测实际网页读取，不以工具可见代替成功。
