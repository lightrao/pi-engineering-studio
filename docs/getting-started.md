# Getting started · 从零开始

## Create a repository

Install [Git](https://git-scm.com/downloads) and [Node.js](https://nodejs.org/en/download) 22.19 or newer with npm. Check `git --version`, `node --version` and `npm --version`. Reference environment: macOS on Apple Silicon, Node.js 26.15.0, Pi 1.10.0. Other platforms haven't been verified. Shell snippets use Bash or Zsh.

Start outside any existing repository. The [one-line commands](../README.md#create-and-start-in-one-command) both create a new directory, not a subdirectory of the template. Use a separate name for each experiment or product. Neither method requires the internal development lab.

| Goal | Source and history | GitHub access |
| --- | --- | --- |
| Disposable local experiment | Public `main` archive, new Git root, no commits or remote | No account; needs curl and tar |
| New hosted product | Template default branch, new history and your own `origin` | Sign in as the owner with `gh auth login` or use the website |
| Compare two experiments | [Export](#local-copy) the same reviewed commit twice under different names | No network needed for the export |
| Inspect the template itself | `git clone https://github.com/lightrao/pi-engineering-studio.git` keeps upstream history and `origin` | Public HTTPS clone, no login required |

The archive command uses `pipefail` so a failed download or extraction stops before initialization and launch. Inspect any leftover directory before retrying. After a successful export, review `git status --short` and make an initial commit before relying on Git history. For hosted creation, `--private` applies to **your new repository**, not the public source; `--clone` downloads it into the current directory. Check `gh auth status` before creating anything. Never use the template author's credentials.

中文：在各工作室的父目录选择[一条启动命令](../README.zh-CN.md#一条命令创建并启动)。无需预先克隆母版或安装内部实验室。公开下载不用登录，解压后没有远端或初始提交；检查文件再提交。下载失败可能留下目录，先核查再重试。创建私有仓库需要自己的 GitHub 账号，`--clone` 会把新仓库下载到当前目录。直接克隆母版则保留上游历史和远端，不适合直接提交产品。对照实验可从同一固定提交导出多个同级副本；记录提交号、模型和工具版本，个人配置仍可能共享。

### Browser alternative

On GitHub, [create from the template](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-repository-from-a-template), then copy the new repository URL from **Code**. Replace `OWNER` and `REPO` below. Don't push private product work back to the template.

```sh
git clone https://github.com/OWNER/REPO.git
cd REPO
git rev-parse --show-toplevel
```

[Use the template](https://github.com/lightrao/pi-engineering-studio/generate) starts from the current default branch, not necessarily the release you read about. Check `git remote -v` in your clone: it should point to **your** repository. Do not run `git init` again in a clone.

## Reproduce a release

To inspect exactly [v0.3.2](../CHANGELOG.md), use a separate checkout. A tag checkout has a detached HEAD and still points to the upstream repository. To build a product without its history or remote, continue with **Local copy** below.

```sh
git clone --branch v0.3.2 --depth 1 https://github.com/lightrao/pi-engineering-studio.git studio-v0.3.2
cd studio-v0.3.2
git rev-parse HEAD
git rev-parse 'v0.3.2^{commit}'
git fsck --no-dangling
```

Both revisions should match the commit listed in the [v0.3.2 release](https://github.com/lightrao/pi-engineering-studio/releases/tag/v0.3.2) target. This identifies the template files, not your main session model, user extensions or transitive dependencies. For the next checks, follow [First session](#first-session) and [offline verification](engineering/maintenance.md#offline-check--离线核对岗位和技能).

中文：v0.3.2 是附注标签。标签对象与提交的哈希不同；上面的 `^{commit}` 解析到提交，应与 HEAD 一致。检出标签进入 detached HEAD 属正常现象。若提交不符，先检查远端与版本，不要直接启动项目扩展。

中文：GitHub 模板使用当前默认分支。克隆自己的新仓库后用 `git remote -v` 确认远端，不要再次初始化。复现指定版本才需单独检出上面的标签；它仍指向上游，请用下一节命令另建独立产品。

## Local copy

Alternatively, from a reviewed, committed template checkout, choose an unused sibling name. Only `HEAD` is exported, not local edits, old commits or remotes. Enter the new directory **only after success**.

```bash
(
  set -eo pipefail
  target=../PixelAdventure
  mkdir "$target"
  git archive --format=tar HEAD | tar -xf - -C "$target"
  git -C "$target" init -b main
)
```

```sh
cd ../PixelAdventure
git rev-parse --show-toplevel
```

中文：使用 GitHub 模板生成自己的仓库后克隆，或在已提交的母版根目录执行上面的本地导出命令。导出只包含 `HEAD`，不会带走未提交修改。成功后才进入新目录。不要直接复制 `.git/`。

## Restore an existing studio

Do **not** generate from the template again. On the original machine check `git remote -v`, `git status -sb` and `git log -1 --oneline`. Review, commit and push intended work to **your product repository** and verify the branch and latest commit on GitHub. A clean working tree alone does not mean the commit was pushed. For a local-only experiment, arrange a separate backup or create a remote first.

On a new machine reinstall the prerequisites. For a private repository, sign in with an account that has access. Replace `OWNER` and `MyFirstApp` with the actual owner and repository. From a fresh parent directory:

```bash
gh repo clone OWNER/MyFirstApp && cd MyFirstApp && git remote -v && git log -1 --oneline
```

Check out the intended branch if it is not the default. Follow [first session](#first-session) again. A clone restores published Git content, not unpushed work, ignored files, personal Pi sessions, credentials or installed dependencies. Restore private configuration separately; keep secrets out of Git. Existing studios do not automatically [receive template updates](configuration.md).

中文：换机要克隆自己的产品仓库，不要重新生成模板。平时确认远端、分支和最近提交已推送；工作区干净并不等于已备份。纯本地项目需另行备份。重装工具、登录有权限的账号后执行上面的克隆命令，核对分支与提交，再从根目录启动 `pi`。未推送的工作、忽略文件、个人会话、凭据和本地依赖不会随克隆恢复。单独安全保管私有配置，重新审阅信任提示和模型授权。

## First session

1. Read [Security](../SECURITY.md). Install [Pi](https://github.com/earendil-works/pi/tree/v1.10.0/packages/coding-agent) if needed: `npm install -g --ignore-scripts @earendil-works/pi-coding-agent@1.10.0`. This installs the CLI for your user environment, not inside the product. Check `pi --version`.
2. Run `pi` at the new repository root. Review trust prompts. On a trusted first launch Pi installs `pi-subagents@0.90.0` in `.pi/npm/`. Do not start offline. The roles and 39 Matt Pocock skills are already present; no export or skill install is needed.
3. Use `/login` with a supported subscription or API key, then `/model`. Use a tool-capable model. Check provider charges before delegating: each child can make several model calls. Never paste credentials into chat or commit them. Sophia uses the main session model. All ten subagents default to `openrouter/deepseek/deepseek-v4.1-flash-1214`. Before delegating, authorize OpenRouter and review data sharing and charges, or set `model: inherit` in each `.pi/agents/*.md` to request the parent model. After installation, run `node scripts/check-environment.mjs --models` to check offline discovery, not billing or access.
4. Run `/subagents-doctor`, then the [read-only check](../README.md#quick-start). Inspect the actual result. Try the [counter](examples/software-development.md) next. If the extension isn't available, restart in the same root after installation.

中文：在仓库根目录运行 `pi`，检查后信任项目。首次安装需要访问 npm。用 `/login` 登录服务、`/model` 选择支持工具的模型，留意子会话费用。Sophia 使用主会话模型。十个子代理默认使用 `openrouter/deepseek/deepseek-v4.1-flash-1214`。委派前请配置 OpenRouter 凭据并确认数据传输与费用，或将 `.pi/agents/*.md` 各岗位设为 `model: inherit` 请求继承父模型。安装后用 `node scripts/check-environment.mjs --models` 检查离线目录，不验证凭据有效性或余额。执行 `/subagents-doctor` 后尝试[中文只读检查](../README.zh-CN.md#第一次使用)。

## Full team check

Run one check at a time. Use [optional setup](../TOOLING_REFERENCE.md) only for capabilities you want. Give the child a public or synthetic input. Inspect the completed run and actual tool results in `/subagents-fleet` and the child transcript; a launch or successful parent call is not proof.

- **No optional providers:** ask scout to cite a line in the product instructions. Ask reviewer to check a named working change or a [fixed commit range](engineering/workflow.md#审查交接) with Git. Without an initial commit, supply a file list instead. Never count a clean working tree as proof about committed changes.
- **Web Access:** ask a background architect or researcher to fetch https://www.rfc-editor.org/rfc/rfc2606.txt using `fetch_content` and quote its title. Check for “Reserved Top Level DNS Names”. This tests retrieval, not search credentials or `source_check`.
- **Serena:** after configuring a language server, ask a background reviewer to discover the named tools via `tool_search`, call `initial_instructions`, locate a known product symbol with `find_symbol` and check a known caller with `find_referencing_symbols`. No edits.
- **CodeGraph:** after indexing product source, ask a background scout to discover and use `codegraph_explore` with the absolute studio root as `projectPath`, a known symbol as `query` and `maxFiles: 1`. Verify file, source and caller against the checkout. Don't build the index during the check.

中文：先在没有可选扩展的环境核对本地任务，再在已配置的环境用原岗位检查 Web、Serena 和 CodeGraph。下列后台检查是推荐流程；专岗显式扩展在前台也可加载。依赖环境扩展的 delegate 需要后台执行。工具缺失、授权不足、索引缺失和查询未命中是不同问题。参见[排障](troubleshooting.md)。
