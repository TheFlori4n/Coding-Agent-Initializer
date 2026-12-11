# Coding Agent Initializer

Lightweight, 100% client-side initializer for bootstrapping AI coding agent configurations (`Claude Code`, `OpenAI Codex CLI`, `Antigravity (agy)`) — inspired by Spring Initializr and hosted directly on GitHub Pages.

- **Live App**: https://theflori4n.github.io/Coding-Agent-Initializer/
- **Privacy**: Everything runs in your browser. API keys are never sent to any server or included in Share URLs.

## Features

- **Multi-Agent Output**: Generates `AGENTS.md`, `CLAUDE.md` (with `@AGENTS.md` import), `.claude/settings.json`, `.claude/skills/`, `.agents/skills/`, `.mcp.json`, `.codex/config.toml`, and `.agents/plugins/project-mcp/mcp_config.json`.
- **Local Tool Bootstrap**: Auto-generates `scripts/setup-agents.ps1` and `scripts/setup-agents.sh` for local-setup MCP tools such as **GitNexus** (`npx gitnexus analyze` & `npx gitnexus setup`).
- **Safe API Key Handling**: Supports both `Env vars (.env gitignored)` (default) and `Embed directly in MCP file` (auto-adds secret-bearing MCP files to `.gitignore`).
- **Explore, Share & ZIP**: Preview every generated file in-browser, share preset URLs without leaking secrets, and download a ready-to-extract `.zip`.

## Local Development

```bash
npm install
npm run dev
```

Run checks:

```bash
npm run typecheck
npm test
npm run build
```

## Enable GitHub Pages

1. Push to `main`.
2. Open your repository **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. The [deploy.yml](.github/workflows/deploy.yml) workflow automatically runs typecheck, tests, builds `dist/`, and deploys to GitHub Pages.
