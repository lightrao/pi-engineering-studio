# Studio environment · 工作室环境

Start Pi at the repository root. Review [security](../SECURITY.md) before trusting the project. First use needs npm access. [Restore an existing studio](getting-started.md#restore-an-existing-studio) by cloning its own repository.

| 范围 / Scope | 参考环境 / Reference | 核对方式 / Check |
| --- | --- | --- |
| 本机 | Git、Node.js ≥ 22.19、npm、Pi 1.10.0 | `git --version`、`node --version`、`npm --version`、`pi --version`。参考机 macOS arm64、Node 26.15.0。 |
| 项目 | [Pi Subagents 0.90.0](../.pi/settings.json) | 信任后由 Pi 安装，`pi list` 查看 Project packages。岗位和 [39 个技能](../.agents/skills/)已随仓库分发。 |
| 模型 | Sophia 使用主会话模型；岗位默认 OpenRouter | 用 `/login`、`/model` 和 [Pi 模型列表](troubleshooting.md) 核对。目录不代表可用额度；见[团队模型](configuration.md#team-model--团队模型)。 |
| 可选 | Web Access 0.49.0、MCP Adapter 7.0.1、Serena 2.1.0、CodeGraph 1.6.5 | 按需[安装和审批](../TOOLING_REFERENCE.md)。专岗从 Pi 用户目录的 npm/node_modules 加载 Web 和 Adapter；服务需另配语言服务器或索引。 |

用 `/subagents-doctor` 诊断，再做[实际委派](getting-started.md#first-session)。换机不复制账号、审批或缓存。旧版环境记录见 [v0.3.2](https://github.com/lightrao/pi-engineering-studio/blob/v0.3.2/docs/environment.md)。
