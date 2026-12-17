# Customization · 调整团队

Start with the [charter](../AGENTS.md), [roles](../.pi/agents/) and [settings](../.pi/settings.json). Sophia is the main session. The ten roles share [Pi's tool settings](../TOOLING_REFERENCE.md#shared-tools). Role prompts and skills define responsibilities, **not isolated permissions**. Before using a personal profile, review its extensions, services and parent instructions. See [security](../SECURITY.md).

## Team model · 团队模型

Set `subagents.defaultModel` in [project settings](../.pi/settings.json) once for all roles without a model. This also affects other Pi subagents without their own model. For one role, `model: inherit` requests its immediate parent’s model. See [official precedence](https://github.com/nicobailon/pi-subagents/blob/v0.90.0/docs/models.md).

十岗共用项目默认值，不改 Sophia。升级时保留自选型号；要跟随团队默认值，删除旧岗位中的固定 `model:`。单次指定和岗位覆盖优先于岗位文件。删除项目默认值后，仍可能使用个人默认值，最后才是父模型。

## Roles and skills · 岗位与技能

See the [team](engineering/team.md) for responsibilities. Built-ins are disabled. All roles retain edit/write. Only the unlisted delegate has nested delegation enabled, limited to the nine specialists. Use background delegate for personal integrations. Specialists use explicit [role extensions](../.pi/role-tools/), not ambient extensions. See [role selection](https://github.com/nicobailon/pi-subagents/blob/v0.90.0/docs/agents.md#tool-and-extension-selection).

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

Pi discovers 15 of Matt’s 39 skills automatically; 24 are manual. The package adds the delegation guide only. [Why 40 skills?](troubleshooting.md#why-do-i-see-40-skills--为什么显示-40-个技能)

## Updating a studio · 更新已有工作室

A template copy has independent Git history. Compare [releases](../CHANGELOG.md), selectively migrate reviewed changes on a branch, and preserve `product/`, custom roles, local settings, licenses and credentials. Re-enable only reviewed services. Repeat the [first check](getting-started.md#first-session) and [background checks](getting-started.md#full-team-check).

从 v0.3.2 迁移时，同步核对 `.pi/settings.json` 与 `.pi/agents/` 下的全部岗位。默认型号已集中到[团队模型](#team-model--团队模型)，保留自选型号和岗位覆盖。一起审阅 `.pi/agents/delegate.md` 中的 `subagentOnlyExtensions`、`.pi/extensions/studio-context.ts`、`.pi/role-tools/` 和 `.pi/mcp-adapter.json`，重启后核对扩展及 CodeGraph 新命令的审批。不要复制旧审批文件。
