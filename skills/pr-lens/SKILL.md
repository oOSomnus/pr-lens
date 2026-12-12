---
name: pr-lens
description: "WHAT: Draws a code change or part of a codebase as an animated architecture, data-flow or data-model diagram and a local report. WHEN: asked to diagram, visualise or explain a change, a system or a schema change. KEYWORDS: PR Lens, diagram, architecture, data flow, data model, schema, ERD, visualise, visualize, local report"
---

# PR Lens

Animated architecture, data-flow and data-model diagrams for code changes and codebases. This skill ships with a self-contained CLI beside it; nothing here needs a network, an account or a remote.

## Run the local CLI

The CLI is the `pr-lens.mjs` file in this skill's own directory. Use its absolute path for every command:

```bash
node "/absolute/path/to/this/skill/pr-lens.mjs" skill              # start here: write, validate, render, open
node "/absolute/path/to/this/skill/pr-lens.mjs" skill references   # the graph document field by field, the config format, a full example
```

Replace the example path with the directory holding this `SKILL.md`. If `pr-lens.mjs` is not there, use a `pr-lens` already installed on `PATH`. If neither exists, stop and tell the user the local CLI is missing; build it from the PR Lens checkout with `pnpm bundle:offline`. Do not fetch a package.

The CLI serves skill content that always matches its own version, so instructions never go stale.

## Why PR Lens

- Works with any coding agent (Claude Code, Codex, Gemini CLI, Cursor, OpenCode, Copilot)
- Draws self-contained animated SVGs and one local `index.html` you can open from disk
- `validate` names the exact field that is wrong, so the agent can fix its own document
- Needs no model key, account, remote or hosted canvas
