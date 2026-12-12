<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/mark.dark.svg">
    <img alt="" src="docs/brand/mark.light.svg" width="76">
  </picture>
</p>

<h1 align="center">PR Lens</h1>

<p align="center">English · <a href="README.zh-CN.md">简体中文</a></p>

<p align="center">
  <b>Understand a pull request, any codebase, or software visually, before you read a line of code</b><br>
  PR Lens maps the architecture and data flow of every pull request,<br>
  inside the pull request itself, and flags what could break.<br>
  Open it on a live canvas for a guided tour, or let your coding agent walk you through any codebase
</p>

## Quick start (local)

Everything needed to map a local checkout runs on your machine. No account, remote or hosted service is required.

```bash
pnpm install --offline --frozen-lockfile # needs a populated pnpm store
pnpm bundle:offline
node packages/cli/dist/pr-lens.mjs --help
```

Ask your coding agent to map a local branch; it writes `.pr-lens/graph.json`. Then check and draw that document:

```bash
node packages/cli/dist/pr-lens.mjs validate .pr-lens/graph.json
node packages/cli/dist/pr-lens.mjs render .pr-lens/graph.json --report
```

Neither command creates the document. `analyze` writes one from a diff (see "From the CLI" below), or copy the shipped example to try the renderer before you map anything:

```bash
mkdir -p .pr-lens
cp packages/agent-skill/references/example.graph.json .pr-lens/graph.json
```

`render --report` writes `index.html` beside the SVGs. Open that `file://` URL in a browser to read every diagram, the walkthrough and the flow payloads.

To move the CLI to a disconnected machine, copy `packages/cli/dist/pr-lens.mjs` and the skill folders in `skills/`. That machine needs Node 20.11 or newer and Git, not `node_modules` or pnpm. Run `node /absolute/path/to/pr-lens.mjs ...` there; the optional PATH wrapper is `exec node "/absolute/path/to/pr-lens.mjs" "$@"`.

The hosted GitHub App, GitLab component and Bitbucket pipe remain optional; nothing below is needed for the local workflow.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/cta-strip.dark.svg">
    <img alt="Three steps: install the GitHub App on any repository, open a pull request, and read the map, which updates on every push" src="docs/brand/cta-strip.light.svg" width="960">
  </picture>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/showcase/teaser.comment.dark.svg">
  <img alt="A PR Lens comment in a pull request: small labels with numbers about the change, a diagram of a small change, and checkboxes to pick other views" src="docs/showcase/teaser.comment.light.svg">
</picture>

<br />

## Features

<table>
<tr>
<td width="46%" valign="middle">

### Not Mermaid, better

We built a custom renderer from scratch. It renders rich visuals, reduces cognitive overload, represents code additions, removals and changes and still works for representing very large systems

</td>
<td width="54%" valign="middle">
<img alt="A code diff with a round lens moving over it. Inside the lens, the same change shows up as PR Lens cards and the paths between them" src="docs/showcase/welcome.not-mermaid.gif">
</td>
</tr>

<tr>
<td width="46%" valign="middle">

### Architecture blast radius

The map shows the parts of your system that the code change touches, set against the system around it: the components involved, and the calls that run between them.

Colors show what changed: **green** is new, **amber** is changed, and **red** is removed.

</td>
<td width="54%" valign="middle">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/showcase/tier2-reference.architecture.dark.svg">
  <img alt="A diagram of a real change that reorganizes code: three lanes and ten parts, with the changed ones shown in color" src="docs/showcase/tier2-reference.architecture.light.svg">
</picture>
</td>
</tr>

<tr>
<td width="46%" valign="middle">

### Intuitive Data flow

Understand how data flows through any code change or codebase. The map plays the steps of the change in order, with a moving dot, one step at a time. Animation is usually a distraction. Here it is intentional.

</td>
<td width="54%" valign="middle">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/showcase/reference.data-flow.dark.svg">
  <img alt="A moving step-by-step diagram: seven steps, each taking its turn" src="docs/showcase/reference.data-flow.light.svg">
</picture>
</td>
</tr>

<tr>
<td width="46%" valign="middle">

### See the payload on every data flow

Click any arrow to see the data it carries. A panel opens next to the map with the request and the response. Each one shows either the expected shape or a sample. New fields are green and removed fields are red, the same colors the map uses.

