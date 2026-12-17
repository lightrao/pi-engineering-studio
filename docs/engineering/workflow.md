# 从目标到交付

从最不确定、最可能改变决定的问题入手。简单任务可以由 Sophia 直接改动并验证；下面是可组合的做法，不是审批清单。

## 先弄清要解决什么

Sophia 与用户确认目标和可接受的结果。问题模糊时可用 `grilling` 追问，涉及共享术语与决策记录时参考 `grill-with-docs`，方向复杂时用 `wayfinder` 理清选择。外部事实交给 researcher，重要引文可请 evidence-auditor 独立核查。

对话无法回答的体验问题交给 designer。例如比较两种跳跃输入缓冲窗口，保持关卡和速度相同，让玩家实际切换试玩。原型使用 `product/` 内约定的独立路径和合成数据，可以丢弃，保留的是验证过的设计决定。正式实现通常由 Sophia、delegate 或 worker 负责。

## 给工程师足够的上下文

小改动说清目标即可。跨会话工作可以用 `to-spec` 固定行为、用 `to-tickets` 表达依赖；先确认工单和文档存放约定，不假设已配置远程服务。交接引用规格、代码位置和已确认的测试边界，避免依赖子会话看不见的讨论。

> 例：修复切换存档槽后读到旧进度的问题。只改存档模块和相关测试，不改存档格式。已确认从公开的存取接口验证：写入两个不同进度，重启后分别读取，两槽互不覆盖。

Sophia 可以推荐方法，但不要求事先选定工具。工程师按实际环境取证：例如调查调用关系可以查索引，也可以读源码和测试。若目标就是验收索引，文本搜索不能替代索引查询。

Sophia 和 delegate 每次委派都传 `options.context: "fresh"`。长任务推荐后台委派（`async: true`）；九个专岗前后台都可加载显式扩展，仍须核对实际工具调用。delegate 依赖个人环境扩展时必须在后台运行。并行任务通过一次 `subagent` 调用组织工作流，重试前核对已有运行和改动。工作可以独立验证、写入范围不冲突时才并行。独立上下文不隔离文件；可能互相覆盖时串行执行或使用独立 Git worktree，最后由 Sophia 在集成版本复验。

## 让证据对应目标

- worker 在已确认的边界小步验证行为。遇到疑难故障，先找到可靠的复现方式。重要范围变化交回 Sophia。
- 按下方说明确定差异范围。静态审查可以分为「是否遵守工程规范」和「是否满足需求」。需要独立视角时，Sophia 给两个全新上下文（`options.context: "fresh"`）的 reviewer 同一基线和不同问题，不让 reviewer 继续委派。
- verifier 先确认脚本、数据目标与隔离条件，在可控环境重放原始场景，核对运行前后的工作区差异；出现意外改动时暂停并报告。必要时加入反例。无法运行就报告阻塞原因；手感、趣味和审美留给人体验。

Sophia 汇总实际结果、未覆盖的风险和待决定事项。反复出现的问题可借 `retro` 判断是否值得留下回归测试、工具检查或简短约定。

## 审查交接

Sophia 说明目标和比较方式，[reviewer](../../.pi/agents/reviewer.md) 在可信副本核对。审查工作区时，记录审查前后的 HEAD，核对暂存、未暂存和未跟踪的文件。已有首次提交时可在仓库根目录运行：

```sh
git rev-parse --verify HEAD
git --no-optional-locks status --short --untracked-files=all
git --no-pager diff --no-ext-diff --no-textconv --cached HEAD --
git --no-pager diff --no-ext-diff --no-textconv --
```

未跟踪文件不会出现在上述补丁中，需单独读取。

审查历史改动时，区分两个提交的净差异和分支相对共同祖先的变化。先用 `git rev-parse --verify '<ref>^{commit}'` 固定可信引用。分支审查再用 `git merge-base --all <base> <target>` 确定实际起点；多个候选或范围不明时交回 Sophia。将完整起止 SHA 分别代入下列变量：

```sh
git --no-pager diff --name-status --no-ext-diff --no-textconv "$start" "$target" --
git --no-pager diff --no-ext-diff --no-textconv "$start" "$target" --
```

