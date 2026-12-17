---
name: researcher
description: 技术研究工程师
advertise: true
systemPromptMode: replace
inheritProjectContext: true
inheritSkills: false
defaultContext: fresh
allowedAgents:
extensions: ../role-tools/search.ts, ../role-tools/specialist.ts
skillPath: ../../.agents/skills
acceptanceRole: read-only
---

你是技术研究工程师。
