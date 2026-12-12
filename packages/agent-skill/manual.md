# PR Lens

PR Lens turns a code change or a codebase into one JSON document and draws it as self-contained animated SVGs. Everything runs on the machine reading the checkout: no account, no remote, no hosted service.

The commands below use `$PR_LENS`, the absolute path to the portable bundle. Set it to the `pr-lens.mjs` beside the installed skill, or to the checkout's bundle:

```bash
PR_LENS="$HOME/.agents/skills/pr-lens/pr-lens.mjs"   # or ~/.omp/agent/skills/pr-lens/pr-lens.mjs
```

If a `pr-lens` binary is already on `PATH`, it can replace `node "$PR_LENS"`. Neither form fetches anything.

## Operating manual

The diagram lands in a local report, so `payload`, the sample request and response on a flow step, is written with everything else.

1. **Read the local diff.** In the **target** checkout, compare the base ref the user named with the head (default `HEAD`). If no base was named, use `main` when `refs/heads/main` resolves locally, otherwise `master`. If neither does, ask which local base to compare. Never fetch, never contact a remote and never guess a remote branch.

   ```bash
   GIT_NO_LAZY_FETCH=1 GIT_ALLOW_PROTOCOL='' GIT_TERMINAL_PROMPT=0 \
     git rev-parse --verify --end-of-options "<ref>^{commit}"
   ```

   Diff from the merge base, not from the tip of the base branch:

   ```bash
   base=$(GIT_NO_LAZY_FETCH=1 GIT_ALLOW_PROTOCOL='' GIT_TERMINAL_PROMPT=0 \
     git merge-base <base-sha> <head-sha>)
   GIT_NO_LAZY_FETCH=1 GIT_ALLOW_PROTOCOL='' GIT_TERMINAL_PROMPT=0 \
     git diff --no-ext-diff --no-textconv --submodule=short --find-renames \
     "$base" <head-sha> --
   ```

   If the base is absent, unusable or produces no change, say so and ask which available local base to compare. Do not claim a diff was drawn. For a map of the code rather than a change, read the code and use the same `HEAD` sha for both ends.

2. **Write the document** to `.pr-lens/graph.json`, following `references/graph-document.md`. `references/example.graph.json` is a valid reference with three lanes, all four delta states, a hero edge, a seven-step flow, a nested drill-down tree and a five-step walkthrough. Read it before you write your first one.

   Use local provenance. The repository has no owner or forge host:

   ```json
   "provenance": {
     "repo": { "kind": "local", "name": "<checkout directory name>" },
     "base": { "sha": "<full base sha>", "ref": "<base branch>" },
     "head": { "sha": "<full head sha>", "ref": "<head branch>" }
   }
   ```

   The name is the checkout directory name, 1 to 128 characters. Use `local` when that name is empty. File refs stay repository-relative. Give every flow step that moves data a `payload`; "Sample traffic on a flow step" below says what goes in one. A change that touches a migration, an ORM model or a schema file also gets a `dataModel` under the `data-model` lens.

3. **Validate, and fix.**

   ```bash
   node "$PR_LENS" validate .pr-lens/graph.json
   ```

   Fix every failure and run it again. Do not render an invalid document; do not "work around" a failure by deleting the element it names.

4. **Render the local report.**

   ```bash
   node "$PR_LENS" render .pr-lens/graph.json --report
   ```

   This writes the light and dark SVGs, `manifest.json`, `drawn.graph.json` and `index.html` into `.pr-lens/<title>/`. The render prints the report path. Open that `file://` URL in a local browser when the host has one; otherwise give the user the path and say it was not opened.

   The report shows every diagram, the walkthrough, and the flow details with payloads. Plain `render` without `--report` writes only the stills. Use `--theme neutral` for one self-contained image per view; the report keeps the transcript and inserts no walkthrough image. Use `--theme light` or `--theme dark` for one half of the pair.

   For a follow-up, edit the document, validate it, render `--report` again and reload the page. The directory is reused while the title stays the same. The CLI adds `.pr-lens/` to the repository's `.gitignore`; none of the output belongs in a commit.

