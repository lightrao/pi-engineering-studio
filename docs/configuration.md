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
