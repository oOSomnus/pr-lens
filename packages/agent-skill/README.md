# @coldtea/pr-lens-agent-skill

The PR Lens skill for coding agents. It teaches an agent to draw a local change: author a graph document from the diff, validate it against the contract, render a local report, and fix a repository's map by writing corrections rather than editing generated output.

MIT © Coldtea AI.

## Use it locally

Build the self-contained CLI from the repository root:

```bash
pnpm install --offline --frozen-lockfile # needs a populated pnpm store
pnpm bundle:offline
```

The bundle is `packages/cli/dist/pr-lens.mjs` and the installable skill is `skills/pr-lens/`. Put the bundle next to `SKILL.md` in the agent's local skill directory:

```bash
mkdir -p ~/.agents/skills/pr-lens
cp skills/pr-lens/SKILL.md skills/pr-lens/LICENSE packages/cli/dist/pr-lens.mjs ~/.agents/skills/pr-lens/
```

To put the same package in Skilldock's library, pass a directory that holds `SKILL.md`, `LICENSE` and `pr-lens.mjs`:

```bash
skilldock install -- /absolute/path/to/pr-lens-skill
```

The skill runs the bundle with `node` and falls back to a `pr-lens` on `PATH` when the bundle is missing. A disconnected machine needs Node 20.11 or newer and Git, not `node_modules` or pnpm.

## What is in it

`SKILL.md` is short. It tells the agent when to use PR Lens, then sends it to the CLI for the full instructions:

```bash
node ~/.agents/skills/pr-lens/pr-lens.mjs skill             # the write, validate, render loop
node ~/.agents/skills/pr-lens/pr-lens.mjs skill references  # the graph document, the config format, and an example
```

The CLI prints the instructions for its own version, so an old copy of `SKILL.md` never sends the agent to commands that have changed. Their source is `manual.md` and `references/`, in this folder of the repository.

The agent is usually the model. Rather than spending a provider key to describe a diff it already understands, it writes the document itself and lets `pr-lens validate` hold it to the contract. Every failure is a path into the document, so the loop closes without a human in it.

## Why this exists

A coding agent that opens a pull request is asking a person to review code the person did not write. A diagram of what moved is the cheapest thing the agent can add to make that review possible.

---

Part of [PR Lens](https://prlens.dev). Review what actually matters.