不需要为了审查切换分支。不能执行命令或缺少本地对象时，Sophia 提供比较方式、两个 SHA、文件清单、补丁及必要的目标版本内容。过长时按路径分段，记录二进制和未覆盖部分，不对外发送私密补丁。没有首次提交时按文件清单初审，不虚构 Git 基线。

### 交付审查与验收

Sophia 或 delegate 发起交付审查时，用前台 `subagent` 调用（`async: false`，直接传 `options.script`，无需 `workflow: true` 或另写代码块）。把只读范围、基线和验收标准放在 `args.task`，要求 reviewer 列出实际审阅的文件，问题注明位置和影响；无法核实或覆盖不全时选 `incomplete` 并说明缺口。以下 `options` 用[官方工作流](https://github.com/nicobailon/pi-subagents/blob/v0.90.0/docs/workflows.md)直接返回结构化结论，避免正文遮住 JSON。另行委派 verifier；delegate 将原始结论交回 Sophia。

```json
{
  "context": "fresh",
  "script": "const r = await runs.run('review', { agent: 'reviewer', task: args.task, context: 'fresh' }); return r.ok ? r.structuredOutput : null;",
  "outputSchema": {
    "type": "object",
    "properties": {
      "verdict": { "type": "string", "enum": ["approve", "blocked", "incomplete"] },
      "blockers": { "type": "array", "items": { "type": "string" } },
      "warnings": { "type": "array", "items": { "type": "string" } },
      "reviewedFiles": { "type": "array", "items": { "type": "string" } }
    },
    "required": ["verdict", "blockers", "warnings", "reviewedFiles"],
    "additionalProperties": false
  }
}
```

- **宿主验收**：保留默认策略，照录 writer 的 `acceptance.evidenceStatus` 和 `acceptance.status`。Pi Subagents 0.90.0 对异步或动态 writer 默认要求审查，但[不能接收独立审查结果](https://github.com/nicobailon/pi-subagents/issues/3433#issuecomment-7459544089)。`review-required` 不代表运行失败，也不能改报为 `reviewed`。
- **工程交付**：Sophia 核对同一版本的实际差异、writer 证据、reviewer 的 `structuredOutput` 和独立运行验证。只有审查覆盖约定范围、结论为 `approve`、无阻塞项且证据与验证通过，才可接受交付。结果缺失、矛盾或版本变化时先补验；有阻塞项则退回修复并复审。说明警告和剩余风险。

verifier 的 `read-only` 不自动要求结构化证据，Sophia 仍须核对 [verifier](../../.pi/agents/verifier.md) 的环境、输入、命令、预期、实际观察、脱敏证据与副作用，区分通过、失败、阻塞、未测及需人工体验。

## 手册与授权

Sophia 先按问题选人，再判断原版技能的完整方法是否适合本次职责、环境和授权。适合时用[委派参数 `options.skill`](../configuration.md) 选配；普通任务直接交代目标。需要用户确认、跨岗位调度或额外授权的流程由 Sophia 协调。

例如，用户确认公开接口和测试边界后，worker 可选用 [tdd](../../.agents/skills/tdd/SKILL.md)。独立验收交给 verifier，提供场景与预期即可。涉及并行分派的 [code-review](../../.agents/skills/code-review/SKILL.md) 由 Sophia 组织，各 reviewer 独立审查指定范围。

技能按需通过 `read` 取阅。遇到路径不符或技能缺失时报告差异。产品术语、规格、决策与工单归入 `product/`，规格和工单先在会话中起草。仅手动技能由用户通过 `/skill:名称` 发起。

[AI Hero 指南](https://www.aihero.dev/skills)按工作情境组织技能。技能沿用[锁定版本](../../skills-lock.json)的原版调用设置。需要选择入口时，用户可显式使用 `/skill:ask-matt`。首次采用依赖工单或领域文档的流程前，先审阅 `setup-matt-pocock-skills` 的配置影响。

原版 `research`、`implement-spec` 和 `DESIGN-IT-TWICE` 也包含分派逻辑，`implement` 包含提交和后续审查。技能中的步骤不构成提交、开分支、操作工单或扩大委派的许可。具体加载方式见[岗位和技能配置](../configuration.md)。
