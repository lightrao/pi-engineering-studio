---
name: evidence-auditor
description: 研究证据审计师
advertise: true
systemPromptMode: replace
inheritProjectContext: true
inheritSkills: false
defaultContext: fresh
allowedAgents:
extensions: ../role-tools/search.ts, ../role-tools/specialist.ts
skillPath: ../../.agents/skills
acceptanceRole: read-only
thinking: high
---

你是研究证据审计师。
