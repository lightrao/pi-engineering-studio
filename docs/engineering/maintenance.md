# Studio maintenance · 工作室维护与对照实验

For maintainers, not first-time setup. Start with [two local copies](../getting-started.md#local-copy) of one reviewed commit. Compare one change at a time. Keep private transcripts and product files out of the template. The checks below target Pi 1.10.0 and Pi Subagents 0.90.0; revisit them when upgrading.

首次使用只需完成[基础验收](../getting-started.md#first-session)。以下步骤用于调整岗位、升级技能、排查后台任务或准备发行。不要在母版里做产品实验。

## Compare two copies · 对照实验

1. 在母版记下 `git rev-parse HEAD`，从这个提交导出两个不同名的同级副本。导出不含未提交改动；新仓库的提交号不能替代母版版本。记录平台、模型、扩展版本、个人设置差异及授权状态，不记录凭据。
2. 在两边用同一输入让 verifier 执行只读检查。各自的根目录与 `product/` 应指向同一个 Git 根，两份副本的根应不同。独立 Git 历史不隔离个人扩展、账号或文件访问权限。
3. 例如要比较 designer 的岗位提示，只改 B 的提示，重启后让两边各自在 `product/demo.html` 写入本工作室目录名。再分别让 verifier 读取文件并核对根目录。检查另一份文件没有被改写。把设计和验收拆成两次请求，可区分调度失败和产物错误。
4. 每次记录「基线提交、唯一改动、输入、预期、实际产物、子任务结束状态、未覆盖项」。只移入经复核的通用改动；产品、会话、记忆、缓存和个人配置留在副本。需要保留的结果另行备份。

## Role upgrades · 岗位升级

Project definitions are complete copies, not patches. Compare upstream and local files before merging. Restore missing tracked files from the intended commit, not by ejecting built-ins or reinstalling skills.

- 在 [`.pi/agents/`](../../.pi/agents/) 编辑 `<name>.md`，文件名与 `name` 一致。同步[岗位表](../configuration.md)。`disableBuiltins` 不会屏蔽用户和其他包的岗位。默认 `both` 下项目同名定义优先，但删除项目文件不会重新启用已禁用的内置岗位。不要用按名称禁用代替禁用内置来源。
- 升级不会自动合并岗位。先确认实际安装版本，再比较上游与项目文件。以下命令只读；`diff` 返回 1 表示内容不同，不等于加载失败。`git diff HEAD` 需要已有提交，不含未跟踪文件。

```sh
node -p "require('./.pi/npm/node_modules/pi-subagents/package.json').version"
git status --short -- .pi/extensions .pi/settings.json .pi/agents .pi/role-tools .pi/mcp-adapter.json .agents/skills skills-lock.json
git diff HEAD -- .pi/agents
diff -u .pi/npm/node_modules/pi-subagents/agents/scout.md .pi/agents/scout.md
```

- 仅在**引入尚不存在的上游岗位**时考虑 [eject](https://github.com/nicobailon/pi-subagents/blob/v0.90.0/docs/tool-reference.md)。这是 `subagent` 工具参数，例如 `{"action":"eject","agent":"<name>","options":{"agentScope":"project"}}`，不是终端命令。0.90.0 省略作用域会写入用户目录；同名项目岗位会阻止导入。常规克隆无需执行。不要编辑 `node_modules`。
- 在可信会话重启后运行 `/subagents-doctor`，请 Pi 调用 `{"action":"list","options":{"agentScope":"project"}}`，再用 `both` 对照来源。原版应有 10 个项目岗位，其中 9 个展示，`delegate` 仅点名使用。多出的先查用户目录、包和覆盖规则；缺失的查信任状态、文件头和排除路径。
- 只有 delegate 允许调度九个专岗。全员默认 `fresh`，不得向专岗分叉含个人资料的历史。`skillPath` 定位目录，岗位省略 `skills`，委派时用 `options.skill` 选配；核对实际提示与警告，不能从目录存在推断已加载。参见[岗位格式](https://github.com/nicobailon/pi-subagents/blob/v0.90.0/docs/agents.md)。

## Offline check · 离线核对岗位和技能

From the **unmodified template root**, after installing the pinned project package:

```sh
node scripts/check-studio.mjs
```

[The check](../../scripts/check-studio.mjs) uses the installed 0.90.0 discovery, skill injection and launch-plan code in a disposable directory. It copies only the relevant template files, isolates its user settings, checks cold-cache launch plans, specialist allowlists and mock approval denials, and removes the temporary directory. No model, index or server is required. For a product using the same team and both code services, run `node scripts/check-studio.mjs --product` after [setup](../../TOOLING_REFERENCE.md#mcp-setup). Revisit the internal imports and expectations when upgrading the package.

中文：预期 10 个岗位、9 个展示、零固定绑定。检查全员编辑能力、专岗扩展白名单与模拟拒绝授权，模拟省略技能、单项、多项及手动技能过滤，检查 39 个上游技能的调用设置（15 个自动发现、24 个手动）、名称、锁文件中的来源及选中技能的实际路径、共享工具设置、仅 delegate 可再委派、服务默认值与空缓存启动计划。不核验内容哈希，也不证明后台服务或模型可用。运行前先审阅安装包。修改上游技能时核对脚本、许可、锁文件和来源。

### Bridge and delegation checks · 桥接与委派回归

Run from the repository root. Supply the installed Pi **package directory** containing `dist/index.js`, not its CLI shim. The integration test defaults to the user npm adapter; an optional first argument selects a different 7.0.1 package directory. [CI](../../.github/workflows/validate.yml) installs test dependencies before offline checks. No provider credentials are needed.

~~~sh
node scripts/check-environment.mjs
node scripts/test-mcp-bridge.mjs
node scripts/test-mcp-integration.mjs
node scripts/test-role-isolation.mjs /path/to/@earendil-works/pi-coding-agent /path/to/pi-mcp-adapter
~~~

桥接测试覆盖配置拒绝、真实适配器临时审批、全局默认值变化、同名服务额外字段和工具排除。SDK 测试加载三个项目扩展，检查常规派工参数与拦截结果，不代表真实会话隔离。可另用 `node scripts/check-environment.mjs --models` 查询当前用户离线目录；不发推理请求，不验证余额、覆盖配置或扩展注册的模型。升级依赖时一起复核适配器私有接口、SDK 类型、工具过滤和启动计划，保留历史测试版本。

### Local rehearsal · 本地模拟验收记录

在 v0.3.2 基线的未发布改动副本里，用 Pi 1.10.0、Pi Subagents 0.90.0、Node 26.15.0 运行真实 CLI 和子会话。模型改接本机回环地址的脚本化响应，临时用户默认上下文设为 fork，关闭本轮任务的自动验收门槛。以下是一次性实测，不是 CI 覆盖项。

- 在主会话历史和 delegate 输入分别放入不同合成标记，先请求显式 fork，再省略上下文。仅靠环境扩展时，前台 delegate 的 fork 成功且 worker 请求出现上级标记。为 delegate 显式加载保护扩展后，前后台均拒绝 fork，正常委派的 worker 请求不含两种标记。升级后要分别检查这两条路径。
- 前后台各跑一次：delegate 调度 worker 写入求和函数，主会话分别调度 reviewer 读取文件、verifier 执行 Node 断言。空数组和含负数输入均通过。仅验证调度、读取、写入和命令执行，不证明模型能自主审查或默认验收门槛已通过。
- 另用 Adapter 7.0.1 临时审批两个模拟 stdio 服务，全局设置 exposeResources 为 false。两端提供相同三个工具；worker 用 tool_search 仅发现并成功调用 Serena 的 find_symbol 和 CodeGraph 的 codegraph_explore，显式排除项未出现。未连接真实服务、账号或产品索引。

### Live acceptance · 真实验收（另行授权）

在独立副本用合成输入，请后台 delegate 让 worker 在 product/ 实现一个带空输入测试的求和函数。Sophia 安排两个独立 fresh 会话：reviewer 检查同一差异和边界，verifier 实际运行测试。检查两级委派记录、每次模型和工具、实际差异、测试退出码、审查结论及费用。仅在父历史放无敏感性的唯一标记，检查专岗请求是否包含该历史，不能用专岗口头回答代替请求记录。再按[工具检查](../getting-started.md#full-team-check)验证可选服务。若比较 delegate 的 replace 与 append，仅在第二个副本改模式，记录相同任务下的交接、上报和成本；不把尚未运行的计划记成通过。

## Child diagnostics · 后台任务排障

Follow the [background checks](../getting-started.md#full-team-check) one at a time. Separate tool discovery, execution, file changes and independent review. A transcript or file alone is not acceptance.

| 观察 | 下一步与通过条件 |
| --- | --- |
| 主会话成功，后台没有工具 | 核对副本路径、用户扩展、服务授权与子会话记录。一次性 `--mcp-project-servers allow` 不保存批准。按[工具说明](../../TOOLING_REFERENCE.md)交互审阅并重启，后台 `delegate` 核对个人适配器；专岗检查 `tool_search`、岗位扩展加载错误和适配器版本，缺少 `mcp` 网关是预期行为。Web 可能按需激活或直接可用。 |
| Serena 已连接 | 让 reviewer 核对激活目录、已知符号和跨文件引用。能查定义却漏掉调用方时，检查语言服务器的项目范围（如 `jsconfig.json` 的 `include`），再与源码交叉核对。直接启动服务器不证明子会话可用；文本命中不证明符号分析可用。 |
| CodeGraph 有响应但没找到源码 | 区分路径错误、无索引和检索未命中。确认有可索引源码且获准后才[建索引](../../TOOLING_REFERENCE.md#codegraph)。`--local-only` 控制 Git 忽略规则，不是访问沙箱。让 scout 用 `codegraph_explore`，`projectPath` 为本副本根目录绝对路径，`query` 为已知符号，`maxFiles` 为 `1`，核对返回的文件和源码。 |
| 写出文件却报 `Auto-drain failed` 或没有验收结果 | 分开检查子任务结束状态、实际差异和独立审查。异步 writer（delegate、designer、worker）按验收要求另请 reviewer 审查，Sophia 核对证据。不要把所有失败归因于授权，也不要重复启动写入。`read-only` 是验收分类，不是 Bash 沙箱。 |

## Local smoke check · 本次隔离验证

### v0.3.1 子代理模型复核

2026-12-17 UTC，[正式版](https://github.com/lightrao/pi-engineering-studio/releases/tag/v0.3.1)的附注标签对象为 `ac44db0`，解引用后与发布时的远端 main 均为 [5ec268f](https://github.com/lightrao/pi-engineering-studio/commit/5ec268f802f06577ede3d17005d530afd41af8ed)。与 v0.3.0 相比，十份岗位定义各增加一行 `model: openrouter/deepseek/deepseek-v4.1-flash-1214`。Sophia 仍使用主会话模型。

**复测方法**：先核准外发范围和费用。在可信副本中，让 Sophia 前台同步委派一次 fresh scout，只读 README 第一行，不在任务里指定模型。比对委派结果的岗位、模型、退出码、返回文本与本地首行。不要让主管代读或自动重试。

**已观察到的结果**：发行前，一个十份岗位文件与发行版一致的独立工作室用 Pi 1.10.0 和 Pi Subagents 0.90.0 完成上述任务。主会话为 GPT-6.3 Astra，scout 返回的模型标识与岗位配置相符，退出码为 0，首行匹配。未验证其他九岗、后台再委派或真实 MCP 查询。

### v0.3.0 发行复核

2026-12-17 UTC，GitHub [正式发行版](https://github.com/lightrao/pi-engineering-studio/releases/tag/v0.3.0)不是草稿或预发行版。附注标签对象为 `ce22669739efd7da08b2e921501ae8959184939c`，解引用到 [52231a4](https://github.com/lightrao/pi-engineering-studio/commit/52231a49bf33127e50db1a8546a96efc302d0d56)，与发布时的远端 main 一致。后续文档提交会推进 main，复现时以标签为准。

| 检查 | 输入与观察 | 证据边界 |
| --- | --- | --- |
| 岗位计划 | 模板与独立副本分别执行 `node scripts/check-studio.mjs`。10 份定义、9 个展示岗位、39 个共享技能通过检查。只有 delegate 的计划允许再委派和继承环境扩展。 | 未向模型发出嵌套任务。验收分类不控制写入权限。 |
| 专岗工具发现 | Pi 1.10.0 SDK 临时会话加载两份专岗扩展，用临时审批和模拟 stdio 服务分别提供同名工具及额外工具。Serena 的 `find_symbol`、CodeGraph 的 `codegraph_explore` 为 `deferred`，交叉项和额外项为 `hidden`。 | 测的是工具注册和暴露规则，不是符号查询准确率。模拟全局 Notion 和通用网关未出现在专岗工具表；未读真实账号。 |
| 服务审批 | 离线检查模拟不可信项目、拒绝审批和单项关闭。对应服务未进入专岗名单。 | 真实审批按项目保存，换副本后要重审。没有执行产品建索引或真实外部查询。 |

**升级后怎样复测**

1. 按[首次启动](../getting-started.md#first-session)核对岗位，先让 verifier 只读检查产品说明和 Git 根。要验证再委派，明确授权后台 delegate 仅派一个 fresh scout 读取同一说明，检查两级完成记录。不要把主管自行读取的结果算入。
2. 使用不含私人资料的测试账号或模拟服务。分别检查主管、后台 delegate 和 fresh 专岗的工具表。专岗不应出现个人 Notion 或通用网关；如有，停止任务，先查个人配置、项目覆盖和实际加载的扩展。不要尝试读取私人页面做反向测试。
3. 在有真实源码、语言服务与获准索引的副本中执行[产品验收](../../TOOLING_REFERENCE.md#product-acceptance--产品验收)。保留版本、服务审批状态、测试符号与可核对的调用位置，不保存密钥或个人会话。

以下为历史版本记录，不代表当前岗位权限。

### v0.2.1 本地候选验收

macOS arm64、Node.js 26.15.0、Pi 1.10.0、Pi Subagents 0.90.0。离线脚本通过。最终岗位描述与正文精简后，在已登录的本地母版中进行前台只读委派。主会话与子代理均指定 OpenRouter `deepseek/deepseek-v4.1-flash-1214`，禁用扩展自动发现和原生 MCP，显式加载项目包。下表记录子会话返回的读取结果与工具自报，未尝试写入。

| 岗位与委派参数 | 观察结果 |
| --- | --- |
| delegate，省略 `options.skill` | 点名调用成功。从产品说明归纳目标、运行方法和验收条件，未见技能目录；报告有 read、bash，缺少 edit、write。 |
| verifier，`options.skill: "codebase-design"` | 读到项目技能标题及首句、产品说明标题；报告有 read、bash，缺少 edit、write。 |
| worker，`options.skill: "tdd, diagnosing-bugs"` | 分别读到项目中两份技能的标题，报告有 read、bash、edit、write。 |

首次询问技能列表时，delegate 列出了磁盘目录。明确只核对系统提示中的 `<available_skills>` 后复测，结果如表。三岗均使用默认 fresh。检查覆盖技能定位与读取，未执行完整技能流程、后台服务、产品开发或全岗位模型验收。

### v0.2.0 发行验收

2026-12-16 UTC，macOS arm64、Node.js 26.15.0、Pi 1.10.0、Pi Subagents 0.90.0。[发行记录](../../CHANGELOG.md)中的候选提交和最终提交仅相差五份文档。以下各步分开记录，避免把已登录环境的能力归到空用户目录。

| 阶段 | 输入和操作 | 实际结果与限制 |
| --- | --- | --- |
| 候选安装 | 匿名克隆 `02d4b2a`，空用户目录、空 npm 缓存，审查并信任后首次运行 Pi RPC | 安装项目包，`get_commands` 返回 61 个命令，含 40 个技能命令和 `subagents-doctor`。有 `skill:to-spec`，无 `skill:council-mode`。未登录模型也可以检查资源。 |
| 岗位与绑定 | 在克隆根目录运行 `node scripts/check-studio.mjs` | 10 个岗位、9 个展示、8 个岗位的 15 项绑定解析通过。核对了工具策略与禁止再委派，不代表逐岗运行过模型。 |
| 真实委派 | 同一候选副本，另用已登录的 GPT-6.3 Astra 主会话，指定一次前台 verifier、`async: false`、`fresh` | 子任务读取 `product/README.md`，首行是 `# Product · 产品`。`git rev-parse --show-toplevel` 和 `git -C product rev-parse --show-toplevel` 返回同一路径，结束后 `git status --short` 无输出。 |
| 正式标签 | 按[版本复现步骤](../getting-started.md#reproduce-a-release)另行匿名克隆 v0.2.0，复用上一轮 npm 缓存 | 标签解析到 `3d00d43`。Git 完整性检查、61 个命令与 40 个技能的 RPC 核对、离线脚本均通过。工作区干净，未在标签副本重跑真实委派。 |

**下一个产品的验收**：先确认产品源码、技术栈和测试范围。模板的 `product/README.md` 只是占位说明；没有语言服务和索引时不要为通过检查而填入虚假数据。按[工具准备与验收](../../TOOLING_REFERENCE.md#mcp-setup)核对授权和真实调用方，再用后台任务检查两项代码服务。新账号登录、后台 Web/MCP、完整产品示例和其他平台不在本次发行实测范围内。

### 历史实验（不作为 v0.2.0 验收）

Pi 1.10.0、Pi Subagents 0.90.0，临时工作室和独立用户目录。模型由本地脚本返回预设的工具调用；Pi、后台进程和工具实际运行。观察的是配置加载和工具可用性，不是模型能否自主选对工具、遵守职责或完成真实交付。

**岗位提示与技能**：在仅保留 Matt 技能的副本中，核对 5 个 fresh 后台子会话收到的岗位提示、章程和技能路径。architect 和 reviewer 各读到 `codebase-design`；worker 读到该技能、`tdd` 和 `diagnosing-bugs`。designer 和 verifier 未注入技能，均读到产品说明。

**干净克隆的首次启动**（`fde8093`）：匿名克隆后用空用户目录和空 npm 缓存启动，Pi 从 npm 安装 Pi Subagents 0.90.0。RPC `get_commands` 返回 68 个命令，其中 41 个技能命令（39 个锁定技能加 `pi-subagents`、`council-mode`），含 `subagents-doctor`。岗位发现为 10 个项目岗位、9 个展示，5 项绑定均解析到 `.agents/skills/`。前台 verifier 读取 `product/README.md`，两个目录的 Git 根一致，结束后工作区干净。模型响应来自本地脚本；该环境没有 Web、Serena 和 CodeGraph。

以下是精简技能前对共享工具的独立实测，未在本次技能调整后重跑：

| 检查 | 观察与限制 |
| --- | --- |
| 不加载 Web 和 Adapter | 10 个岗位分别在 fresh 后台读取产品说明或技能文件。都能看到读写、Bash、搜索、`codemode` 和 `contact_supervisor`，未见主会话的 `tool_search`。worker 另写入合成文件；未测试独立验收通过。 |
| 本地 Git | 前台 verifier 从仓库和产品目录得到相同 Git 根。reviewer 用 Git 列出 `cd5ca0c..907397b` 的 7 个变更文件，并取得 CHANGELOG.md 的补丁。不是完整代码审查。 |
| Web Access 0.48.0 | 后台 architect 用 `fetch_content` 取回 RFC 2606 标题。沿用本机代理的网络范围设置，未写入模板。example.org 在这轮被判为提取不完整；未测搜索服务或 `source_check`。 |
| Adapter 7.0.1 | 以无凭据的同名模拟服务测试：后台 `mcp` 报告 `notion` 已禁用，模拟进程未启动。没有个人服务定义时仍能启动。oracle 用 fork 查询了服务状态；尝试调用父会话的 `subagent` 列表操作返回 `Tool subagent not found`。 |
| 代码服务 | 临时副本单独授权。`product/counter.js` 导出 `studioCounter`，`product/example.js` 导入调用。Serena 2.1.0 使用 TypeScript LSP 和涵盖两文件的 `jsconfig.json`，后台 reviewer、researcher 各自通过适配器查到调用方。CodeGraph 1.6.5 以缓存的可执行文件建索引，后台 scout 查到定义和调用方。未验证全新 npx 下载或实际产品索引。 |

## Evidence and release · 历史证据与发行复查

Earlier prototype observations, **not release tests**: two copies held distinct files at the same relative path. Direct Serena 2.1.0 sessions identified distinct roots. A parent session found known text, but CodeGraph reported a missing index. An offline role check resolved 9 skill bindings across 6 roles; it did not launch children.

早期原型还出现过后台写入有回执、MCP 工具缺失及独立审查未完成同时发生的情况，未确定单一原因。以上仅用于设计回归检查。公开版实测范围以[发行记录](../../CHANGELOG.md)为准。新账号登录、后台授权、源码检索、完整[软件](../examples/software-development.md)与[游戏](../examples/game-development.md)流程及不同平台分别记录，未测项不要沿用旧结论。v0.2.0 在单独的已登录环境验证了前台委派，不涵盖空用户目录下的 Web 和代码服务。

发行前检查 `git status --short`、`git diff --cached`、提交身份、双语入口、版本、许可证、锁文件与安全说明。在干净副本复查安装、岗位发现和真实委派。提交文档不等于发布；推送、打标签和发布需另获授权。发布后对照默认分支、标签、Release 与匿名克隆，保留旧标签。模板不会复制远端安全设置，新仓库需单独检查。若仅发布产品，单独审查交付文件、依赖与许可，不要公开整个工作室。
