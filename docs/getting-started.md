# Getting started · 从零开始

## Create a repository

Install [Git](https://git-scm.com/downloads) and [Node.js](https://nodejs.org/en/download) 22.19 or newer with npm. Check `git --version`, `node --version` and `npm --version`. Reference environment: macOS on Apple Silicon, Node.js 26.15.0, Pi 1.10.0. Other platforms haven't been verified. Shell snippets use Bash or Zsh.

On GitHub, [create from the template](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-repository-from-a-template), then copy the new repository URL from **Code**. Replace `OWNER` and `REPO` below. Don't push private product work back to the template.

```sh
git clone https://github.com/OWNER/REPO.git
cd REPO
git rev-parse --show-toplevel
```

[Use the template](https://github.com/lightrao/pi-engineering-studio/generate) starts from the current default branch, not necessarily the release you read about. Check `git remote -v` in your clone: it should point to **your** repository. Do not run `git init` again in a clone.

## Reproduce a release

To inspect exactly [v0.1.0](../CHANGELOG.md), use a separate checkout. A tag checkout has a detached HEAD and still points to the upstream repository. To build a product without its history or remote, continue with **Local copy** below.

```sh
git clone --branch v0.1.0 --depth 1 https://github.com/lightrao/pi-engineering-studio.git studio-v0.1.0
cd studio-v0.1.0
git rev-parse HEAD
```

Expected: `4a65b374d36b66be9751f863a4c3479a1c924f20`. This identifies the template files, not your model, user extensions or transitive dependencies.

中文：GitHub 模板使用当前默认分支。克隆自己的新仓库后用 `git remote -v` 确认远端，不要再次初始化。复现首版才需单独检出上面的标签；它仍指向上游，请用下一节命令另建独立产品。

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

## First session

1. Read [Security](../SECURITY.md). Install [Pi](https://github.com/earendil-works/pi/tree/v1.10.0/packages/coding-agent) if needed: `npm install -g --ignore-scripts @earendil-works/pi-coding-agent@1.10.0`. This installs the CLI for your user environment, not inside the product. Check `pi --version`.
2. Run `pi` at the new repository root. Review trust prompts. On a trusted first launch Pi installs `pi-subagents@0.90.0` in `.pi/npm/`. Do not start offline. The roles and 39 skills are already present; no export or skill install is needed.
3. Use `/login` with a supported subscription or API key, then `/model`. Use a tool-capable model. Check provider charges before delegating: each child can make several model calls. Never paste credentials into chat or commit them.
4. Run `/subagents-doctor`, then the [read-only check](../README.md#quick-start). Inspect the actual result. Try the [counter](examples/software-development.md) next. If the extension isn't available, restart in the same root after installation.

中文：在仓库根目录运行 `pi`，检查后信任项目。首次安装需要访问 npm。用 `/login` 登录服务、`/model` 选择支持工具的模型，留意子会话费用。执行 `/subagents-doctor` 后尝试[中文只读检查](../README.zh-CN.md#第一次使用)。

## Full team check

Install only the [extra tools](../TOOLING_REFERENCE.md) you need. In a trusted interactive session approve each reviewed service separately, then restart Pi normally. Ask for these checks one at a time:

- **Scout, background:** use Serena `initial_instructions` to report the active directory and `search_for_pattern` to find `Product` in `product/README.md`. Then use `codegraph_explore` to find a known product symbol **after** indexing real source. Report missing tools separately from an absent index. No edits or index creation.
- **Researcher, background:** use `fetch_content` on `https://github.com/earendil-works/pi` and report the source and a verifiable fact. Use only public data.

Check each completed child via `/subagents-fleet` and its transcript. A successful parent call doesn't prove child access. [Troubleshooting](troubleshooting.md).

中文：按需安装[扩展](../TOOLING_REFERENCE.md)，交互授权后重启。让后台 scout 用 Serena 检索 `product/README.md`，有代码索引后再查 CodeGraph；让 researcher 读取公开网页。核对子任务回执，不用主会话结果替代。
