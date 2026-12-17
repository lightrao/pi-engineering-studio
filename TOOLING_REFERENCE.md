# Tool reference · 工具体系参考

Sophia assigns work by expertise. The ten [roles](.pi/agents/) start from a common tool selection; none requires Web or MCP to start. See [setup](docs/getting-started.md), [security](SECURITY.md) and [maintenance](docs/engineering/maintenance.md). The versions below are references, not a machine lockfile.

## Shared tools

- [Project settings](.pi/settings.json) add `grep`, `find`, `ls`, `codemode` and `tool_search` to [Pi's selection](https://github.com/earendil-works/pi/blob/v1.10.0/packages/coding-agent/docs/settings.md) where registered. The normal defaults include `read`, `bash`, `edit` and `write`. Project additions also apply to the main session.
- All roles keep edit/write and use fresh context. Only background delegate inherits Sophia's ambient extensions and may delegate to the nine specialists (no self-recursion; host depth limits apply). Use the [Pi Subagents role rules](https://github.com/nicobailon/pi-subagents/blob/v0.90.0/docs/agents.md#tool-and-extension-selection).
- Specialists explicitly load [search](.pi/role-tools/search.ts) and [code and Web tools](.pi/role-tools/specialist.ts), not the personal adapter. The [Pi SDK](https://github.com/earendil-works/pi/blob/v1.10.0/packages/coding-agent/docs/sdk.md) supplies tool search and native MCP. [Server selection](.pi/role-tools/servers.mjs) defaults to hidden and exposes only approved code tools via [deferred discovery](https://github.com/earendil-works/pi/blob/v1.10.0/packages/coding-agent/docs/mcp.md#control-tool-exposure).

| 岗位 | 编辑、工具发现、Serena、CodeGraph | Web | 个人 Notion | 调度 |
| --- | --- | --- | --- | --- |
| Sophia、后台 delegate | 全部 | 按需 | 继承个人配置 | 九个专岗 |
| scout、reviewer、verifier | 全部 | 任务明确需要时 | 不接入 | 无 |
| architect、designer、worker、researcher、evidence-auditor、oracle | 全部 | 按需 | 不接入 | 无 |

Web 区分是工作约定，不是断网。所有人都有 Bash 和文件编辑能力，见[安全边界](SECURITY.md)。审批、服务准备和工具注册缺一不可；不能从岗位表推断连接成功。

## Optional tools · 按需安装

Install only what you need, **outside the template**. These commands change your user environment. The first two packages may already appear under User packages in `pi list`. Serena needs uv and Python 3.13.

```sh
# Optional background web research
pi install npm:pi-web-access@0.49.0
# Optional project MCP services
pi install npm:pi-mcp-adapter@7.0.1
# Only for Serena
uv tool install -p 3.13 'serena-agent==2.1.0'
serena --version
```

Pi Web Access can expose `web_search`, `fetch_content`, `get_search_content` and `source_check`. Depending on [activation settings](https://github.com/nicobailon/pi-web-access/tree/v0.49.0), use `web_enable` first if offered. No role requires all four tools. Without live access, distinguish reviewing supplied sources from independently retrieving them.

## MCP setup

1. Review the [project commands](.pi/mcp-adapter.json) and personal integrations. Both code services are enabled, not pre-approved. Keep Notion only in the user adapter. Never put credentials in this repository. Prepare the product language server and reviewed index before approving the commands.
2. In a trusted interactive session, `/reload`, inspect each command and approve only the intended service. The prompt defaults to denial. [Approval](https://github.com/nicobailon/pi-mcp-adapter/blob/v7.0.1/docs/configuration.md#project-server-trust) is tied to the project, server name and effective definition. A one-process flag is not saved consent for a background runner. Never enable global auto-approval for this.
3. Check the service in `/mcp`, exercise a known query and restart Pi after first discovery. Use the same role for a [background check](docs/getting-started.md#full-team-check). A changed definition, installation or product copy may require new approval or refreshed metadata.
4. Leave `directTools: "search"` and the service filters in place. For Sophia and background delegate use the adapter's [discovery tools](https://github.com/nicobailon/pi-mcp-adapter/blob/v7.0.1/docs/tools.md), e.g. `mcp({ search: "find_symbol" })` or `mcp({ server: "codegraph" })`. Call the discovered tool through the gateway or directly when offered. No role needs a strict `mcp:` selector or preloaded cache. To retire a service, finish running tasks, use `/mcp-adapter disable serena` or `/mcp-adapter disable codegraph`, then restart.

专岗通过 `tool_search` 查找 `mcp__serena__find_symbol` 或 `mcp__codegraph__codegraph_explore`，没有通用 mcp 网关。扩展从 Pi 用户目录的 npm/node_modules 读取可选 Web 包和 7.0.1 适配器。仅复用该项目已保存的精确命令审批，不自动批准。依赖[此版本内部审批接口](https://github.com/nicobailon/pi-mcp-adapter/blob/v7.0.1/project-server-trust.ts)；版本变化时专岗停用代码服务，复核后再升级。个人 Notion 不存在时不补建。后台 delegate 继承个人扩展，强制前台不会自动加载。保留 delegate 的 `subagentOnlyExtensions` 中的搜索和委派保护扩展，确保前台再委派也执行 fresh 检查。

### Specialist bridge · 专岗桥接范围

The bridge reads adapter configuration to compare definitions; only locally defined `serena` and `codegraph` can reach the specialist registry. It checks saved approval against the effective definition. It accepts the `exposeResources` default but never forwards a personal server or inherited launch fields. Changed CodeGraph arguments (`--no-telemetry`) require review and may require fresh approval.

- 项目文件支持 JSONC。`disabled` 缺省为启用，仍须审批。保留 `directTools: "search"`，`includeTools` 必须列出原始工具名，不支持包含通配符；`excludeTools` 按适配器选择器优先排除，全部排除时不注册服务。
- 仅支持 stdio 字面量命令和参数、绝对 `cwd`、字面量 `env`、`description` 和整数 `requestTimeoutMs`（正值转秒，非正值用默认超时）。不支持动态变量、命令取密、额外执行字段或需逐工具批准的策略。全局 `approveTools` 只接受未设置、`false` 或空数组；不推测非空名单是否与专岗无关。专岗服务保持 `hidden`，只开放选中工具。
- 同名全局配置引入额外字段时拒绝该服务，不将个人配置降级为专岗配置。排查来源、保存审批和子会话诊断；不要为消除报错放宽个人安全策略。

### Product acceptance · 产品验收

1. 在工作室根目录核对 Serena 的只读配置和产品语言服务器，确认 CodeGraph 已按授权范围索引产品源码。
2. 选取一个有已知跨文件调用方的产品符号。让 Sophia 用一次并行后台委派，分别让两个 fresh scout 通过 Serena 的 `find_symbol`、`find_referencing_symbols` 和 CodeGraph 的 `codegraph_explore` 查询。禁止改文件、建索引或代为授权。
3. 核对两份子会话的真实工具记录、定义、调用位置和源码。若服务缺失、结果不符或仅文本命中，记录缺口，按[排障指南](docs/troubleshooting.md)处理，不把工具可见当作通过。

## Serena

Run Pi from the studio root. `--project .` activates it. Use distinct directory names. [Project configuration](.serena/project.yml) fixes `agent_interface: tools` for individually named operations instead of the REPL, and `read_only: true` disables Serena edits. Leave those in place. Before enabling Serena configure a supported language server for **your product**, e.g. `language_servers: [typescript]` for a JS/TS product using LSP. The template's empty list is not a working symbol setup. Use `.serena/project.local.yml` for private overrides. Check [languages](https://github.com/oraios/serena/blob/v2.1.0/docs/01-about/020_programming-languages.md) and [interfaces](https://github.com/oraios/serena/blob/v2.1.0/docs/02-usage/050_configuration.md#agent-interfaces).

中文：先配置语言服务并核对已知符号与引用。只命中文本不等于符号功能正常；若能查定义却查不到已知调用方，检查语言服务项目范围，参见[隔离验证](https://github.com/lightrao/pi-engineering-studio/blob/5f761156e502395158e65cf9d524ebcaddd689d1/docs/engineering/maintenance.md#local-smoke-check--本次隔离验证)。仅看到 `serena_repl` 时先查接口、服务定义和缓存，不要为此放开适配器的工具过滤。

## CodeGraph

The adapter can download and run `@colbymchenry/codegraph@1.6.5` via `npx -y`. Review the indexing scope first. Only after adding real source, run from the **studio root**:

```sh
npx -y @colbymchenry/codegraph@1.6.5 --version
npx -y @colbymchenry/codegraph@1.6.5 init --local-only
```

A responding server does not imply a usable [index](https://github.com/colbymchenry/codegraph/tree/v1.6.5#3-initialize-each-project). Don't commit `.codegraph/`. `--local-only` affects Git ignore rules, not access isolation.