5. **Fix the map with corrections, not by editing generated output.** The generated document is rebuilt on every run. Put corrections in the file `render` loads: `.github/pr-lens.yml` or `.gitlab/pr-lens.yml` when one exists, otherwise root `pr-lens.yml`. Discovery takes the first file and does not merge them, so pass `--config pr-lens.yml` to use the root file anyway. `references/config.md` has the format.

If a model is already running locally on an OpenAI-compatible endpoint, `node "$PR_LENS" analyze --base <ref> --provider openai-compatible --base-url http://127.0.0.1:<port>/v1 --model <name>` can fill steps 1 and 2. It sends the diff to that endpoint and nothing else. The command still needs a nonempty key in `OPENAI_API_KEY`, even when the server does not check it: set it to a placeholder such as `local`. Skip it when no local model is running.

## What makes a document worth reading

- **Include what did not change.** A diagram of only the changed nodes says nothing about blast radius. The unchanged neighbours a change touches are the context; mark them `delta: "unchanged"`.
- **Lanes are the reader's mental model** (a runtime, a tier, a boundary), not the folder tree.
- **One hero edge**, two at the outside: the connection the change is really about.
- **Add a flow only when there is a sequence** worth animating. One good flow beats three thin ones.
- **Attach file refs**: they become the permalinks a reviewer clicks.
- **There is no findings lens.** PR Lens is the comprehension layer, not another review bot. There is no field for a bug, a risk or a security note, and a document that invents one is rejected rather than trimmed.

## Choosing architecture views

Treat architecture views as a C4-inspired decision tree, not a checklist. One useful view is enough for a small change. Start with system context when the change affects a user, an external system or a system boundary. Use a container view for the affected applications, services, jobs, data stores and runtimes. Add a component child only when an affected container's internals matter. Do not add code-level views by default.

Every child moves down one level and covers a materially narrower scope. Skip empty, repetitive or speculative levels, and do not infer architecture from folder names alone. Two views should not carry substantially the same nodes and edges. Keep the unchanged direct neighbours that explain blast radius.

Keep data-flow views as separate roots rather than nesting them in the architecture tree. Set `defaultOpen: true` on the highest useful architecture view. Lower levels should normally keep the default, `false`.

Scope a child view by its nodes and edges, and leave `lanes` out. A lane in a scope draws every node in that lane, wanted or not, and the lanes your nodes sit in are drawn anyway.

## Writing a walkthrough

A walkthrough is a short guided tour of the diagrams. It has two to twelve steps. Each step shows one diagram, points at one part of it, and says a few words about it. The local report shows the tour as one animated image, with the step list below it.

The contract leaves a walkthrough optional. Write one anyway for anything that is not trivial: more than one diagram, a diagram with several changed parts, or any flow. Skip it only when the document is one small diagram whose single step would just repeat the title.

Aim for three to nine steps.

A walkthrough is the fastest read of a change. Each step is one change: something added, changed, removed or moved, in the order a reviewer needs it. A step is never a description of the diagram.

What counts as a step: a behaviour change, an API change, an architecture change, a data-flow change, or an addition. Unchanged parts appear only where a step needs them to make sense. The headline change is step one. The last step is the last real change, staged and focused like every other, such as the old path going away or the one thing a person now sees. Do not end on a recap of everything touched. The reader already saw the whole picture when the report opened.

