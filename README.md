# pwnanything

**pwnanything turns a codebase into an interactive map you can explore with your AI coding assistant.** It combines static analysis with AI-generated explanations to show how files, functions, and modules fit together.

Use it to trace a request from an API route to the database, see what a proposed change might affect, or get a guided tour of an unfamiliar repository. Once the graph is built, you can search and browse it locally without another AI call.

![pwnanything dashboard showing architecture layers, dependencies, and a guided tour](assets/overview.png)

## Install

You’ll need Git, Node.js 22.12 or newer, pnpm 10.6.2, Python 3 available as `python`, and a coding assistant that supports skills. Some skills run Bash commands. On Windows, make Bash available to your assistant through Git Bash or WSL.

### 1. Clone and build

Run these commands in PowerShell or Bash. Keep the checkout in a permanent location because the skills link back to it.

```sh
git clone https://github.com/punitdarji/pwnanything.git
cd pwnanything
corepack pnpm install --frozen-lockfile
corepack pnpm build
node pwnanything-plugin/scripts/check-core-build.mjs
```

If you installed pnpm directly, replace `corepack pnpm` with `pnpm`. The last command should print `Plugin core build is current.`

### 2. Choose one installation method

Run one of the following methods from the `pwnanything` directory. The examples use **Codex**. With either installer, you can replace `codex` with `claude`, `gemini`, `opencode`, `vscode`, or another [supported platform](docs/installation.md#platform-commands).

#### Windows PowerShell

```powershell
.\install.ps1 -Local codex
```

#### macOS or Linux with Bash

```bash
bash install.sh --local codex
```

Both local options link the skills to the checkout you just built. Omitting `-Local` or `--local` creates or updates a separate checkout in `~/.pwnanything/repo`. If you choose that option, run the install, build, and verification commands from step 1 inside that directory.

#### Manual setup without an installer

For Codex, link each skill directory into `~/.agents/skills/` and link the plugin root to `~/.pwnanything-plugin`. For Claude Code, change `.agents` to `.claude` in the skills path. If a destination already exists, check where it points before proceeding.

**Windows PowerShell**

```powershell
$plugin = (Resolve-Path .\pwnanything-plugin).Path
$skills = Join-Path $HOME '.agents\skills'
New-Item -ItemType Directory -Path $skills -Force | Out-Null
New-Item -ItemType Junction -Path (Join-Path $HOME '.pwnanything-plugin') -Target $plugin
Get-ChildItem -LiteralPath (Join-Path $plugin 'skills') -Directory -Filter 'pwn*' |
    ForEach-Object {
        New-Item -ItemType Junction -Path (Join-Path $skills $_.Name) -Target $_.FullName
    }
```

**macOS or Linux**

```bash
plugin="$PWD/pwnanything-plugin"
skills="$HOME/.agents/skills"
mkdir -p "$skills"
if [[ ! -e "$HOME/.pwnanything-plugin" && ! -L "$HOME/.pwnanything-plugin" ]]; then
  ln -s "$plugin" "$HOME/.pwnanything-plugin"
fi
for skill in "$plugin"/skills/pwn*/; do
  ln -s "$skill" "$skills/"
done
```

### 3. Analyze your first project

Restart your coding assistant and open the **project you want to analyze**. Run the first command in the assistant, wait for the analysis to finish, then run the second.

| Task | Codex | Assistants with slash commands |
| --- | --- | --- |
| Build or update the graph | `$pwn` | `/pwn` |
| Open the local dashboard | `$pwn-dashboard` | `/pwn-dashboard` |
| Ask about a code path | `$pwn-chat Where is authentication checked?` | `/pwn-chat Where is authentication checked?` |
| Explain a file or symbol | `$pwn-explain src/auth.ts` | `/pwn-explain src/auth.ts` |
| Review the impact of Git changes | `$pwn-diff` | `/pwn-diff` |
| Generate an onboarding guide | `$pwn-onboard` | `/pwn-onboard` |

The graph is saved to `.ua/knowledge-graph.json` in the analyzed project. If a `.pwnanything/` directory already exists there, the plugin uses it instead. Add file patterns to `.pwnignore` before scanning to exclude files from analysis.

## Try the demo

After step 1, run this in the pwnanything checkout. You can try the sample graph without installing the skills or analyzing your own code.

```sh
corepack pnpm start
```

Open the preview URL printed in the terminal and select **Explore demo**.

## Update a local installation

From the original checkout, run `git pull --ff-only`, then repeat the dependency installation, build, and verification commands in step 1. Rerun your chosen installer if the update adds new skills.

[All supported platforms](docs/installation.md) · [MCP tools](pwnanything-plugin/packages/mcp/README.md) · [Standalone viewer](pwnanything-plugin/packages/viewer/README.md) · [MIT license](homepage/src/pages/terms.astro)
