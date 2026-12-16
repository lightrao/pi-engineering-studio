# Tool reference · 工具体系参考

[Basic setup](docs/getting-started.md) needs only Git, Node.js with npm, Pi and a model account. The optional tools below enable specific roles, not the first verifier check. See [Security](SECURITY.md) before installing. These are reference versions, not a lockfile for your machine.

[Maintenance and regression checks](docs/engineering/maintenance.md) · [维护与对照实验](docs/engineering/maintenance.md)

## Optional tools · 按需安装

Run only the lines you need. These commands affect your **user environment**, not just one repository. Serena requires [uv](https://docs.astral.sh/uv/getting-started/installation/) and a Python 3.13 runtime that uv can locate or provision.

```sh
# MCP: scout, architect, worker, reviewer
pi install npm:pi-mcp-adapter@7.0.1
# Web: researcher, evidence-auditor
pi install npm:pi-web-access@0.48.0
# Serena: scout, architect, worker
uv tool install -p 3.13 'serena-agent==2.1.0'
serena --version
```

[Pi MCP Adapter](https://github.com/nicobailon/pi-mcp-adapter/blob/v7.0.1/docs/configuration.md#project-server-trust) reads [the server definitions](.pi/mcp-adapter.json). Do not duplicate these servers in native Pi MCP settings. Inspect both commands and approve only required servers in a trusted interactive session. The default selection declines approval; `/reload` can prompt again. The adapter remembers the project path, server name and effective definition. New copies or changed definitions can require new approval. Don't use global auto-approval. Check `/mcp`, restart, then [test child access](docs/getting-started.md#full-team-check).

中文：上面的命令会安装用户级工具。按岗位选用，不必为基础验收安装全部工具。项目级 MCP 配置由 Adapter 读取，在新仓库分别确认项目和服务授权。默认选项是拒绝；误拒可用 `/reload`。重启后让对应后台岗位实测。

## Serena

Start Pi at the repository root. `--project .` activates that directory. [Serena configuration](.serena/project.yml) omits `project_name`, so 2.1.0 uses the directory name. Choose a distinct name. `language_servers: []` is intentional: text search is the first check. Configure the language server for your stack before relying on symbol navigation. Put private overrides in `.serena/project.local.yml`.

## CodeGraph

The adapter runs `npx -y @colbymchenry/codegraph@1.6.5 serve --mcp`. It can fetch this package. A responding server does not mean an index exists. Review what will be indexed first. Only once you have product source, run from the **studio root**:

```sh
npx -y @colbymchenry/codegraph@1.6.5 --version
npx -y @colbymchenry/codegraph@1.6.5 init --local-only
```

中文：Serena 使用目录名，符号分析需另配语言服务器。CodeGraph 首次运行可能下载软件；有实际源码且确认索引范围后才在工作室根目录建索引。不要提交 `.codegraph/`。

## 岗位能力与边界

See the [role and skill map](docs/configuration.md), [Pi Subagents role format](https://github.com/nicobailon/pi-subagents/blob/v0.90.0/docs/agents.md) and [tool reference](https://github.com/nicobailon/pi-subagents/blob/v0.90.0/docs/tool-reference.md). Background children need the extensions they call. A skill adds guidance, not tools or permissions. Use one parallel workflow for independent tasks. Review submitted results rather than inferring success from launch. An asynchronous writer may require independent review before acceptance.

岗位权限见各文件头。涉及扩展的岗位保留后台模式，多个独立任务用一次并行调用。异步写入岗位可能需要独立审查。发现、启动、完成和验收是四个不同的检查点。