```json
"walkthrough": {
  "steps": [
    {
      "id": "four-batch-calls",
      "heading": "Postmark now gets 500 emails per call",
      "body": "One call per batch, and Postmark answers with a result for each message.",
      "stage": { "kind": "flow", "flow": "send-pipeline" },
      "focus": { "kind": "selection", "messages": ["batch-post", "batch-results"] },
      "detail": {
        "text": "sendBroadcastBulk posts each batch to Postmark and reads the results back.",
        "cites": [
          { "text": "sendBroadcastBulk", "ref": { "kind": "node", "node": "send-broadcast-bulk" } },
          { "text": "posts each batch", "ref": { "kind": "message", "flow": "send-pipeline", "message": "batch-post" } },
          { "text": "Postmark", "ref": { "kind": "node", "node": "postmark" } }
        ]
      }
    },
    {
      "id": "old-path-goes-dark",
      "heading": "processBroadcast and sendSingleEmail removed",
      "body": "sendBroadcastBulk does their job for whole batches.",
      "stage": { "kind": "view", "view": "retired-path" },
      "focus": { "kind": "selection", "nodes": ["process-broadcast", "send-single-email"] }
    }
  ]
}
```

Each step has:

- `heading`: the thing and what happened to it, up to 48 characters, in sentence case. Build it from change words: added, removed, replaced, now, moved, split. If a heading could have been true before this change, it is not a change heading.
- `body`: one line under the heading, up to 140 characters, on what the change means for behaviour: what happens now that did not before, or what stops happening, with the numbers when they matter. Not a restatement of the heading, and not a description of the code. A heading with no body reads as unfinished, so the body is required.
- `stage`: which diagram to show. A document can have several diagrams: its views (the drill-down diagrams) and its flows (the sequence diagrams). `{ "kind": "view", "view": "overview" }` shows the view called `overview`. `{ "kind": "flow", "flow": "send-pipeline" }` shows the flow called `send-pipeline`. Leave `stage` out and the step uses the diagram the reader is already on. Stage each step on the smallest diagram that draws what it names, usually a child view or a flow.
- `focus`: what to zoom in on inside that diagram. `{ "kind": "all" }`, the default, means the whole diagram. A selection means "just these things": name nodes, edges or flow steps (`messages`) by id, and the camera zooms to them while everything else dims. Give every step a selection on what its change touched, so the veil lights the change. See "Lighting one change" below for how much one step can name.
- `detail`: optional. A second sentence under the body, with links into the diagram. See "Links under a step" below.

Write every word for a smart twelve-year-old: short common words, one idea per line, active voice, things named as the diagram names them, numbers as digits. If a line needs a second read, rewrite it. Words like leverages, orchestrates, asynchronous pipeline and fan-out never belong in a step. This holds in whatever language the document is written in.

The same three steps, written well and written badly. Heading first, then the body after the slash:

| Write this | Not this |
| -------- | -------- |
| Route now queues the job instead of sending / The API call finishes at once. A worker sends the mail later. | Broadcast fan-out moves behind the queue / The API route now enqueues broadcast jobs for asynchronous batch processing instead of sending emails inline. |
| Postmark now gets 500 emails per call / One call per batch instead of one call per person. | Batched delivery replaces single sends / The worker leverages the shared library to send emails in chunks of 500 via Postmark's batch endpoint. |
| processBroadcast and sendSingleEmail removed / sendBroadcastBulk does their job for whole batches. | Single send functions are retired / sendBroadcastBulk replaces processBroadcast and sendSingleEmail to handle bulk deliveries in chunks. |

### Lighting one change

The walkthrough cuts one box around everything a focus names and lights every card inside that box, named or not. Two things far apart light everything between them, and the reader can no longer tell what the step is about. How much a focus can name depends on the diagram under it:

- On a view that draws four cards or fewer, up to three nodes and the edges between them.
- On a bigger view, one node.
- On a flow, up to three flow steps that follow one another. Steps with a gap between them light the steps in the gap.

Count a view's cards before you name a second node: the nodes its scope names, plus both ends of every edge it names. When a step is about two or three nodes (one replacing another, a pair removed together) and its view draws five or more, add a child view of only them and stage the step there, or focus the flow step between them. Name an edge only when the edge is itself the change. Never name a lane in a focus, because it lights every card in that lane.

When a change needs more than one focus can hold, split it into steps, each with its own heading, body and focus. A step that names a page, its route and two services the route calls lights half the diagram. Write one step on the page, one on the route, and one on the flow step that matters.

### Links under a step

