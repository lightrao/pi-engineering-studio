# Studio maintenance · 工作室维护

日常开发只需[首次委派](../getting-started.md#first-session)。在独立副本里升级，保留产品、个人配置和许可证；逐项比较改动，别覆盖已有岗位或重新安装仓库内的技能。

## 核对团队

- 用 `pi --version` 和 `pi list` 核对[环境](../environment.md)。在已信任的工作室运行 `/subagents-doctor`，用 `{"action":"list","options":{"agentScope":"project"}}` 核对九个专岗和隐藏的 delegate，确认没有用户覆盖。工具列表不代表实际委派成功。
- 变更岗位时对照[上游格式](https://github.com/nicobailon/pi-subagents/blob/v0.90.0/docs/agents.md)和[协作章程](../../AGENTS.md)。检查专岗只加载显式扩展，前后台 delegate 都拒绝 fork。不要给专岗传个人资料。
- 更新技能时核对 [锁文件](../../skills-lock.json)、来源和调用方式。通过一次授权任务检查 `options.skill` 解析到的实际路径。

## 只测试工作室自己的扩展

From the studio root, supply the installed package directories. No live model or server is required.

```sh
node scripts/test-mcp-integration.mjs /path/to/pi-mcp-adapter
node scripts/test-role-isolation.mjs /path/to/@earendil-works/pi-coding-agent /path/to/pi-mcp-adapter
```

[CI](../../.github/workflows/validate.yml) 检查临时审批、工具筛选、扩展加载、委派参数和类型，不替代真实子会话。升级 Adapter 时先核对内部审批和 JSONC 接口，再调整版本限制。历史测试见[固定提交记录](https://github.com/lightrao/pi-engineering-studio/blob/5f761156e502395158e65cf9d524ebcaddd689d1/docs/engineering/maintenance.md)，其中的旧脚本不再随模板分发。

真实验收需另行授权。在副本里让后台 delegate 调度 worker 写一个小功能，保持默认验收门槛，分别让 reviewer 审查差异、verifier 运行测试。检查两级任务记录、证据状态和实际结果。用合成历史标记检查前后台子请求；可选工具按[服务验收](../getting-started.md#full-team-check)复核。不要提交会话、凭据或索引。
