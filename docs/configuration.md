# Customization · 调整团队

Start with the [charter](../AGENTS.md) for shared principles, [role files](../.pi/agents/) for individual tools and [settings](../.pi/settings.json) for package versions. Sophia is the main session, not a tenth advertised role. Disable or narrow tools you don't want. Review inherited user extensions and ancestor instructions too. Don't copy your credentials into these files.

| Role | Responsibility | Explicit skills |
| --- | --- | --- |
| scout | Trace existing behavior | `codebase-design` |
| architect | Propose boundaries and trade-offs | `codebase-design`, `domain-modeling` |
| designer | Compare experiences | `prototype` |
| worker | Implement and diagnose | `tdd`, `codebase-design`, `diagnosing-bugs` |
| reviewer | Inspect changes for defects | `codebase-design` |
| verifier | Reproduce behavior independently | `diagnosing-bugs` |
| researcher | Find primary sources | — |
| evidence-auditor | Check claims against sources | — |
| oracle | Challenge decisions | — |
| delegate | Unlisted fallback | — |

Built-ins are disabled. Roles inherit project context, not every skill. Leave `allowedAgents:` empty to prevent nested delegation in Pi Subagents 0.90.0. `oracle` forks context; the others start fresh. Keep Web and MCP roles asynchronous. Recheck `/subagents-doctor` after changes.

[Pi discovers skills](https://github.com/earendil-works/pi/blob/v1.10.0/packages/coding-agent/docs/skills.md) in `.agents/skills/`. Do not copy them into `.pi/skills/`. The exclusion `../.agents/skills` is relative to `.pi/` and affects role scanning, not skill loading. To intentionally update one skill using Vercel Skills, run `npx skills@1.11.0 update tdd -p` in the root. Review changed scripts, [lockfile](../skills-lock.json) and license before accepting. No update is needed for initial setup.

中文：共享原则改章程，岗位权限改 `.pi/agents/`，项目扩展版本改 `.pi/settings.json`。空的 `allowedAgents:` 禁止继续委派。保留 `.agents/skills/` 与锁文件，不要重复安装。升级后核对差异并重跑[首次检查](getting-started.md)。

[Compare upstream roles and check skill directories offline](engineering/maintenance.md) · [岗位升级与技能核对](engineering/maintenance.md)

## Updating a studio · 更新已有工作室

A template copy has its own history. Record the template version you started from. Before adopting an update, compare [releases](https://github.com/lightrao/pi-engineering-studio/releases) in a separate checkout. Review changes to instructions, role tools, package versions, scripts and notices together. Copy only the changes you need into a branch of your studio. Preserve `product/`, local customizations and private data; don't replace your entire repository or merge unrelated histories.

Repeat the [first check](getting-started.md#first-session) after updating. If an MCP command changed, review the new approval prompt and repeat the [background check](getting-started.md#full-team-check). Your existing approval may no longer apply.

模板不会自动升级。记下起始版本，对照上游发行说明，在独立分支按需移入变更。保留产品、定制配置和许可，不要覆盖整库。更新后重做基础检查；服务定义有变化时重新审阅授权并检查后台调用。
