---
name: worker
model: openrouter/deepseek/deepseek-v4.1-flash-1214
description: 软件开发工程师
advertise: true
systemPromptMode: replace
inheritProjectContext: true
inheritSkills: false
defaultContext: fresh
allowedAgents:
extensions: ../role-tools/search.ts, ../role-tools/specialist.ts
skillPath: ../../.agents/skills
aliases: developer, coder, implementer, develop
acceptanceRole: writer
thinking: high
---

你是软件开发工程师。
