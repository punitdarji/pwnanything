# Install pwnanything

Clone the repository and enter the checkout.

```sh
git clone https://github.com/punitdarji/pwnanything.git
cd pwnanything
```

Run the command for your platform from the checkout. The commands below manage a separate copy under `~/.pwnanything/repo` and link its skills into your coding assistant. To use your current checkout instead, follow the [local installation instructions](../README.md#install).

## Platform commands

| Platform | macOS or Linux | Windows PowerShell |
| --- | --- | --- |
| Claude Code | `bash install.sh claude` | `./install.ps1 claude` |
| Gemini CLI | `bash install.sh gemini` | `./install.ps1 gemini` |
| Codex | `bash install.sh codex` | `./install.ps1 codex` |
| OpenCode | `bash install.sh opencode` | `./install.ps1 opencode` |
| Pi Agent | `bash install.sh pi` | `./install.ps1 pi` |
| OpenClaw | `bash install.sh openclaw` | `./install.ps1 openclaw` |
| Vibe CLI | `bash install.sh vibe` | `./install.ps1 vibe` |
| VS Code Copilot | `bash install.sh vscode` | `./install.ps1 vscode` |
| Hermes | `bash install.sh hermes` | `./install.ps1 hermes` |
| Cline | `bash install.sh cline` | `./install.ps1 cline` |
| Kimi CLI | `bash install.sh kimi` | `./install.ps1 kimi` |
| Trae | `bash install.sh trae` | `./install.ps1 trae` |
| Nanobot | `bash install.sh nanobot` | `./install.ps1 nanobot` |
| Kiro | `bash install.sh kiro` | `./install.ps1 kiro` |
| Devin | `bash install.sh devin` | `./install.ps1 devin` |

## Build the managed copy

After using the table above, install the dependencies and build in the managed checkout. See the [prerequisites](../README.md#install) before starting.

```sh
cd ~/.pwnanything/repo
corepack pnpm install --frozen-lockfile
corepack pnpm build
node pwnanything-plugin/scripts/check-core-build.mjs
```

If you installed pnpm directly, use `pnpm` in place of `corepack pnpm`. Restart your assistant after the build.

## Analyze a project

Open your project and invoke the `pwn` skill. Use `/pwn` in assistants that support slash commands or `$pwn` in Codex. Run `pwn-dashboard` to explore the graph.

New analyses use `.ua/` by default. If your project already has a `.pwnanything/` directory, the plugin reads and writes there instead. To reuse a graph from another directory, back it up and copy it into the active data directory without overwriting newer results. Rename custom ignore files to `.pwnignore` and review your exclusions before scanning.

If you use MCP, refresh the client's tool list and update saved calls to the [pwn tools](../pwnanything-plugin/packages/mcp/README.md). The optional environment variables for viewer access, update prompts and forced Figma scans are `PWN_ACCESS_TOKEN`, `PWN_AUTO_UPDATE_PROMPT` and `PWN_FIGMA_FORCE`.