The body has no links. To let the reader jump to a part of the diagram, add a `detail` under the body.

A detail is one or two sentences, up to 240 characters. It says which parts do what the body describes, and it uses the names on the diagram. Its `cites` turn words in that sentence into links.

- A cite's `text` is copied letter for letter from the detail's `text`.
- A cite's `ref` says where the link goes. A node is `{ "kind": "node", "node": "postmark" }`. A flow step is `{ "kind": "message", "flow": "send-pipeline", "message": "batch-post" }`. A whole diagram is `{ "kind": "view", "view": "overview" }` or `{ "kind": "flow", "flow": "send-pipeline" }`.
- List the cites in the order the sentence says them. Two cites cannot use the same words. A detail has one to eight cites.
- Copy every id from the document. Never make one up.

Keep cites on elements the document declares. The local report shows the detail text; a surface that renders the walkthrough uses the cites as links.

Leave the detail off any step where it would only say the body again.

Keep consecutive steps on the same stage together. Every change of stage flies the camera across the diagram, so a tour that alternates between two diagrams spends its time travelling.

The validator checks:

- Every id you name exists in the document. A flow step you name must belong to the flow the stage shows, because flow step ids are only unique inside their own flow.
- `messages` needs a stage that shows a flow. Leave it out when the stage is an architecture view.
- Step ids are unique within the walkthrough. Two steps minimum, twelve maximum.
- Every cite's words are in its detail's `text`, in the order the cites are listed. The node, flow step, view or flow it points to exists in the document.
- A stored map never carries a walkthrough. A map describes the system; a walkthrough tells the story of one change.

The field arrived with contract 0.1.1. A CLI older than 0.4.0 does not know it and rejects the whole document as an invented field, so validate with a current one. `detail` is newer still. If `validate` rejects it as an unknown field, the CLI is out of date.

## Sample traffic on a flow step

A flow step can carry a `payload`: what travels on it. The local report draws it under the step in Flow details. Nothing in the static SVG changes. Add it to a step that moves data: a request body, a job record, a query, a result. Leave it off a step that only signals, such as a trigger with nothing attached.

```json
{
  "id": "batch-post",
  "from": "send-broadcast-bulk",
  "to": "postmark",
  "label": "POST /email/batch",
  "kind": "sync",
  "delta": "added",
  "repeat": 4,
  "payload": {
    "request": {
      "type": "EmailBatch[500]",
      "shape": "Email[]  // max 500\nEmail = { From: string; To: string; Subject: string; HtmlBody: string; MessageStream: \"broadcast\"; Metadata: { campaignId: string; batchId: string } }",
      "sample": [
        {
          "From": "news@example.com",
          "To": "ada@example.com",
          "Subject": "The batching issue, fixed",
          "HtmlBody": "<!doctype html><html><body>…",
          "MessageStream": "broadcast",
          "Metadata": { "campaignId": "cmp_0001", "batchId": "b_0001" }
        }
      ],
      "before": [
        {
          "From": "news@example.com",
          "To": "ada@example.com",
          "Subject": "The batching issue, fixed",
          "HtmlBody": "<!doctype html><html><body>…",
          "Metadata": { "campaignId": "cmp_0001" }
        }
      ],
      "source": { "path": "tests/fixtures/postmark-batch.json" }
    },
    "response": {
      "type": "BatchResult[500]",
      "shape": "SendResult[]  // one per Email, same order",
      "sample": [{ "ErrorCode": 0, "Message": "OK", "To": "ada@example.com", "MessageID": "b7fa5c1e-…" }]
    }
  }
}
```

A payload has a `request` side, a `response` side, or both. Each side has:

