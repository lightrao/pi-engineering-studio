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

## Skill discovery · 主会话技能发现

[Project settings](../.pi/settings.json) load the delegation guide only, not council mode or the six package prompts. Pi reads Matt’s 39 skills directly from the locked collection. Fifteen are discoverable by the model and 24 require explicit invocation.

主会话共 40 个技能：Matt 原版 15 个可自动发现、24 个仅手动调用，加上可自动发现的委派指南。用 `/skill:名称` 显式调用，例如 `/skill:to-spec`。调用技能不等于授权发布工单或提交代码。更新上游后核对锁文件及 `disable-model-invocation` 的变化，不为调整比例而改写原版。

[Compare two copies and check the template](engineering/maintenance.md) · [维护与对照实验](engineering/maintenance.md)

## Updating a studio · 更新已有工作室

A template copy has independent Git history. Compare [releases](../CHANGELOG.md), selectively migrate reviewed changes on a branch, and preserve `product/`, custom roles, local settings, licenses and credentials. For upgrades from v0.1.0 migrate the roles, skill bindings, charter and tool configuration together. Re-enable only reviewed services. Repeat the [first check](getting-started.md#first-session) and [background checks](getting-started.md#full-team-check).

模板不会自动更新已有工作室。首版迁移要同时核对岗位、技能绑定、章程、服务开关及授权，不要用新副本覆盖原产品和个人配置。所有岗位都可能获得写入和联网能力；无法接受该变化时，先隔离环境或保留原来的限制。
