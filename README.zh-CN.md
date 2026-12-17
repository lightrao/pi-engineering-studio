# Pi Engineering Studio

[English](README.md) · [安装指南](docs/getting-started.md) · [环境复现](docs/environment.md) · [安全说明](SECURITY.md) · [排障](docs/troubleshooting.md)

用 [Pi](https://github.com/earendil-works/pi) 开发软件或游戏的 GitHub 模板。**一家工作室、一个仓库、一个产品。** 你决定产品方向，主会话 Sophia 可以亲自开发，也可以安排工程师分工。

例如，比较两种跳跃手感时，让 designer 制作原型，让 verifier 验证按键和状态变化，最后由玩家判断哪种更好玩。不需要每次都调动整支团队。

[创建自己的工作室](https://github.com/lightrao/pi-engineering-studio/generate) · [正式版 v0.3.2](https://github.com/lightrao/pi-engineering-studio/releases/tag/v0.3.2) · [版本与实测范围](CHANGELOG.md) · [哪些配置随仓库分发](docs/configuration.md#configuration-boundaries--配置边界)

## 一条命令创建并启动

在存放各工作室的父目录中运行，**二选一**。无需先克隆母版。使用 Bash 或 Zsh、Git、Node.js 22.19+、npm 和 Pi，先看下方安装步骤和[安全说明](SECURITY.md)。将所有 `MyFirstApp` 换成未占用的仓库名。想先检查文件，可去掉末尾的 `&& pi`。

**本地实验，无需 GitHub 账号**（需要 curl 和 tar）。下载公开版 `main`，初始化独立仓库，不创建云端备份。

```bash
mkdir MyFirstApp && cd MyFirstApp && (set -o pipefail; curl -fsSL https://github.com/lightrao/pi-engineering-studio/archive/refs/heads/main.tar.gz | tar -xz --strip-components=1) && git init -b main && pi
```

**在自己的 GitHub 账号下创建私有仓库并克隆**。需要 GitHub CLI；先用 `gh auth status` 确认账号，未登录时运行 `gh auth login`。

```bash
gh repo create MyFirstApp --template lightrao/pi-engineering-studio --private --clone && cd MyFirstApp && pi
```

已有工作室？下次在父目录运行 `cd MyFirstApp && pi`。GitHub 登录不代替模型授权。参见[创建方式](docs/getting-started.md#create-a-repository)和[换机恢复](docs/getting-started.md#restore-an-existing-studio)。

## 第一次使用

1. 已创建工作室则跳过此步。也可以在 GitHub 选择 **Use this template → Create a new repository**。将新仓库克隆到本地并进入根目录。打算开发私有产品时，先选私有仓库。也可以[从本地母版导出](docs/getting-started.md#local-copy)。
2. 准备 Git、Node.js 22.19+ 和 npm。阅读[安全说明](SECURITY.md)，检查[项目设置](.pi/settings.json)、[岗位职责](.pi/agents/)与 [MCP 启动命令](.pi/mcp-adapter.json)。没有 Pi 时可安装参考版本：

   ```sh
   npm install -g --ignore-scripts @earendil-works/pi-coding-agent@1.10.0
   ```

3. 在仓库根目录运行 `pi`，确认可信后再授权。首次启动不要使用 `--offline`，Pi 需要安装项目扩展。用 `/login` 登录模型服务，`/model` 选择支持工具调用的模型。模板不提供账户或额度，多次委派可能增加费用。 Sophia 使用主会话模型。十个子代理默认使用 `openrouter/deepseek/deepseek-v4.1-flash-1214`。委派前请配置 OpenRouter 凭据并确认数据传输与费用，或将 `.pi/agents/*.md` 各岗位设为 `model: inherit` 请求继承父模型。安装后用 `pi --offline --list-models deepseek-v4.1-flash-1214` 检查离线目录，不验证凭据有效性或余额。
4. 先发出一条只读请求，不需要 MCP 或联网搜索：

   > Sophia，请前台委派 verifier 读取 product/README.md，分别在根目录和 product/ 中查询 Git 根路径。禁止写入，等待完成后报告两个路径。委派失败请说明原因，不要代做。

   确认 verifier 实际完成且两个路径一致。仅有启动消息不算通过。

## 开始开发

- [软件示例：计分器](docs/examples/software-development.md) · [游戏示例：比较跳跃手感](docs/examples/game-development.md)
- 从根目录启动 Pi。源码、资产、文档和测试放在 [product/](product/README.md)，产品命令在其中运行，不另建仓库。每份副本独立维护，不自动同步母版。
- 按专长委派，工程师自主选择工具。9 个展示岗位和主管替身 `delegate` 通过[岗位提示词](.pi/agents/)标明身份。Sophia 按任务用 `options.skill` 选配技能，岗位零固定绑定。保留 [Matt 的 39 个技能](.agents/skills/)的原版调用设置：15 个可自动发现、24 个仅手动调用。另有一个可自动发现的 `pi-subagents` 指南。Serena 和 CodeGraph 已配置为开启；有源码后按[工具说明](TOOLING_REFERENCE.md#mcp-setup)完成授权和验证。
- 全员保留 `edit`、`write` 和工具发现。只有 Sophia 与后台 `delegate` 继承个人 Notion 适配器，两者均可调度九个专岗。只读要求是工作约定，不是沙箱。需要强制隔离时先准备[受限环境](SECURITY.md)。
- [协作章程](AGENTS.md) · [岗位分工](docs/engineering/team.md) · [工作方法](docs/engineering/workflow.md) · [定制](docs/configuration.md) · [工具配置](TOOLING_REFERENCE.md) · [升级检查](docs/engineering/maintenance.md)

## 许可和致谢

原创部分采用 [MIT](LICENSE)。七份岗位定义基于 [Pi Subagents 0.90.0](https://github.com/nicobailon/pi-subagents/tree/v0.90.0) 修改，保留 [Nico Bailon 的 MIT 声明](LICENSES/pi-subagents.txt)。随仓库分发的 [39 个 Matt Pocock Skills](https://github.com/mattpocock/skills/tree/665a2d04a818b88e57e5f535f958794134857c25) 由 [Vercel Skills](https://github.com/vercel-labs/skills) 管理，见[锁文件](skills-lock.json)和 [Matt Pocock 的 MIT 声明](LICENSES/mattpocock-skills.txt)。再分发时保留适用声明。外部工具与模型服务另有各自的使用条款。