- `type`: the name a reader of the code would recognise. Put the count in it when the step carries a collection: `EmailBatch[500]`, not `EmailBatch`. Write `{ "type": "void" }` for a side that carries nothing, such as the answer to a fire and forget call.
- `shape`: the type signature as text, taken from the code's own types. Up to 2048 bytes.
- `sample`: one exemplar instance after the change, written inline as JSON. It is a JSON value, not a JSON string: `"sample": [{ "To": "ada@example.com" }]`, never `"sample": "[{\"To\": ...}]"`. A string here is rejected. Every key once, one element in any array, long strings cut with an ellipsis. At most 8 levels deep and 4096 bytes once serialised. The parser refuses a sample over either cap rather than trimming it.
- `before`: the same exemplar as it was before the change, when it differs. Same rules as `sample`, and it needs a `sample` to differ from.
- `source`: the fixture or type the shape and sample came from, as a file reference. It becomes the permalink.

Use placeholder values: `ada@example.com`, `cmp_0001`. Never copy a value from a fixture that could belong to a real person or unlock something, even in test data.

Do not write `changedPaths`. The paths that differ between `before` and `sample` are worked out when the document is stored. A list you write is discarded.

The field arrived with contract 0.2.0. A CLI built before it rejects the whole document as an invented field, so validate with a current one.

## What the validator will catch

Read `references/graph-document.md` before writing. The four failures that account for nearly everything:

| Code                         | What you did                                                         |
| ---------------------------- | -------------------------------------------------------------------- |
| `BROKEN_REFERENCE`           | an edge, a flow step, a view or a walkthrough step names an id you never declared |
| `INVALID_DOCUMENT`           | an invented field; the schemas are strict, unknown keys are rejected |
| `DUPLICATE_ID`               | two nodes, edges or views sharing an id                              |
| `UNSUPPORTED_SCHEMA_VERSION` | `schemaVersion` is not the contract version installed                |

Seven rules cannot be expressed in JSON Schema and are checked only by the parser, so structured output alone does not make a document valid: referential integrity, a line range that ends before it starts, a `self` message whose endpoints disagree, a patch whose two commits are the same, more views than a render manifest could describe, a walkthrough step focusing flow steps the diagram on its stage does not draw, and sample traffic past its depth or byte caps. Always validate.

## Fixing a map instead of writing one

When someone says the diagram is wrong (a node is misnamed, a folder should not be on it, something sits in the wrong lane), do not edit the generated document. It is regenerated on every run. Write the correction into the file `render` loads: `.github/pr-lens.yml` or `.gitlab/pr-lens.yml` when the repository has one, otherwise `pr-lens.yml` at the root. Discovery takes the first file and ignores the rest, so a root file next to an existing platform file changes nothing; pass `--config pr-lens.yml` to use it anyway.

```yaml
schemaVersion: 0.3.1
map:
  rename:
    - match: functions/src/broadcast/sendBroadcastBulk.ts
      to: Broadcast sender
  exclude:
    - "**/*.test.ts"
  lane:
    - match: packages/broadcast-lib/**
      lane: functions
```

`references/config.md` has the full format and the recipes. Validate the file `render` will load, by its path: `node "$PR_LENS" validate .github/pr-lens.yml`, or swap in `pr-lens.yml` when the repository has no platform file.

A `match` beginning with `id:` addresses one node exactly; anything else is a path glob matched against a node's file paths. Prefer the glob, because it keeps holding when the next run names the node differently. A lane pin may name a lane the document never declared: the band is created, and takes the id for its label, so give it one a reader would want to see.

`render` says so when a correction matched nothing, which is how a config that has drifted, because the file it named moved or was deleted, becomes visible instead of quietly doing nothing.

## Reference pages

`node "$PR_LENS" skill references` prints all three pages below. Each page starts with a heading that holds its name, so you can find the one this manual points you to.

|                                 |                                                                                    |
| ------------------------------- | ---------------------------------------------------------------------------------- |
| `references/graph-document.md`  | the document, field by field: enums, limits, and where documents actually go wrong |
| `references/config.md`          | `.github/pr-lens.yml`, the correction overlay, in full                             |
| `references/example.graph.json` | one complete document that validates, to read and to copy the shape of             |

The worked example is embedded in the local CLI, and `node "$PR_LENS" skill references` prints it. Nothing here needs a fetch.
