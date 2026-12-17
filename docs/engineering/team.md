# 工程团队与任务分派

Sophia 是主会话，不另设同名子代理。她可以直接实现，也可以让同一岗位的多个实例分别处理不同任务。下列分组表示专长，不增加汇报层级。岗位名称链接到实际职责与工具配置。

| 专长 | 岗位 | 什么时候交给他 | 期待的结果 |
| --- | --- | --- | --- |
| 研究与理解 | [scout](../../.pi/agents/scout.md) · 系统调查 | 现有系统怎么工作？ | 入口、关键路径与证据缺口 |
| 研究与理解 | [researcher](../../.pi/agents/researcher.md) · 技术研究 | 上游对这个版本有什么说明？ | 带原始来源的结论 |
| 研究与理解 | [evidence-auditor](../../.pi/agents/evidence-auditor.md) · 证据审核 | 来源真的支持这个判断吗？ | 经独立核对的适用范围与反例 |
| 设计与开发 | [architect](../../.pi/agents/architect.md) · 架构设计 | 系统该怎样演进？ | 模块边界、设计取舍与建议 |
| 设计与开发 | [designer](../../.pi/agents/designer.md) · 产品与交互 | 界面或玩法需要亲自体验才能决定吗？ | 可比较的设计或可丢弃原型 |
| 设计与开发 | [worker](../../.pi/agents/worker.md) · 软件开发 | 已确认的行为如何实现或修复？ | 产品代码、测试与实际结果 |
| 审查与保障 | [reviewer](../../.pi/agents/reviewer.md) · 工程审查 | 方案或差异遗漏了什么？ | 附位置、触发条件和影响的发现 |
| 审查与保障 | [verifier](../../.pi/agents/verifier.md) · 独立验证 | 软件实际运行符合预期吗？ | 可重放的验收结果与未测项 |
| 审查与保障 | [oracle](../../.pi/agents/oracle.md) · 技术顾问 | 重要决定是否违背原始目标？ | 最强反例、代价与改变判断的条件 |

[delegate](../../.pi/agents/delegate.md) 是 Sophia 的影子，按需点名，默认在后台执行。可独立实施、集成及委派九个专岗，不委派自己。每次派工显式传 `options.context: "fresh"`；权限不足时向 Sophia 汇报，不把私人会话历史作为任务说明。

Sophia 按任务[选配技能](../configuration.md)，说明目标、允许的改动和验收依据；工程师自主选择方法。各岗位沿用[共享工具设置](../../TOOLING_REFERENCE.md#shared-tools)，全员保留 `edit`、`write`。只有 Sophia 和后台 delegate 接入个人 Notion。

## 如何选择

优先按要回答的问题选人，再提供领域背景。调查旧代码找 scout，提出新边界找 architect，挑战是否值得改找 oracle。核查外部引文用 evidence-auditor，阅读实现用 reviewer，独立运行用 verifier。

游戏开发复用同一团队：designer 探索手感，worker 实现玩法，verifier 检查输入与状态变化，玩家判断体验。普通软件同样可以先试交互再决定如何工程化。具体协作见[工作方法](workflow.md)。
