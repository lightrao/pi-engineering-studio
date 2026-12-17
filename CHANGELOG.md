# Template releases · 模板版本

This log describes the upstream template, not the products created from it. [Create a studio](https://github.com/lightrao/pi-engineering-studio/generate) from the default branch or [reproduce a specific release](docs/getting-started.md#reproduce-a-release).

## [v0.4.0](https://github.com/lightrao/pi-engineering-studio/releases/tag/v0.4.0) · 2026-12-17 UTC

[Migration · 迁移](docs/configuration.md) · [Review handoff · 审查交接](docs/engineering/workflow.md#交付审查与验收) · [v0.3.2 → v0.4.0](https://github.com/lightrao/pi-engineering-studio/compare/v0.3.2...v0.4.0)

Specialists now check effective project approvals and exclusions, reject unsupported definitions and report failures. Normal subagent launches use a fresh-context guard. Migrate the new project extension together with the delegate role (including its foreground guard) and recheck CodeGraph approval after the telemetry flag change. The same ten roles now share `subagents.defaultModel`; migrate [project settings](.pi/settings.json) and roles together. Use Pi’s own model list and Subagents diagnostics instead of the template preflight scripts.

中文：修复专岗审批与工具过滤，新增常规委派 fresh 保护。环境和岗位诊断交给 Pi 与 Subagents，仅保留桥接和委派扩展的回归测试。升级时同步新增扩展与 delegate 岗位，审阅 CodeGraph 命令，按需重新审批。十岗型号不变，改由项目设置统一指定。同步迁移岗位和设置，保留自选模型。

Sophia reports the host status separately from the delivery decision. Structured reviewer findings and independent verification do not change a writer’s `review-required` status in Pi Subagents 0.90.0.

中文：Sophia 根据结构化审查与独立运行验证判断是否交付，另报宿主原始状态。Pi Subagents 0.90.0 不会将独立审查结果回填到 writer 的 `review-required` 记录。

Checks · 验证：Offline regression tests and local links passed. 隔离样例中，真实 reviewer 和 verifier 识别了错误实现，并确认了修复；未逐岗或跨平台验证。

## [v0.3.2](https://github.com/lightrao/pi-engineering-studio/releases/tag/v0.3.2) · 2026-12-17 UTC

[Environment guide](docs/environment.md) · [Reproduce this release](docs/getting-started.md#reproduce-a-release) · [v0.3.1 → v0.3.2](https://github.com/lightrao/pi-engineering-studio/compare/v0.3.1...v0.3.2)

Documentation only. The bilingual guide separates user installations from project files and explains how to verify delegation and optional services. See [security](SECURITY.md) and [troubleshooting](docs/troubleshooting.md) for OpenRouter data sharing, access and billing.

中文：新增工作室环境复现清单，区分用户安装、仓库自带资源与可选服务，补充跨模型委派的数据去向和授权排障。岗位、模型、依赖和工具权限不变。已有工作室无需迁移配置。

Checks · 验证：Offline studio checks and local links passed. 未在全新机器上安装，也未重测在线委派或 MCP 服务。

## [v0.3.1](https://github.com/lightrao/pi-engineering-studio/releases/tag/v0.3.1) · 2026-12-17 UTC

The nine specialists and `delegate` now default to `openrouter/deepseek/deepseek-v4.1-flash-1214`. Sophia keeps the main session model. Delegated context goes to OpenRouter and its model provider and may incur separate charges. Configure access before delegating or remove the `model:` line in each role to restore parent-model inheritance.

中文：九个专岗和 `delegate` 默认通过 OpenRouter 使用 DeepSeek V4.1 Flash。Sophia 的模型、岗位思考强度和工具权限不变。委派前请确认数据传输授权和费用。已有工作室不会自动升级，可按需同步 `.pi/agents/` 中的模型行。

Checks · 验证：Offline studio checks passed. A studio with identical role files completed one live Sophia → scout read-only task. 同配置实例的 scout 正确返回了 README 首行；未逐岗实测或验证多级委派。

## [v0.3.0](https://github.com/lightrao/pi-engineering-studio/releases/tag/v0.3.0) · 2026-12-17 UTC

**Release commit · 发行提交**: [`52231a49bf33127e50db1a8546a96efc302d0d56`](https://github.com/lightrao/pi-engineering-studio/commit/52231a49bf33127e50db1a8546a96efc302d0d56) · [v0.2.1 → v0.3.0](https://github.com/lightrao/pi-engineering-studio/compare/v0.2.1...v0.3.0) · [Reproduce this release](docs/getting-started.md#reproduce-a-release)

**Review permissions before upgrading.** All roles now retain `edit` and `write`. The unlisted `delegate` runs in the background by default and can dispatch the nine specialists, not itself. Sophia and background delegate inherit personal integrations, including Notion when configured. Specialists use fresh context and explicit extensions without the personal adapter. These tool settings are not a shell or network sandbox.

Serena and CodeGraph are enabled but still require project approval, a language server and a reviewed index for useful queries. The specialist approval reader requires pi-mcp-adapter 7.0.1. Migrate `.pi/role-tools/` together with the roles and adapter configuration. See [security](SECURITY.md) and [setup](TOOLING_REFERENCE.md#mcp-setup).

中文：全员保留编辑与写入工具。主管替身 `delegate` 默认在后台运行，可调度九个专岗。只有 Sophia 与后台助手继承个人 Notion 适配器；专岗默认使用全新上下文和独立扩展。这不是系统级隔离。两项代码服务已开启，仍需逐项目审批和准备语言服务、索引。已有工作室不会自动升级。

[Checks · 验证](https://github.com/lightrao/pi-engineering-studio/blob/5f761156e502395158e65cf9d524ebcaddd689d1/docs/engineering/maintenance.md#v030-发行复核)：离线岗位、技能及权限检查通过。隔离的 Pi SDK 会话使用模拟服务验证了专岗工具发现与 Notion 排除；未验证真实外部服务、完整嵌套委派或产品交付。

## [v0.2.1](https://github.com/lightrao/pi-engineering-studio/releases/tag/v0.2.1) · 2026-12-16 UTC

[v0.2.0 → v0.2.1](https://github.com/lightrao/pi-engineering-studio/compare/v0.2.0...v0.2.1) · [Reproduce this release](docs/getting-started.md#reproduce-a-release)

Keep nine advertised roles and the unlisted fallback `delegate`. Shorter role prompts and charter; per-task `options.skill` replaces 15 fixed bindings. Only worker and designer retain the default `edit` and `write` tools. Shell access remains. See [migration](docs/configuration.md#updating-a-studio--更新已有工作室) and [local checks](https://github.com/lightrao/pi-engineering-studio/blob/5f761156e502395158e65cf9d524ebcaddd689d1/docs/engineering/maintenance.md#v021-本地候选验收).

中文：保留 9 个展示岗位和备用助手，精简章程与岗位职责。Sophia 按任务选配技能，保留 Matt 原版 39 个技能和 MCP 配置。八个岗位排除编辑工具，仍可通过 Shell 写入。更新离线检查，使用 OpenRouter `deepseek/deepseek-v4.1-flash-1214` 验证零、单、双技能三种前台只读委派。未验证后台服务或完整产品交付。

## [v0.2.0](https://github.com/lightrao/pi-engineering-studio/releases/tag/v0.2.0) · 2026-12-16 UTC

**Release commit · 发行提交**: [`3d00d434ece86db96dd611165584adca10b24232`](https://github.com/lightrao/pi-engineering-studio/commit/3d00d434ece86db96dd611165584adca10b24232) · [v0.1.0 → v0.2.0](https://github.com/lightrao/pi-engineering-studio/compare/v0.1.0...v0.2.0) · [Reproduce this release](docs/getting-started.md#reproduce-a-release)

All ten roles share [Pi's configured tools](TOOLING_REFERENCE.md#shared-tools) instead of per-role allowlists. **This expands shell, write and extension access.** Review [security](SECURITY.md) before upgrading. Web and MCP are optional. Serena and CodeGraph start disabled. The project also disables the adapter entry named `notion`. All 39 Matt skills retain upstream invocation settings. Only the delegation guide remains from the package (no council or prompts). Eight roles have 15 explicit bindings; role prompts and the charter define deliverables. Reviewer can inspect fixed revisions with Git. See [migration](docs/configuration.md#updating-a-studio--更新已有工作室) and [offline checks](https://github.com/lightrao/pi-engineering-studio/blob/5f761156e502395158e65cf9d524ebcaddd689d1/docs/engineering/maintenance.md#offline-check--离线核对岗位和技能).

中文：10 个固定岗位共享工具，按职责和任务范围自主选用。所有岗位都可能执行命令、写入文件和使用外部服务；升级前应复查环境。两个代码服务默认关闭，项目另行屏蔽名为 `notion` 的适配器服务。39 个 Matt 技能沿用原版调用设置。包内只保留委派指南和扩展，不加载会议技能和六个模板。8 个岗位共 15 项绑定。交付要求写入岗位提示词和章程，新增离线检查。下方首版验证不代表本次变更。

Added a [maintenance guide](https://github.com/lightrao/pi-engineering-studio/blob/5f761156e502395158e65cf9d524ebcaddd689d1/docs/engineering/maintenance.md) for controlled comparisons, role upgrades, offline skill checks and background task diagnostics. Earlier prototype observations are separate from release results.

Documentation: added [one-command local and hosted creation](README.md#create-and-start-in-one-command), [recovery after reinstalling](docs/getting-started.md#restore-an-existing-studio), release verification, version selection and [instructions for existing studios](docs/configuration.md). That documentation update alone did not change runtime settings.

### Verification · 验证范围

The offline check passed with Pi Subagents 0.90.0: ten roles, 15 skill bindings across eight roles, upstream invocation flags (15 discoverable and 24 manual), no nested launches, and cold-cache launch plans. This is not a live MCP test. See the [release checks and separate historical results](https://github.com/lightrao/pi-engineering-studio/blob/5f761156e502395158e65cf9d524ebcaddd689d1/docs/engineering/maintenance.md#local-smoke-check--本次隔离验证).

On macOS arm64 with Node.js 26.15.0 and Pi 1.10.0, an anonymous clone of [02d4b2a](https://github.com/lightrao/pi-engineering-studio/commit/02d4b2a159a07ff7bfd8132bdf67db1f242f0df7) installed Pi Subagents 0.90.0 on first trusted launch with an empty user profile and npm cache. RPC listed 61 commands, including 40 skills and `subagents-doctor`. In a separate authenticated session in the clone, GPT-6.3 Astra delegated to a foreground verifier with fresh context. It read the product placeholder and returned matching Git roots. No tracked or untracked changes remained. Only release documentation changed after this check.

A second anonymous clone checked out the annotated v0.2.0 tag at `3d00d43`. Git integrity, RPC discovery and the offline role checks passed again. The published GitHub Release targets that commit. The live delegation was not repeated on the tag.

中文：候选提交与正式标签之间只有发行文档变更。正式标签另行匿名克隆，复查了 Git 完整性、命令发现及离线岗位配置。候选提交的匿名克隆首次安装、40 个技能入口、10 个岗位和 15 项绑定通过检查。另用已登录的真实模型完成前台 verifier 只读委派，确认工作室与产品共用 Git 根。未验证新账户登录、后台 Web/MCP 服务、真实产品索引、完整示例或其他平台。

## [v0.1.0](https://github.com/lightrao/pi-engineering-studio/releases/tag/v0.1.0) · 2026-12-15 UTC

[Initial commit](https://github.com/lightrao/pi-engineering-studio/commit/4a65b374d36b66be9751f863a4c3479a1c924f20). One Git root and one Pi project per product. Nine advertised specialists, one fallback and 39 Matt Pocock skills. English and Chinese quick starts, a read-only verifier check and two example briefs.

| Check | Evidence | Limits |
| --- | --- | --- |
| Fresh user profile | On macOS Apple Silicon with Node.js 26.15.0, Pi 1.10.0 installed Pi Subagents 0.90.0 on trusted startup. Discovery found 10 roles, 9 advertised, 9 explicit skill assignments and 39 project skills. The extension supplied 2 more skills. | No credentials in this profile. Pi requested login; a new-account login was not tested. |
| Delegation | In a separate authenticated session, a foreground verifier read `product/README.md` and reported identical Git roots from both directories with project MCP servers blocked. | Not evidence of background MCP access, CodeGraph indexing or end-to-end example execution. |
| Distribution | An anonymous clone matched the tagged commit. Git integrity checks passed. | Windows and Linux were not tested. |

**中文摘要**：首版用空用户目录验证安装和资源发现，未用该环境登录模型。只读委派另在已登录环境完成，不依赖 MCP。匿名克隆与标签一致。新账户后台 MCP、完整软件和游戏示例、Windows 和 Linux 仍待独立验证。这里记录的是上游模板，不是你的产品版本。
