# Customization · 调整团队

Start with the [charter](../AGENTS.md), [roles](../.pi/agents/) and [settings](../.pi/settings.json). Sophia is the main session. The ten roles share [Pi's tool settings](../TOOLING_REFERENCE.md#shared-tools). Role prompts and skills define responsibilities, **not isolated permissions**. Before using a personal profile, review its extensions, services and parent instructions. See [security](../SECURITY.md).

| Role | Deliverable | Explicit skills |
| --- | --- | --- |
| scout | Current behavior and evidence | `codebase-design`, `domain-modeling` |
| architect | Design alternatives, domain terms | `codebase-design`, `domain-modeling` |
| designer | Disposable prototype | `prototype` |
| worker | Implementation and tests | `tdd`, `codebase-design`, `diagnosing-bugs` |
| reviewer | Independent findings on a specified scope | `codebase-design`, `code-review` |
| verifier | Reproducible observations | `tdd`, `diagnosing-bugs` |
| researcher | Primary sources | `research` |
| oracle | Challenge assumptions | `codebase-design`, `domain-modeling` |
| evidence-auditor, delegate | Independent checks or bounded investigation | — |

Built-in roles are disabled. Leave `allowedAgents:` empty to deny nested launches. Nine roles are advertised; `delegate` is unlisted. Use `async: true` for ambient extensions. Worker and designer are writers. The other roles have read-only assignments, **not read-only tools**. See the [official role format](https://github.com/nicobailon/pi-subagents/blob/v0.90.0/docs/agents.md#frontmatter-reference).

**Fresh vs fork.** Nine roles prefer fresh context. Oracle prefers a [fork](https://github.com/nicobailon/pi-subagents/blob/v0.90.0/docs/tool-reference.md#fork-context-details): the parent transcript, prompt, skill catalog and tool declarations can remain visible despite `inheritSkills: false` and `systemPromptMode: replace`. This does not grant the parent's tools. Request `options.context: "fresh"` for a blind review and provide only the evidence needed.

**Skills.** [Pi](https://github.com/earendil-works/pi/blob/v1.10.0/packages/coding-agent/docs/skills.md) discovers 39 shared skills under `.agents/skills/`. The `../.agents/skills` exclusion is relative to `.pi/` and affects role scanning only. [Pi Subagents](https://github.com/nicobailon/pi-subagents/blob/v0.90.0/docs/agents.md#skills) resolves `skillPath` relative to the role file, selects `skills` by name and provides locations for on-demand `read`. This is not a filesystem access boundary. Missing skills may warn without stopping a run. All 15 explicit bindings come from [Matt Pocock’s collection](../.agents/skills/), tracked in [skills-lock.json](../skills-lock.json). Keep team rules in the charter and deliverables in the role prompts. Add a template-owned skill only for a method that recurs and that the shared collection lacks; keep one-off requirements in the role prompt or the task. To intentionally update one upstream skill using Vercel Skills run `npx skills@1.11.0 update tdd -p` at the root and review the diff. No update is needed for setup.

中文：8 个岗位共 15 项显式绑定。evidence-auditor 与 delegate 不预选技能。岗位只借用相关方法，例如 verifier 复现而不修复，researcher 查证而不写报告。团队约定写在章程里，岗位提示词说明交付要求。只有反复出现且共享技能没有覆盖的方法，才新增模板自带技能；一次性要求写进岗位提示词或任务交接。技能提供方法，不授予权限；有冲突的步骤按[交接规则](engineering/workflow.md)处理。盲审显式选择 fresh。`acceptanceRole` 不限制写入或 Bash。安装项目包后在母版运行 `node scripts/check-studio.mjs`；产品副本按实际配置核对，重启再检查 `/subagents-doctor` 和实际调用。

## Configuration boundaries · 配置边界

A new studio inherits repository files, not the creator’s Pi profile. Start Pi at the studio root. Review user and project settings separately before diagnosing differences between machines.

| 范围 | 配置来源 | 换机或新建工作室时核对 |
| --- | --- | --- |
| Pi 本体 | 安装版本与启动参数 | 用 `pi --version` 确认版本。模板在默认工具基础上请求 `grep`、`find`、`ls`、`codemode`、`tool_search`，不保证每个子会话均已注册这些工具。 |
| 个人 | `~/.pi/agent/`、`~/.agents/skills/` | 模型、认证、主题、快捷键、个人系统提示、模板及可选 Web/MCP 扩展不随仓库分发。不要把个人目录复制进项目。 |
| 工作室 | [章程](../AGENTS.md)、[项目设置](../.pi/settings.json)、[岗位](../.pi/agents/) | Sophia 是主会话的职责名称，不需要另装同名 Agent。项目固定 Pi Subagents 0.90.0，禁用包内岗位，保留 10 个项目岗位。 |
| 产品 | [产品目录](../product/README.md)、[工具配置](../TOOLING_REFERENCE.md#mcp-setup) | 模板中只有占位说明。补入源码后再选择语言服务、审查索引范围、逐项授权并进行后台验收；不在产品目录另建 Pi 项目。 |

## Skill discovery · 主会话技能发现

[Project settings](../.pi/settings.json) load the delegation guide only, not council mode or the six package prompts. Pi reads Matt’s 39 skills directly from the locked collection. Fifteen are discoverable by the model and 24 require explicit invocation.

主会话共 40 个技能：Matt 原版 15 个可自动发现、24 个仅手动调用，加上可自动发现的委派指南。用 `/skill:名称` 显式调用，例如 `/skill:to-spec`。调用技能不等于授权发布工单或提交代码。更新上游后核对锁文件及 `disable-model-invocation` 的变化，不为调整比例而改写原版。

**Why keep upstream defaults?** A method and a user command can serve different purposes. For example, [grilling](../.agents/skills/grilling/SKILL.md) describes the method, while [grill-me](../.agents/skills/grill-me/SKILL.md) explicitly starts an interview. A command appearing in the menu does not mean the model sees it in the automatic catalog.

- 原版 24 个文件设置了 `disable-model-invocation: true`，其余 15 个省略此字段。项目不建立同名替代入口，也不通过顶层 `skills` 过滤这批技能。遇到具体问题，先记录技能名、输入和实际表现，再评估是否需要调整。
- 包内岗位、技能和提示词模板分开管理。`subagents.disableBuiltins` 控制岗位；`packages[].skills` 排除 `council-mode`；`packages[].prompts: []` 只过滤该包的六个模板，不影响个人提示词或并行委派。
- 15 项岗位绑定指岗位与技能之间的对应关系，不是额外的 15 个技能。例如 architect 与 reviewer 都引用同一份 `codebase-design`。主会话能发现某技能，不代表每个工程师都继承该目录。

[Compare two copies and check the template](engineering/maintenance.md) · [维护与对照实验](engineering/maintenance.md)

## Updating a studio · 更新已有工作室

A template copy has independent Git history. Compare [releases](../CHANGELOG.md), selectively migrate reviewed changes on a branch, and preserve `product/`, custom roles, local settings, licenses and credentials. For upgrades from v0.1.0 migrate the roles, skill bindings, charter and tool configuration together. Re-enable only reviewed services. Repeat the [first check](getting-started.md#first-session) and [background checks](getting-started.md#full-team-check).

模板不会自动更新已有工作室。首版迁移要同时核对岗位、技能绑定、章程、服务开关及授权，不要用新副本覆盖原产品和个人配置。所有岗位都可能获得写入和联网能力；无法接受该变化时，先隔离环境或保留原来的限制。
