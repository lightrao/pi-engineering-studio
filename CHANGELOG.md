# Template releases · 模板版本

This log describes the upstream template, not the products created from it. [Create a studio](https://github.com/lightrao/pi-engineering-studio/generate) from the default branch or [reproduce a specific release](docs/getting-started.md#reproduce-a-release).

## Unreleased · 尚未发行

All ten roles share [Pi's configured tools](TOOLING_REFERENCE.md#shared-tools) instead of per-role allowlists. **This expands shell, write and extension access.** Review [security](SECURITY.md) before upgrading. Web and MCP are optional. Serena and CodeGraph start disabled. The project also disables the adapter entry named `notion`. The template bundles only Matt Pocock’s 39 skills. Three roles have five explicit bindings; role prompts and the charter define deliverables. Reviewer can inspect fixed revisions with Git. See [migration](docs/configuration.md#updating-a-studio--更新已有工作室) and [offline checks](docs/engineering/maintenance.md#offline-check--离线核对岗位和技能).

中文：10 个固定岗位共享工具，按职责和任务范围自主选用。所有岗位都可能执行命令、写入文件和使用外部服务；升级前应复查环境。两个代码服务默认关闭，项目另行屏蔽名为 `notion` 的适配器服务。仅保留 Matt 的 39 个技能，3 个岗位共 5 项显式绑定。交付要求写入岗位提示词和章程，新增离线检查。下方首版验证不代表本次变更。

Added a [maintenance guide](docs/engineering/maintenance.md) for controlled comparisons, role upgrades, offline skill checks and background task diagnostics. Earlier prototype observations are separate from release results.

Documentation: added [one-command local and hosted creation](README.md#create-and-start-in-one-command), [recovery after reinstalling](docs/getting-started.md#restore-an-existing-studio), release verification, version selection and [instructions for existing studios](docs/configuration.md). That documentation update alone did not change runtime settings.

### Verification of the unreleased changes · 尚未发行变更的验证

These changes are on `main` as [`fde8093`](https://github.com/lightrao/pi-engineering-studio/commit/fde809327a1b2a45e3c938e7d39f1e6ee0ec874b). No tag or release has been created for them; the latest release is still [v0.1.0](https://github.com/lightrao/pi-engineering-studio/releases/tag/v0.1.0).

| Check | Evidence | Limits |
| --- | --- | --- |
| Offline check | `node scripts/check-studio.mjs` passed for 10 project roles, the 39 Matt Pocock skills with their locked source, 5 bindings across 3 roles, no tool allowlists, no nested launches, and launch plans with both code services disabled and then enabled without a cache. | Uses the installed 0.90.0 internals and synthetic metadata. No model, server or index. |
| Clean clone | An anonymous clone of `fde8093` matched the reviewed tree. With an empty user profile and npm cache, the first trusted start installed Pi Subagents 0.90.0 from npm. RPC `get_commands` listed 68 commands, including 41 skill commands (39 locked skills plus `pi-subagents` and `council-mode`) and `subagents-doctor`. Discovery found 10 project roles, 9 advertised, and 5 bindings resolved under `.agents/skills/`. | macOS Apple Silicon with Node.js 26.15.0 and Pi 1.10.0 only. No model credentials in this profile. |
| Foreground delegation | In that clone, a foreground verifier read `product/README.md` and reported identical Git roots for the repository and `product/`. The clone stayed clean afterwards. | The model response came from a local script, so this checks tools and delegation, not model judgment. Web, Serena and CodeGraph were not installed in this profile. |

中文：这些变更已作为 `fde8093` 推送到 `main`，尚未打标签或发布，最新正式版本仍是 v0.1.0。离线检查、匿名克隆的首次安装与岗位发现均已通过。前台 verifier 委派使用本地脚本模拟模型响应，只验证工具和委派链路。空用户目录下没有 Web、Serena 和 CodeGraph，也没有验证真实模型的判断。详见[隔离验证](docs/engineering/maintenance.md#local-smoke-check--本次隔离验证)。

## [v0.1.0](https://github.com/lightrao/pi-engineering-studio/releases/tag/v0.1.0) · 2026-12-15 UTC

[Initial commit](https://github.com/lightrao/pi-engineering-studio/commit/4a65b374d36b66be9751f863a4c3479a1c924f20). One Git root and one Pi project per product. Nine advertised specialists, one fallback and 39 Matt Pocock skills. English and Chinese quick starts, a read-only verifier check and two example briefs.

| Check | Evidence | Limits |
| --- | --- | --- |
| Fresh user profile | On macOS Apple Silicon with Node.js 26.15.0, Pi 1.10.0 installed Pi Subagents 0.90.0 on trusted startup. Discovery found 10 roles, 9 advertised, 9 explicit skill assignments and 39 project skills. The extension supplied 2 more skills. | No credentials in this profile. Pi requested login; a new-account login was not tested. |
| Delegation | In a separate authenticated session, a foreground verifier read `product/README.md` and reported identical Git roots from both directories with project MCP servers blocked. | Not evidence of background MCP access, CodeGraph indexing or end-to-end example execution. |
| Distribution | An anonymous clone matched the tagged commit. Git integrity checks passed. | Windows and Linux were not tested. |

**中文摘要**：首版用空用户目录验证安装和资源发现，未用该环境登录模型。只读委派另在已登录环境完成，不依赖 MCP。匿名克隆与标签一致。新账户后台 MCP、完整软件和游戏示例、Windows 和 Linux 仍待独立验证。这里记录的是上游模板，不是你的产品版本。
