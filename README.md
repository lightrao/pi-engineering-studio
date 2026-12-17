# Pi Engineering Studio

[简体中文](README.zh-CN.md) · [Setup](docs/getting-started.md) · [Environment](docs/environment.md) · [Security](SECURITY.md) · [Troubleshooting](docs/troubleshooting.md)

A GitHub template for building **one app or game per repository** with [Pi](https://github.com/earendil-works/pi). Describe the outcome you want. Sophia, the main Pi session, can do the work directly or ask specialists to investigate, prototype, implement, review and run it.

For example, ask the designer to compare two jump timings, the verifier to check that the controls work, and a player to decide which feels better. These are different questions. You don't need to run the whole team for every change.

[Create your studio](https://github.com/lightrao/pi-engineering-studio/generate) · [v0.3.2 release](https://github.com/lightrao/pi-engineering-studio/releases/tag/v0.3.2) · [What was tested](CHANGELOG.md) · [What carries over to a new studio](docs/configuration.md#configuration-boundaries--配置边界)

## Create and start in one command

Choose **one** command in the parent directory for your studios. No template checkout is needed. Use Bash or Zsh, Git, Node.js 22.19+, npm and Pi. Review the setup below and [security notes](SECURITY.md) first. Replace every `MyFirstApp` with an unused name. Omit the final `&& pi` to inspect the files before launching.

**Local experiment, no GitHub account** (requires curl and tar). Download public `main` and initialize an independent repository without a remote backup.

```bash
mkdir MyFirstApp && cd MyFirstApp && (set -o pipefail; curl -fsSL https://github.com/lightrao/pi-engineering-studio/archive/refs/heads/main.tar.gz | tar -xz --strip-components=1) && git init -b main && pi
```

**Create a private repository in your own GitHub account and clone it.** Requires GitHub CLI. Check the active account with `gh auth status`; run `gh auth login` if needed.

```bash
gh repo create MyFirstApp --template lightrao/pi-engineering-studio --private --clone && cd MyFirstApp && pi
```

Already created it? From the parent directory, run `cd MyFirstApp && pi`. GitHub authentication does not sign you into a model provider. See [creation options](docs/getting-started.md#create-a-repository) and [recovery](docs/getting-started.md#restore-an-existing-studio).

## Quick start

1. Skip this step if you already created a studio. Otherwise choose **Use this template → Create a new repository** on GitHub. Start private if you plan to add private work. Clone your new repository and open its root, not `product/`. [Local alternative](docs/getting-started.md#local-copy).
2. Review [what can run](SECURITY.md), [project settings](.pi/settings.json), [roles](.pi/agents/) and [optional MCP commands](.pi/mcp-adapter.json). Use Node.js 22.19+ with npm and Git. If you don't have Pi, install the reference version:

   ```sh
   npm install -g --ignore-scripts @earendil-works/pi-coding-agent@1.10.0
   ```

3. Run `pi` from the repository root. Trust only reviewed code. Allow package installation on the first run. Use `/login` to connect a provider and `/model` to choose a model that supports tools. Model usage may cost money. No credentials or models are bundled. Sophia uses the main session model. All ten subagents default to `openrouter/deepseek/deepseek-v4.1-flash-1214`. Before delegating, authorize OpenRouter and review data sharing and charges, or set `model: inherit` in each `.pi/agents/*.md` to request the parent model. After installation, run `pi --offline --list-models deepseek-v4.1-flash-1214` to check offline discovery, not billing or access.
4. Try a read-only check before building:

   > Sophia, delegate one foreground task to verifier. Read product/README.md and report the Git root from both the repository and product/. Do not write anything. Wait for the result. If delegation fails, tell me why; don't do it yourself.

   Look for a completed **verifier** run and two identical paths. A launch notification alone isn't success. This check needs no MCP or web tools. [Full setup and checks](docs/getting-started.md).

## Pick a first project

- [Software: build a score counter](docs/examples/software-development.md) — check boundaries and reset behavior.
- [Game: compare jump controls](docs/examples/game-development.md) — separate automated checks from playtesting.

Keep product code, assets, tests and decisions in [product/](product/README.md). Start Pi at the root and run product commands inside `product/`. No nested Git repository. Each copy evolves independently; updates to this template don't automatically apply to yours.

## Who does what?

| Question | Roles |
| --- | --- |
| What should we try? Does it work? | designer, verifier, oracle |
| How does the system work? How should we change it? | scout, architect, worker, reviewer |
| What does an external source actually support? | researcher, evidence-auditor |

All roles retain edit/write, tool discovery and access to approved code services. Only Sophia and her background shadow delegate inherit the personal Notion adapter. Delegate can dispatch the nine specialists. [Tool setup](TOOLING_REFERENCE.md) controls the Pi tool surface, not shell or network isolation. Read [security](SECURITY.md) before launching.

[Pi Subagents](https://github.com/nicobailon/pi-subagents) supplies delegation. The template defines nine advertised roles and one unlisted deputy, `delegate`. Role descriptions and prompts use job titles. Sophia selects skills per task with `options.skill`; no role has fixed bindings. The [39 Matt Pocock skills](.agents/skills/) retain their upstream invocation settings: 15 discoverable by the model, 24 manual. The `pi-subagents` guide adds one more discoverable skill. Once product source is available, [set up both code services](TOOLING_REFERENCE.md#mcp-setup). [Customize the team and skills](docs/configuration.md) or [check an upgrade](docs/engineering/maintenance.md). The [charter](AGENTS.md), [team notes](docs/engineering/team.md), [workflow](docs/engineering/workflow.md) and most role prompts are in Chinese. Ask for your preferred response language.

## License and credits

Original material: [MIT](LICENSE). Seven role definitions were adapted from [Pi Subagents 0.90.0](https://github.com/nicobailon/pi-subagents/tree/v0.90.0) ([Nico Bailon's MIT notice](LICENSES/pi-subagents.txt)). The 39 bundled [Matt Pocock Skills](https://github.com/mattpocock/skills/tree/665a2d04a818b88e57e5f535f958794134857c25) are tracked by [Vercel Skills](https://github.com/vercel-labs/skills) in [skills-lock.json](skills-lock.json) ([Matt Pocock's MIT notice](LICENSES/mattpocock-skills.txt)). Retain the applicable notices when redistributing. External tools and model services have their own terms.