</td>
<td width="54%" valign="middle">
<img alt="Clicking the enqueue broadcast job arrow: a side panel opens with the request body. Added fields are green and a removed field is red. Then the Response tab opens and shows the expected shape" src="docs/showcase/welcome.payload.gif">
</td>
</tr>

<tr>
<td width="46%" valign="middle">

### What could break?

PR Lens also reviews the change. It flags bugs, security holes and design problems in the same comment, with a fix for each and a prompt you can hand to your coding agent.

On GitHub, each finding also goes on the line of the diff it's about, and PR Lens checks it again on every push.

<sub>Only in the hosted app, on GitHub, GitLab and Bitbucket. Every other way to run PR Lens (the Action, the CI component, the pipe, the CLI and the skill) gives you the map without the review.</sub>

</td>
<td width="54%" valign="middle">
<img alt="A PR Lens finding in the pull request comment: a high-severity security problem, what could go wrong, the fix, and a prompt for AI agents" src="docs/showcase/finding.comment.png">
</td>
</tr>

<tr>
<td width="46%" valign="middle">

### Zoom in without leaving the page

The comment has folding sections (`<details>`) that you can open and close. Each one has its own map for one part of the change. The whole change is on top. Below it is the new path, and then what was removed.

</td>

<td width="54%" valign="middle">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/showcase/reference.new-batch-path.dark.svg">
  <img alt="The same pull request zoomed into one section: two lanes, showing only the new batch path" src="docs/showcase/reference.new-batch-path.light.svg">
</picture>
</td>
</tr>

<tr>
<td width="46%" valign="middle">

### Interactive canvas

Every comment or map can link to an interactive canvas. It has the same maps at full size. You can move around, zoom, and switch between a light and a dark theme. A big change gets all the room it needs instead of squeezing into a narrow comment or static image.

</td>
<td width="54%" valign="middle">
<a href="https://prlens.dev/c/uSdxMcPBFwhfgfaGh-dveQ"><img alt="The canvas: zooming into a small diagram, switching to the light theme, then fitting it back to the screen" src="docs/showcase/welcome.canvas.gif"></a>
</td>
</tr>

<tr>
<td width="46%" valign="middle">

### Walk through the change

Every map comes with a guided tour of the change, called a walkthrough. Walkthroughs let you explore a system or code change step by step, without overwhelm. Start a walkthrough by pressing play on the canvas, or press W.

</td>
<td width="54%" valign="middle">
<a href="https://prlens.dev/c/uSdxMcPBFwhfgfaGh-dveQ"><img alt="A walkthrough on the canvas: the first step lights up the signup route and the new queue. The second step zooms in on the queue and the worker that empties it" src="docs/showcase/welcome.walkthrough.gif"></a>
</td>
</tr>

<tr>
<td width="46%" valign="middle">

### Ask your agent, and watch it show you

Ask your local coding agent to connect to a canvas. Then use it to understand any codebase or code change. You can ask follow-up questions, zoom into any part of the map, or drag across a few cards and ask your agent about them. Watch it interact live with the canvas!

</td>
<td width="54%" valign="middle">
<img alt="A coding agent in a terminal next to a live canvas. A question typed in the terminal comes back on the canvas as a two-step answer, and the canvas follows the agent through each step" src="docs/showcase/welcome.live.gif">
</td>
</tr>

<tr>
<td width="46%" valign="middle">

### From one card to a whole monorepo

Every size of change uses the same look: lanes, cards, colors for what changed, and paths you can follow with your eyes.

For what it's worth, you should not open a pull request this big.

</td>
<td width="54%" valign="middle">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/showcase/tier5-monorepo.architecture.dark.svg">
  <img alt="A monorepo diagram with six lanes, 37 cards and 49 connecting lines" src="docs/showcase/tier5-monorepo.architecture.light.svg">
</picture>
</td>
</tr>

<tr>
<td width="46%" valign="middle">

### Light or dark theme

With the GitHub App, every map comes in a light and a dark version. GitHub shows the one that matches the reader's theme. You can also render either theme on your own computer with your coding agent.

</td>
<td width="54%" valign="middle">
<p align="center"><img alt="One small diagram cut on a slant: the dark theme on the left and the light theme on the right. Every card and path lines up across the cut" src="docs/showcase/welcome.architecture.split.svg" width="487"></p>
</td>
</tr>

