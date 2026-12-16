# Studio maintenance · 工作室维护与对照实验

For maintainers, not first-time setup. Start with [two local copies](../getting-started.md#local-copy) of one reviewed commit. Compare one change at a time. Keep private transcripts and product files out of the template. The checks below target Pi 1.10.0 and Pi Subagents 0.90.0; revisit them when upgrading.

首次使用只需完成[基础验收](../getting-started.md#first-session)。以下步骤用于调整岗位、升级技能、排查后台任务或准备发行。不要在母版里做产品实验。

## Compare two copies · 对照实验

1. 在母版记下 `git rev-parse HEAD`，从这个提交导出两个不同名的同级副本。导出不含未提交改动；新仓库的提交号不能替代母版版本。记录平台、模型、扩展版本、个人设置差异及授权状态，不记录凭据。
2. 在两边用同一输入运行只读 verifier。各自的根目录与 `product/` 应指向同一个 Git 根，两份副本的根应不同。独立 Git 历史不隔离个人扩展、账号或文件访问权限。
3. 例如要比较 designer 的岗位提示，只改 B 的提示，重启后让两边各自在 `product/demo.html` 写入本工作室目录名。再分别让 verifier 读取文件并核对根目录。检查另一份文件没有被改写。把设计和验收拆成两次请求，可区分调度失败和产物错误。
4. 每次记录「基线提交、唯一改动、输入、预期、实际产物、子任务结束状态、未覆盖项」。只移入经复核的通用改动；产品、会话、记忆、缓存和个人配置留在副本。需要保留的结果另行备份。

## Role upgrades · 岗位升级

Project definitions are complete copies, not patches. Compare upstream and local files before merging. Restore missing tracked files from the intended commit, not by ejecting built-ins or reinstalling skills.

- 只改 [`.pi/agents/`](../../.pi/agents/) 下的 `<name>.md`，文件名与 `name` 一致。同步[岗位表](../configuration.md)。`disableBuiltins` 不会屏蔽用户和其他包的岗位。默认 `both` 下项目同名定义优先，但删除项目文件不会重新启用已禁用的内置岗位。不要用按名称禁用代替禁用内置来源。
- 升级不会自动合并岗位。先确认实际安装版本，再比较上游与项目文件。以下命令只读；`diff` 返回 1 表示内容不同，不等于加载失败。`git diff HEAD` 需要已有提交，不含未跟踪文件。

```sh
node -p "require('./.pi/npm/node_modules/pi-subagents/package.json').version"
git status --short -- .pi/agents .agents/skills skills-lock.json
git diff HEAD -- .pi/agents
diff -u .pi/npm/node_modules/pi-subagents/agents/scout.md .pi/agents/scout.md
```

- 仅在**引入尚不存在的上游岗位**时考虑 [eject](https://github.com/nicobailon/pi-subagents/blob/v0.90.0/docs/tool-reference.md)。这是 `subagent` 工具参数，例如 `{"action":"eject","agent":"<name>","options":{"agentScope":"project"}}`，不是终端命令。0.90.0 省略作用域会写入用户目录；同名项目岗位会阻止导入。常规克隆无需执行。不要编辑 `node_modules`。
- 在可信会话重启后运行 `/subagents-doctor`，请 Pi 调用 `{"action":"list","options":{"agentScope":"project"}}`，再用 `both` 对照来源。原版应有 10 个项目岗位，其中 9 个展示，`delegate` 仅点名使用。多出的先查用户目录、包和覆盖规则；缺失的查信任状态、文件头和排除路径。
- 保留空的 `allowedAgents:`。`oracle` 默认分叉，可能看到已有判断，盲审应选择 `fresh`。新上下文中 `skillPath` 只定位目录，`skills` 才选择手册；核对实际提示与警告，不能从目录存在推断已加载。参见[岗位格式](https://github.com/nicobailon/pi-subagents/blob/v0.90.0/docs/agents.md)。

## Offline check · 离线核对技能

Run at the studio root with Node.js (Bash or Zsh). This checks paths and names, not content hashes, runtime discovery or execution. The original template has 39 project skills; [extension skills](../troubleshooting.md) are separate.

```sh
node <<'JS'
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve('.agents/skills');
const { subagents } = require('./.pi/settings.json');
const excluded = subagents.agentExcludeDirs.map(p => path.resolve('.pi', p));
assert(excluded.includes(root), 'Check agentExcludeDirs relative to .pi/');
const names = Object.keys(require('./skills-lock.json').skills).sort();
const dirs = fs.readdirSync(root, { withFileTypes: true })
  .filter(entry => entry.isDirectory()).map(entry => entry.name).sort();
assert(names.length > 0, 'Empty skills lockfile');
assert.deepEqual(dirs, names, 'Skill directories differ from lockfile');
for (const name of names) {
  const file = path.join(root, name, 'SKILL.md');
  assert(fs.statSync(file).isFile(), file);
}
console.log(`${names.length} project skill directories checked`);
JS
```

排除路径从 `.pi/` 解析，只限制岗位扫描。锁文件与技能目录要从同一提交恢复，不能用上游最新版替代。更新时检查附带脚本、来源、许可和锁文件。重启后输入 `/skill:tdd` 查看补全，不必发送；若个人目录也有同名技能，另查加载路径与冲突提示。

## Child diagnostics · 后台任务排障

Follow the [background checks](../getting-started.md#full-team-check) one at a time. Separate tool discovery, execution, file changes and independent review. A transcript or file alone is not acceptance.

| 观察 | 下一步与通过条件 |
| --- | --- |
| 主会话成功，后台没有工具 | 核对副本路径、用户扩展、服务授权与子会话记录。一次性 `--mcp-project-servers allow` 不保存批准。按[工具说明](../../TOOLING_REFERENCE.md)交互审阅并重启，保留 `async: true`，先用只读 scout，不扩大权限。 |
| Serena 已连接 | 让 scout 核对激活目录，再在已知文件中命中预期文本。直接启动服务器不证明子会话可用；文本命中不证明符号分析可用。 |
| CodeGraph 有响应但没找到源码 | 区分路径错误、无索引和检索未命中。确认有可索引源码且获准后才[建索引](../../TOOLING_REFERENCE.md#codegraph)。`--local-only` 控制 Git 忽略规则，不是访问沙箱。让 scout 用 `codegraph_explore`，`projectPath` 为本副本根目录绝对路径，`query` 为已知符号，`maxFiles` 为 `1`，核对返回的文件和源码。 |
| 写出文件却报 `Auto-drain failed` 或没有验收结果 | 分开检查子任务结束状态、实际差异和独立审查。异步 writer（designer、worker）按验收要求另请 reviewer 审查，Sophia 核对证据。不要把所有失败归因于授权，也不要重复启动写入。`read-only` 是验收分类，不是 Bash 沙箱。 |

## Evidence and release · 历史证据与发行复查

Earlier prototype observations, **not release tests**: two copies held distinct files at the same relative path. Direct Serena 2.1.0 sessions identified distinct roots. A parent session found known text, but CodeGraph reported a missing index. An offline role check resolved 9 skill bindings across 6 roles; it did not launch children.

早期原型还出现过后台写入有回执、MCP 工具缺失及独立审查未完成同时发生的情况，未确定单一原因。以上仅用于设计回归检查。公开版实测范围以[发行记录](../../CHANGELOG.md)为准。新账号登录、后台授权、源码检索、完整[软件](../examples/software-development.md)与[游戏](../examples/game-development.md)流程及不同平台分别记录，未测项不要沿用旧结论。

发行前检查 `git status --short`、`git diff --cached`、提交身份、双语入口、版本、许可证、锁文件与安全说明。在干净副本复查安装、岗位发现和真实委派。提交文档不等于发布；推送、打标签和发布需另获授权。发布后对照默认分支、标签、Release 与匿名克隆，保留旧标签。模板不会复制远端安全设置，新仓库需单独检查。若仅发布产品，单独审查交付文件、依赖与许可，不要公开整个工作室。
