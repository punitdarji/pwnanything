# Publishing a graph

The static site does not include a hosted backend. Configure `UA_CLOUD_URL` with the URL of a compatible server you trust. For the CI examples, set the repository variable of the same name. Service features and access controls depend on your server.

The publish command can send knowledge and domain graphs, metadata, configuration, diff overlays and code lessons. Review these files for sensitive information before sharing them.

## Publish a graph

After analyzing a project with `/pwn`:

```bash
/pwn-publish            # private to the workspace
/pwn-publish --public   # anyone with the link can view
```

The first run signs you in: the command prints a link and a short code to confirm in the browser. Other options:

| Option | Meaning |
| --- | --- |
| `--workspace <id>` | Upload to a team workspace (default: your personal workspace) |
| `--project <id>` | Project ID (default: the repository folder name) |
| `--pull` | Download the latest uploaded graph into `.pwnanything/`, for example on another computer |
| `--whoami` | Show the signed-in account and its workspaces |
| `--logout` | Sign out on this computer and revoke its token |

Environment variables: `UA_CLOUD_TOKEN` (an API token, for CI) and `UA_CLOUD_URL` (a self-hosted server).

## GitHub Actions

This workflow downloads the current graph, updates it incrementally with Claude Code using your own Anthropic API key, and publishes it on every push to `main`.

1. Create an API token at your server’s token settings and save it as the repository secret `UA_CLOUD_TOKEN`.
2. Save your Anthropic API key as the repository secret `ANTHROPIC_API_KEY`.
3. Add `.github/workflows/pwnanything.yml`:

```yaml
name: pwnanything Cloud

on:
  push:
    branches: [main]
  workflow_dispatch:

concurrency:
  group: pwnanything
  cancel-in-progress: true

env:
  UA_CLOUD_URL: ${{ vars.UA_CLOUD_URL }}

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - uses: actions/setup-node@v4
        with:
          node-version: 22

      - name: Install Claude Code and pwnanything
        run: |
          npm install -g @anthropic-ai/claude-code
          claude plugin marketplace add punitdarji/pwnanything
          claude plugin install pwnanything@pwnanything

      - name: Download the current graph
        env:
          UA_CLOUD_TOKEN: ${{ secrets.UA_CLOUD_TOKEN }}
        run: node ~/.claude/plugins/marketplaces/pwnanything/pwnanything-plugin/skills/pwn-publish/publish.mjs --pull --workspace YOUR_WORKSPACE

      - name: Update the graph
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
        run: claude -p "/pwnanything:pwn" --dangerously-skip-permissions

      - name: Publish
        env:
          UA_CLOUD_TOKEN: ${{ secrets.UA_CLOUD_TOKEN }}
        run: node ~/.claude/plugins/marketplaces/pwnanything/pwnanything-plugin/skills/pwn-publish/publish.mjs --workspace YOUR_WORKSPACE
```

Replace `YOUR_WORKSPACE` with the workspace ID shown in the workspace settings.

## Pull request comments

On every pull request, this workflow posts one comment that shows what the change touches: the layers of the changed files, the other files that depend on them, and the plain-English summary of each, with a link to the map with the changes highlighted. It reads the latest graph you published, so no model runs and no Anthropic API key is needed. Later pushes to the pull request update the same comment.

1. Publish the graph of your main branch (see [GitHub Actions](#github-actions) above) and save an API token as the repository secret `UA_CLOUD_TOKEN`.
2. Add `.github/workflows/pwnanything-pr.yml`:

```yaml
name: pwnanything pull request comment

on:
  pull_request:
    types: [opened, synchronize, reopened, ready_for_review]

permissions:
  contents: read
  pull-requests: write

env:
  UA_CLOUD_URL: ${{ vars.UA_CLOUD_URL }}

jobs:
  comment:
    # Repository secrets are not available to pull requests from forks.
    if: github.event.pull_request.head.repo.full_name == github.repository
    runs-on: ubuntu-latest
    steps:
      - name: Post what the pull request touches
        env:
          GH_TOKEN: ${{ github.token }}
          UA_CLOUD_TOKEN: ${{ secrets.UA_CLOUD_TOKEN }}
          PR: ${{ github.event.pull_request.number }}
        run: |
          gh api "repos/$GITHUB_REPOSITORY/pulls/$PR/files" --paginate --jq '.[].filename' > files.txt
          jq -n --argjson pr "$PR" --rawfile f files.txt '{pr: $pr, files: ($f | split("\n") | map(select(length > 0)))}' > body.json
          curl -fsS -X POST "$UA_CLOUD_URL/api/v1/workspaces/YOUR_WORKSPACE/projects/YOUR_PROJECT/impact" \
            -H "Authorization: Bearer $UA_CLOUD_TOKEN" -H "Content-Type: application/json" --data @body.json \
            | jq -r .markdown > comment.md
          id=$(gh api "repos/$GITHUB_REPOSITORY/issues/$PR/comments" --paginate \
            --jq '.[] | select(.body | startswith("<!-- pwnanything-impact -->")) | .id' | head -n 1)
          if [ -n "$id" ]; then
            gh api -X PATCH "repos/$GITHUB_REPOSITORY/issues/comments/$id" -F body=@comment.md > /dev/null
          else
            gh pr comment "$PR" --repo "$GITHUB_REPOSITORY" --body-file comment.md
          fi
```

Replace `YOUR_WORKSPACE` and `YOUR_PROJECT` with the IDs in the project's address, `$UA_CLOUD_URL/app/w/YOUR_WORKSPACE/p/YOUR_PROJECT`.

## Connect AI agents (MCP)

Create an API token at your server’s token settings, then:

```bash
claude mcp add --transport http pwnanything $UA_CLOUD_URL/api/mcp \
  --header "Authorization: Bearer <token>"
```

The server offers `list_projects`, `project_overview`, `search_graph` and `explain_node` over every graph you can access.

## Plans

| | Free | Pro | Team | Enterprise |
| --- | --- | --- | --- | --- |
| Price | $0 | $5 / month, or $48 / year | $10 per member / month, or $96 per member / year | Custom |
| Open-source plugin, runs locally | ✓ | ✓ | ✓ | ✓ |
| Upload graphs, public share links | | ✓ | ✓ | ✓ |
| Private graphs | | ✓ | ✓ | ✓ |
| Team workspace, roles | | | ✓ | ✓ |
| Multi-repo views | | | ✓ | ✓ |
| GitHub Actions, MCP | | ✓ | ✓ | ✓ |
| Pull request comments | | ✓ | ✓ | ✓ |
| Notes on the map | | ✓ | ✓ | ✓ |
| SSO, audit log, self-hosting | | | | ✓ |