<tr>
<td width="46%" valign="middle">

### GitHub, GitLab and Bitbucket

PR Lens works on all three. On GitHub, install the App. On GitLab, add the CI/CD component to your pipeline. On Bitbucket, add the pipe.

Set it up for [GitLab](https://prlens.dev/gitlab) or [Bitbucket](https://prlens.dev/bitbucket)

</td>
<td width="54%" valign="middle">
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/forges.dark.svg">
    <img alt="GitHub, GitLab and Bitbucket" src="docs/brand/forges.light.svg" width="360">
  </picture>
</p>
</td>
</tr>

</table>

<br />

## Hall of Fame

We ran the pull requests behind React Hooks, Node fetch and Kubernetes Ingress through PR Lens. They were mapped with the same renderer and the same format as the maps above.

<a href="https://prlens.dev/gallery/react/react/13968"><img alt="React Hooks, drawn again: four lanes across the React package, the reconciler, the server renderer and shared config" src="docs/showcase/gallery/react-hooks.svg"></a>

<sub><b><a href="https://prlens.dev/gallery/react/react/13968">react/react#13968</a></b> · 36 files · +5,868/−130 · 5 lanes. Hooks are added behind a feature flag.</sub>

<a href="https://prlens.dev/gallery/nodejs/node/41749"><img alt="Node's fetch code, drawn again across five lanes" src="docs/showcase/gallery/node-fetch.svg"></a>

<sub><b><a href="https://prlens.dev/gallery/nodejs/node/41749">nodejs/node#41749</a></b> · 16 files · +8,076/−3 · 5 lanes. `fetch`, `Request`, `Response` and `Headers` are added to Node itself.</sub>

<a href="https://prlens.dev/gallery/kubernetes/kubernetes/14175"><img alt="The first Kubernetes Ingress type, drawn again across four lanes" src="docs/showcase/gallery/kubernetes-ingress.svg"></a>

<sub><b><a href="https://prlens.dev/gallery/kubernetes/kubernetes/14175">kubernetes/kubernetes#14175</a></b> · 8 files · +766/−0 · 4 lanes. The first Ingress type, for L7 load balancing.</sub>

<details>
<summary><b>Seven more</b> · Vue, Rust, Tokio, Neovim, Django, webpack, vLLM</summary>
<br>

<a href="https://prlens.dev/gallery/vuejs/core/2532"><img alt="Vue's script setup and ref sugar, drawn again across three lanes" src="docs/showcase/gallery/vue-script-setup.svg"></a>

<sub><b>vuejs/core#2532</b> · 11 files · +1,081/−670 · 3 lanes. `&lt;script setup&gt;` and the first version of ref sugar.</sub>

<a href="https://prlens.dev/gallery/rust-lang/rust/31954"><img alt="Rust's question mark operator, drawn again across four lanes" src="docs/showcase/gallery/rust-try-operator.svg"></a>

<sub><b>rust-lang/rust#31954</b> · 26 files · +369/−16 · 4 lanes. The `?` operator, a short way to write `try!` that you can chain.</sub>

<a href="https://prlens.dev/gallery/tokio-rs/tokio/1657"><img alt="Tokio's rewritten work-stealing thread pool, drawn again across three lanes" src="docs/showcase/gallery/tokio-work-stealing.svg"></a>

<sub><b>tokio-rs/tokio#1657</b> · 100 files · +7,408/−6,795 · 3 lanes. The work-stealing pool, rebuilt so the scheduler does less extra work.</sub>

<a href="https://prlens.dev/gallery/neovim/neovim/11336"><img alt="Neovim's built-in LSP client, drawn again across three lanes" src="docs/showcase/gallery/neovim-lsp.svg"></a>

<sub><b>neovim/neovim#11336</b> · 15 files · +5,556/−1 · 3 lanes. The LSP client moves into Neovim itself.</sub>

<a href="https://prlens.dev/gallery/django/django/11209"><img alt="Django's ASGI handler, drawn again across five lanes" src="docs/showcase/gallery/django-asgi.svg"></a>

<sub><b>django/django#11209</b> · 38 files · +931/−42 · 5 lanes. An ASGI handler, and a request context that is safe to use with coroutines.</sub>

<a href="https://prlens.dev/gallery/webpack/webpack/10440"><img alt="Webpack's ContainerPlugin, drawn again across five lanes" src="docs/showcase/gallery/webpack-federation.svg"></a>

<sub><b>webpack/webpack#10440</b> · 13 files · +567/−5 · 5 lanes. `ContainerPlugin`, which brought module federation with it.</sub>

<a href="https://prlens.dev/gallery/vllm-project/vllm/1348"><img alt="vLLM's PagedAttention V2, drawn again across three lanes" src="docs/showcase/gallery/vllm-paged-attention.svg"></a>

<sub><b>vllm-project/vllm#1348</b> · 6 files · +764/−139 · 3 lanes. PagedAttention V2 and its sequence-level parallelism.</sub>

</details>

<b><a href="https://prlens.dev/gallery">Open the Hall of Fame</a></b>. Every map there is live.

<br />

## Configuration

Add a `pr-lens.yml` file at the top of the repo to change how PR Lens works. Existing `.github/pr-lens.yml` and `.gitlab/pr-lens.yml` files are still discovered first. The CLI reads the first file it finds and does not merge them, so edit the file that is already there; to use the root file beside one of those, run `render --config pr-lens.yml`. The [configuration reference](packages/schema#repository-config) lists every setting, its default, and examples.

### Fix names and mistakes

When you map a change with the CLI, put your fixes in the file `render` loads. Don't edit the generated files:

```yaml
schemaVersion: 0.1.0
map:
  rename:
    - match: services/legacy-mailer.ts
      to: Postmark sender
  exclude:
    - "**/*.test.ts"
```

These fixes sit on top of what the model finds. They keep working as the code changes, even when the model names things differently from one run to the next. You can rename things, leave files out, pin cards to a lane, and group things together. See [`packages/cli`](packages/cli#corrections) for all of it.

<br />

## Other ways to run it

The local workflow above is the default. The options below cover hosted CI and the hosted App; none of them is needed to map a local branch.

<details open>
<summary><b>Via your coding agent</b></summary>
<br>

A lot happens before a pull request is opened. Your agent can use the same renderer to help you understand any codebase or check its own changes before there is a pull request. It also helps you keep a clear picture of your system as it grows.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/agents.dark.svg">
    <img alt="Claude Code, Codex, Gemini CLI, Cursor, OpenCode and Copilot" src="docs/brand/agents.light.svg" width="720">
  </picture>
  <br>
</p>

Build the portable bundle, then install both skills with the bundle beside `pr-lens`:

```bash
pnpm bundle:offline
skills_dir=~/.agents/skills   # use ~/.omp/agent/skills for omp
mkdir -p "$skills_dir/pr-lens" "$skills_dir/eli5"
cp -r skills/pr-lens/. "$skills_dir/pr-lens/"
cp -r skills/eli5/. "$skills_dir/eli5/"
cp packages/cli/dist/pr-lens.mjs "$skills_dir/pr-lens/"
```

On omp, skip the copy: build the plugin and link it once.

```bash
pnpm bundle:omp
omp plugin link ./dist/pr-lens-omp
```

Start a new omp session in the repository you want to map, then run `/skill:pr-lens <what to map>` or `/skill:eli5 <what to explain>`; with skill commands turned off, ask in plain words. `link` registers the folder at user level, so a rebuild in place needs only a new session, while moving the folder needs a new link. A skill copied to `~/.omp/agent/skills/` under the same name hides the plugin's, so move the old copy out first. `omp plugin uninstall pr-lens-omp` removes the plugin and leaves the reports where they were written.

Then ask your coding agent something like:

> Map the change on this local branch with PR Lens and open the report.

The agent reads the local diff and writes the map file. It runs the bundle beside the skill to validate until the file passes every check, then renders with `--report` and opens the local `index.html`. If a map gets a name wrong, the skill teaches the agent to fix the config file `render` loads instead of editing the generated files. See [`packages/agent-skill`](packages/agent-skill) for more.

Want the agent to do the whole setup? Paste this:

```text
Set up PR Lens for me, locally. It maps how code changes touch the system and how data flows through it.

1. Build the local bundle with `pnpm bundle:offline` and make sure the `pr-lens` skill and `eli5` skill folders are in my local agent skill directory.

2. Map the change on this local branch with PR Lens.

3. Validate the document, render it with `--report`, and open the local index.html.

4. Do not fetch a package, open a hosted canvas, or ask for an account or API key.
```

</details>

<details>
<summary><b>As a workflow: the GitHub Action</b> · your CI · your key · one comment that stays the same</summary>
<br>

This posts the same comment from your own CI, mapped with your own model key. Save the key as a repository secret. The example below uses `GEMINI_API_KEY` because `provider` is Gemini by default. Then commit this file as `.github/workflows/pr-lens.yml`:

```yaml
name: PR Lens

on:
  pull_request:

permissions:
  contents: write # to publish the rendered SVGs
  pull-requests: write # to post the comment

concurrency: # one run per pull request; a push supersedes the last
  group: pr-lens-${{ github.event.pull_request.number }}
  cancel-in-progress: true

jobs:
  lens:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0 # the diff is between two commits, so both must be here
      - uses: coldteadotai/pr-lens/packages/action@v0
        with:
          api-key: ${{ secrets.GEMINI_API_KEY }}
```

You can use any model. `provider` can be `gemini` (the default), `openai`, or `openai-compatible` with a `base-url` and `model`. So the same workflow works with OpenRouter, DeepSeek or your own server. The key reaches the CLI through the environment, never on a command line. The diff goes only to the provider you pick. This comment stays the same after it is posted, because an Action can't remember anything between runs. That is why the checkboxes only work in the App. See [`packages/action`](packages/action) for providers, lenses, branding and the other inputs.

</details>

<details>
<summary><b>On GitLab: the CI/CD component</b> · your pipeline · your key · one comment that updates</summary>
<br>

GitLab CI can post the same maps on a merge request. Add two masked variables: your model key, and a project access token with the `api` scope. The token is what posts the comment. Then add the component:

```yaml
workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH

include:
  - component: gitlab.com/coldteadotai/pr-lens/pr-lens@0.1.0
```

The `workflow: rules` block must be in your own `.gitlab-ci.yml`. GitLab only runs merge request pipelines when that file asks for them, and rules inside an included component don't count. You need the access token because `CI_JOB_TOKEN` can't post comments. On GitLab.com, project access tokens need the Premium or Ultimate plan. On the Free plan, a personal access token with the `api` scope works too, but the comment shows your name instead of a bot's.

The SVGs are uploaded to the project as attachments. That way everyone who reads the merge request can see them, even people who can't open files in the repository. On a private project, there is a downside. Anyone who has the attachment link can see the map, even if they are not a member. The link can't be guessed, but it is the only thing that protects the image. If a project turns on **Require authentication to view media files**, the images won't load. Readers can still open the maps from the canvas link in the comment. See [`packages/gitlab-component`](packages/gitlab-component) for more.

</details>

<details>
<summary><b>On Bitbucket: the pipe</b> · your pipeline · your key · one comment that updates</summary>
<br>

On Bitbucket Pipelines, add the pipe under `pull-requests:`:

```yaml
clone:
  depth: full # the diff needs history back to the merge base

pipelines:
  pull-requests:
    "**":
      - step:
          name: PR Lens
          script:
            - pipe: docker://ghcr.io/coldteadotai/pr-lens-pipe:0.1.0
              variables:
                GEMINI_API_KEY: $GEMINI_API_KEY
                PR_LENS_TOKEN: $PR_LENS_TOKEN
```

A pipe only sees the variables its step gives it, so the step passes in two secured variables by name. The first is your model key. The second is a repository access token with the `pullrequest:write` and `repository:write` scopes. The `repository:write` scope lets the pipe save the maps to the repository's Downloads. Every Bitbucket plan has repository access tokens. Tokens for a whole workspace need Premium.

Bitbucket shows comments as plain Markdown. So the comment has no sections to open and close, and no light and dark pair. It shows the headline, the numbers, one map per lens, and then the zoomed-in views in order. Bitbucket never runs a pipeline for a pull request opened from a fork, so the pipe can't map those pull requests, no matter how you set it up. If your repository gets a lot of help from forks, use the hosted app. See [`packages/bitbucket-pipe`](packages/bitbucket-pipe) for more.

</details>

<details>
<summary><b>From the CLI</b> · every step on your computer, one at a time</summary>
<br>

The bundled CLI does everything the other options do, one step at a time, on your computer. No command below needs a remote or an account; only `analyze` talks to a model, and it can talk to one on localhost:

```bash
# The compatible provider needs a nonempty key even when the server ignores it.
export OPENAI_API_KEY=local

# Diff in, graph document out — measured against the local merge base, never fetched.
node packages/cli/dist/pr-lens.mjs analyze --base main \
  --provider openai-compatible --base-url http://127.0.0.1:11434/v1 --model qwen3-coder

# Light and dark SVGs plus one local report with every diagram and payload.
node packages/cli/dist/pr-lens.mjs render .pr-lens/graph.json --report

# Any PR Lens document, checked against the contract — every problem, not just the first.
node packages/cli/dist/pr-lens.mjs validate .pr-lens/graph.json pr-lens.yml

# A stored map of the system, worth committing, with a local-friendly map id.
node packages/cli/dist/pr-lens.mjs export .pr-lens/graph.json -o pr-lens.map.json
```

Everything goes in `.pr-lens/`, which the CLI adds to your `.gitignore`. Think of it as scratch space, because the CLI rebuilds those files from the diff at any time. The report prints a `file://` URL; open it in any browser. The only file worth committing is the map that `export` writes. Use `--out` if you want the files somewhere else.

To ask a cloud provider instead, choose it explicitly and export its key. See [`packages/cli`](packages/cli) for every command and the fix file.

</details>

<details>
<summary><b>In your terminal</b> · the map before the pull request exists</summary>
<br>

The maps don't need a pull request. Render them on your computer and look at the change before anyone else does:

```bash
export OPENAI_API_KEY=local
node packages/cli/dist/pr-lens.mjs analyze --base main \
  --provider openai-compatible --base-url http://127.0.0.1:11434/v1 --model qwen3-coder
node packages/cli/dist/pr-lens.mjs render .pr-lens/graph.json --report
open .pr-lens/*/index.html    # macOS; the report is a local file
```

This also helps when you review an agent's work. While you read the diff, the agent that wrote it can map it. With the skill installed, say "render this change with PR Lens and open the report". You get the map next to the diff, minutes before a pull request exists.

</details>

<br />

## Packages

| Package                                                  | What it is                                                                                                                |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| [`packages/schema`](packages/schema)                     | `@coldtea/pr-lens-schema`: the format every other part uses                                                               |
| [`packages/renderer`](packages/renderer)                 | `@coldtea/pr-lens-renderer`: turns a JSON graph into the moving light and dark SVGs on this page, the same way every time |
| [`packages/cli`](packages/cli)                           | `@coldtea/pr-lens-cli`: reads a diff with your own model key, maps it, and writes the comment                            |
| [`packages/action`](packages/action)                     | the GitHub Action: analyzes the change, publishes the maps, and posts one comment                                     |
| [`packages/gitlab-component`](packages/gitlab-component) | the GitLab CI/CD component: does the same on a merge request                                                              |
| [`packages/bitbucket-pipe`](packages/bitbucket-pipe)     | the Bitbucket pipe: does the same on a pull request                                                                       |
| [`packages/agent-skill`](packages/agent-skill)           | `@coldtea/pr-lens-agent-skill`: teaches a coding agent to map the change it just made                                    |

<br />

## Working in this repo

```bash
pnpm install
pnpm verify      # build, typecheck, test
```

You need Node 20.11 or newer and pnpm 10.

<br />

## Self-hosting the canvas

Start with [docs/canvas-api.md](docs/canvas-api.md).

<br />

## Community

Ask questions or share your maps on [Discord](https://discord.gg/sGDwjs8yHK). We post new releases and features on X at [@ColdteaAI](https://x.com/ColdteaAI).

<br />

## Contributing

Open an issue first. Wait for one of us to approve it before you or your agents write any code. We close pull requests that have no approved issue. Once your issue is approved, link to it from your pull request.

Commit under your own name only. Don't add a `Co-Authored-By` line for a model, a "Generated with" footer, or a session link. You can use an agent (we do too), but the commits are yours and you are fully responsible for them. Most tools add these lines unless you turn them off.

<br />

## Why we built this

[Reducing the cognitive load of reviewing PRs](https://www.coldtea.ai/blog/reducing-cognitive-load-ai-generated-prs)

<br />

## License

MIT © Coldtea
