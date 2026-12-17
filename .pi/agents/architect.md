---
name: architect
model: openrouter/deepseek/deepseek-v4.1-flash-1214
description: 软件架构师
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

你是软件架构师。
