# Customization · 调整团队

Start with the [charter](../AGENTS.md), [roles](../.pi/agents/) and [settings](../.pi/settings.json). Sophia is the main session. The ten roles share [Pi's tool settings](../TOOLING_REFERENCE.md#shared-tools). Role prompts and skills define responsibilities, **not isolated permissions**. Before using a personal profile, review its extensions, services and parent instructions. See [security](../SECURITY.md).

Use `model: inherit` to request the immediate parent model. Removing `model:` leaves room for `subagents.defaultModel`. Per-run and role overrides can supersede either choice. See [model precedence](https://github.com/nicobailon/pi-subagents/blob/v0.90.0/docs/models.md).

十岗默认走 OpenRouter。优先级从高到低：单次指定、提供商岗位覆盖、普通岗位覆盖、岗位 `model:`、`subagents.defaultModel`、父会话模型。`model: inherit` 明确选择直接上级的模型；嵌套委派时上级可能是 delegate。

| Role | Responsibility |
| --- | --- |
| scout | Trace current behavior and dependencies |
| researcher | Investigate external facts and alternatives |
| evidence-auditor | Check claims against original sources |
| architect | Design interfaces and system evolution |
| designer | Explore product and game experiences through prototypes |
| worker | Implement, test and repair |
| reviewer | Independently review designs and code changes |
| verifier | Run and observe acceptance scenarios |
| oracle | Challenge decisions and assumptions |
| delegate | Act for Sophia, implement and dispatch specialists |

Built-ins are disabled. All roles retain edit/write. Only the unlisted delegate has nested delegation enabled, limited to the nine specialists. Use background delegate for personal integrations. Specialists use explicit [role extensions](../.pi/role-tools/), not ambient extensions. See [role selection](https://github.com/nicobailon/pi-subagents/blob/v0.90.0/docs/agents.md#tool-and-extension-selection).

**Fresh vs fork.** All roles default to fresh. Do not fork a parent transcript into a specialist: it may contain Notion data. Pass only authorized task inputs. The [project guard](../.pi/extensions/studio-context.ts) inserts `options.context: "fresh"` on ordinary `subagent` launches and rejects `fork` and `profile`. Without the hook, the [global default](https://github.com/nicobailon/pi-subagents/blob/v0.90.0/docs/configuration.md#defaultsubagentcontext) in the user extension config outranks role defaults. See [limits](../SECURITY.md).

**Skills.** [Pi](https://github.com/earendil-works/pi/blob/v1.10.0/packages/coding-agent/docs/skills.md) discovers 39 shared skills under `.agents/skills/`. The `../.agents/skills` exclusion is relative to `.pi/` and affects role scanning only. [Pi Subagents](https://github.com/nicobailon/pi-subagents/blob/v0.90.0/docs/agents.md#skills) resolves `skillPath` relative to the role file, so every role can locate [Matt’s project copies](../.agents/skills/) without preselecting any. Sophia may pass `options.skill` on a task. The child receives metadata and paths for on-demand `read`, not the full text. Verify the resolved paths: missing files can trigger fallback discovery or warnings. See the [lockfile](../skills-lock.json).

中文：十个岗位均保留 `skillPath: ../../.agents/skills` 定位原版目录，省略岗位级 `skills`。Sophia 按任务选配与职责和授权相容的技能。以下是一次前台委派参数示例，假设用户已确认测试边界：

```json
{
  "agent": "worker",
  "task": "在 product/ 计分器中实现重置功能。已确认从公开按钮验证：加两次再重置，显示 0。仅修改计分器及其测试。",
  "options": { "context": "fresh", "skill": "tdd" },
  "async": false
}
```

普通调查可以省略 `options.skill`；多项用逗号分隔，如 `"options": { "context": "fresh", "skill": "tdd, diagnosing-bugs" }`。选择只对本次委派生效。用 fresh 核对实际路径；fork 还可能看到父会话目录。手动技能保留用户入口。详见[任务交接](engineering/workflow.md)。

## Configuration boundaries · 配置边界

A new studio inherits repository files, not the creator’s Pi profile. Start Pi at the studio root. Review user and project settings separately before diagnosing differences between machines.

| 范围 | 配置来源 | 换机或新建工作室时核对 |
| --- | --- | --- |
| Pi 本体 | 安装版本与启动参数 | 用 `pi --version` 确认版本。模板在默认工具基础上请求 `grep`、`find`、`ls`、`codemode`、`tool_search`，不保证每个子会话均已注册这些工具。 |
| 个人 | `~/.pi/agent/`、`~/.agents/skills/` | 主会话模型、认证、主题、快捷键、个人系统提示、模板及可选 Web/MCP 扩展不随仓库分发。不要把个人目录复制进项目。 |
| 工作室 | [章程](../AGENTS.md)、[项目设置](../.pi/settings.json)、[岗位](../.pi/agents/) | Sophia 是主会话的职责名称，不需要另装同名 Agent。项目固定 Pi Subagents 0.90.0，禁用包内岗位，保留 10 个项目岗位。 |
| 产品 | [产品目录](../product/README.md)、[工具配置](../TOOLING_REFERENCE.md#mcp-setup) | 模板中只有占位说明。补入源码后再选择语言服务、审查索引范围、逐项授权并进行后台验收；不在产品目录另建 Pi 项目。 |

## Skill discovery · 主会话技能发现

[Project settings](../.pi/settings.json) load the delegation guide only, not council mode or the six package prompts. Pi reads Matt’s 39 skills directly from the locked collection. Fifteen are discoverable by the model and 24 require explicit invocation.

主会话共 40 个技能：Matt 原版 15 个可自动发现、24 个仅手动调用，加上可自动发现的委派指南。用 `/skill:名称` 显式调用，例如 `/skill:to-spec`。调用技能不等于授权发布工单或提交代码。更新上游后核对锁文件及 `disable-model-invocation` 的变化，不为调整比例而改写原版。

**Why keep upstream defaults?** A method and a user command can serve different purposes. For example, [grilling](../.agents/skills/grilling/SKILL.md) describes the method, while [grill-me](../.agents/skills/grill-me/SKILL.md) explicitly starts an interview. A command appearing in the menu does not mean the model sees it in the automatic catalog.

- 原版 24 个文件设置了 `disable-model-invocation: true`，其余 15 个省略此字段。项目不建立同名替代入口，也不通过顶层 `skills` 过滤这批技能。遇到具体问题，先记录技能名、输入和实际表现，再评估是否需要调整。
- 包内岗位、技能和提示词模板分开管理。`subagents.disableBuiltins` 控制岗位；`packages[].skills` 排除 `council-mode`；`packages[].prompts: []` 只过滤该包的六个模板，不影响个人提示词或并行委派。

[Compare two copies and check the template](engineering/maintenance.md) · [维护与对照实验](engineering/maintenance.md)

## Updating a studio · 更新已有工作室

A template copy has independent Git history. Compare [releases](../CHANGELOG.md), selectively migrate reviewed changes on a branch, and preserve `product/`, custom roles, local settings, licenses and credentials. From v0.2.0, migrate role files, charter, workflow and offline check together. Remove fixed `skills` fields, retain `skillPath` and migrate `.pi/role-tools/` with the new role files. Re-enable only reviewed services. Repeat the [first check](getting-started.md#first-session) and [background checks](getting-started.md#full-team-check).

从 v0.3.2 迁移时一起审阅 `.pi/agents/delegate.md` 中的 `subagentOnlyExtensions`、`.pi/extensions/studio-context.ts`、`.pi/role-tools/` 和 `.pi/mcp-adapter.json`，重启后核对扩展及 CodeGraph 新命令的审批。不要复制旧审批文件。

从 v0.2.0 升级时一起核对岗位、章程、工作方法和离线脚本。保留产品与个人设置，同步岗位扩展和 MCP 配置，保留原版技能。运行 `node scripts/check-studio.mjs`，重启后用 `/subagents-doctor` 和实际委派复核。已启用两个代码服务的产品见[产品检查](engineering/maintenance.md#offline-check--离线核对岗位和技能)。
