import type {
  FileRef,
  Flow,
  FlowMessage,
  GraphDoc,
  Lens,
  PayloadSide,
  RenderAsset,
  RenderManifest,
  View,
} from "@coldtea/pr-lens-schema";
import { LENSES } from "@coldtea/pr-lens-schema";
import { PrLensCliError } from "./errors.js";

export const REPORT_NAME = "index.html";

/** The fields every rendered image shares, so view assets and the embed use one pair of helpers. */
type LocalAsset = Pick<RenderAsset, "id" | "path" | "width" | "height" | "theme">;

const LENS_HEADING: Record<Lens, string> = {
  architecture: "Architecture",
  "data-flow": "Data flow",
  "data-model": "Data model",
};

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (character) => HTML_ESCAPES[character] ?? character);

const assetPath = (asset: LocalAsset): string => {
  if (asset.path === undefined)
    throw new PrLensCliError("RENDER_FAILED", `the render named no file for asset '${asset.id}'`);
  return asset.path
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
};

const fileRef = (ref: FileRef): string => {
  const start = ref.startLine;
  const end = ref.endLine;
  const lines =
    start === undefined ? "" : end === undefined || end === start ? `:${start}` : `:${start}-${end}`;
  return `${ref.path}${lines}${ref.revision === "base" ? " (base)" : ""}`;
};

const fileList = (refs: readonly FileRef[], className: string): string =>
  refs.length === 0
    ? ""
    : `<ul class="${className}">${refs
        .map((ref) => `<li><code>${escapeHtml(fileRef(ref))}</code></li>`)
        .join("")}</ul>`;

const assetImage = (asset: LocalAsset, alt: string): string =>
  `<img src="${escapeHtml(assetPath(asset))}" alt="${escapeHtml(alt)}" width="${asset.width}" height="${asset.height}">`;

const assetLinks = (assets: readonly LocalAsset[]): string => {
  const themes = assets.map((asset) => asset.theme);
  const pair = themes.includes("light") && themes.includes("dark");
  return assets
    .map(
      (asset) =>
        `<a href="${escapeHtml(assetPath(asset))}">${pair ? `${asset.theme === "dark" ? "Dark" : "Light"} SVG` : "Open SVG"}</a>`,
    )
    .join('<span aria-hidden="true"> · </span>');
};

const assetFigure = (assets: readonly LocalAsset[], label: string): string => {
  const dark = assets.find((asset) => asset.theme === "dark");
  const light = assets.find((asset) => asset.theme === "light");
  const single = assets[0];

  const image =
    dark !== undefined && light !== undefined
      ? `<picture><source media="(prefers-color-scheme: dark)" srcset="${escapeHtml(assetPath(dark))}">${assetImage(light, label)}</picture>`
      : single === undefined
        ? ""
        : assetImage(single, label);

  return `<figure class="diagram">${image}<figcaption><span>${escapeHtml(label)}</span> ${assetLinks(assets)}</figcaption></figure>`;
};

const groupAssets = (manifest: RenderManifest): Map<string, RenderAsset[]> => {
  const groups = new Map<string, RenderAsset[]>();
  for (const asset of manifest.assets) {
    const key = asset.view ?? asset.lens;
    const found = groups.get(key);
    if (found === undefined) groups.set(key, [asset]);
    else found.push(asset);
  }
  return groups;
};

const hasAssets = (view: View, groups: ReadonlyMap<string, RenderAsset[]>): boolean =>
  groups.has(view.id) || view.children.some((child) => hasAssets(child, groups));

const renderView = (view: View, groups: ReadonlyMap<string, RenderAsset[]>): string => {
  if (!hasAssets(view, groups)) return "";

  const assets = groups.get(view.id) ?? [];
  const summary = view.summary === undefined ? "" : `<p class="muted">${escapeHtml(view.summary)}</p>`;
  const diagrams = assets.length === 0 ? "" : assetFigure(assets, view.title);
  const children = view.children.map((child) => renderView(child, groups)).join("");

  return `<details class="view"${view.defaultOpen ? " open" : ""}><summary>${escapeHtml(view.title)}</summary><div class="body">${summary}${diagrams}${children}</div></details>`;
};

const renderLens = (lens: Lens, assets: readonly RenderAsset[]): string =>
  `<section class="lens"><h2>${escapeHtml(LENS_HEADING[lens])}</h2>${assetFigure(assets, LENS_HEADING[lens])}</section>`;

const renderLensGroups = (groups: ReadonlyMap<string, RenderAsset[]>): string =>
  [...groups.entries()]
    .map(([key, assets]) => {
      const lens = LENSES.find((known) => known === key);
      return lens === undefined
        ? `<section class="lens"><h2>${escapeHtml(key)}</h2>${assetFigure(assets, key)}</section>`
        : renderLens(lens, assets);
    })
    .join("");

const renderWalkthrough = (graph: GraphDoc, manifest: RenderManifest): string => {
  const walkthrough = graph.walkthrough;
  if (walkthrough === undefined) return "";

  const assets = manifest.walkthrough;
  const embed = assets.length === 0 ? "" : assetFigure(assets, "Walkthrough");
  const note =
    assets.length === 0
      ? '<p class="muted">This render has no animated walkthrough image. The transcript carries the tour.</p>'
      : "";
  const steps = walkthrough.steps
    .map(
      (step, index) =>
        `<li><span class="step-number">${index + 1}</span><div><h3>${escapeHtml(step.heading)}</h3><p>${escapeHtml(step.body)}</p>${step.detail === undefined ? "" : `<p class="muted">${escapeHtml(step.detail.text)}</p>`}</div></li>`,
    )
    .join("");

  return `<section class="walkthrough"><h2>Walkthrough</h2>${note}${embed}<ol class="steps">${steps}</ol></section>`;
};

const jsonBlock = (label: string, value: unknown): string =>
  `<p class="label">${escapeHtml(label)}</p><pre><code>${escapeHtml(JSON.stringify(value, null, 2) ?? "null")}</code></pre>`;

const renderPayloadSide = (name: string, side: PayloadSide): string => {
  const shape = side.shape === undefined ? "" : `<pre class="shape"><code>${escapeHtml(side.shape)}</code></pre>`;
  const source =
    side.source === undefined
      ? ""
      : `<p class="muted">Source: <code>${escapeHtml(fileRef(side.source))}</code></p>`;
  const before = side.before === undefined ? "" : jsonBlock("Before", side.before);
  const sample = side.sample === undefined ? "" : jsonBlock(side.before === undefined ? "Sample" : "After", side.sample);
  const changed =
    side.changedPaths.length === 0
      ? ""
      : `<p class="label">Changed paths</p><ul class="paths">${side.changedPaths
          .map((path) => `<li><code>${escapeHtml(path)}</code></li>`)
          .join("")}</ul>`;

  return `<section class="payload-side"><h4>${escapeHtml(name)} · <code>${escapeHtml(side.type)}</code></h4>${shape}${source}${before}${sample}${changed}</section>`;
};

const renderPayload = (message: FlowMessage): string => {
  const payload = message.payload;
  if (payload === undefined) return "";
  const request = payload.request === undefined ? "" : renderPayloadSide("Request", payload.request);
  const response = payload.response === undefined ? "" : renderPayloadSide("Response", payload.response);
  return `<div class="payload">${request}${response}</div>`;
};

const renderMessage = (message: FlowMessage, index: number): string => {
  if (message.note === undefined && message.files.length === 0 && message.payload === undefined) return "";

  const note = message.note === undefined ? "" : `<p class="note">${escapeHtml(message.note)}</p>`;
  const files = fileList(message.files, "files");
  return `<details class="step"><summary>Step ${index + 1} · ${escapeHtml(message.label)}</summary><div class="body"><p class="muted"><code>${escapeHtml(message.from)}</code> → <code>${escapeHtml(message.to)}</code> · ${escapeHtml(message.kind)} · ${escapeHtml(message.delta)}</p>${note}${files}${renderPayload(message)}</div></details>`;
};

const renderFlow = (flow: Flow): string => {
  const messages = flow.messages.map(renderMessage).join("");
  if (messages === "") return "";

  return `<details class="flow"><summary>${escapeHtml(flow.title)}<span class="muted">${flow.messages.length} ${flow.messages.length === 1 ? "step" : "steps"}</span></summary><div class="body"><p class="muted">${escapeHtml(flow.id)}</p>${messages}</div></details>`;
};

const renderFlows = (graph: GraphDoc): string => {
  const flows = graph.flows.map(renderFlow).join("");
  return flows === "" ? "" : `<section class="flows"><h2>Flow details</h2>${flows}</section>`;
};

const STYLE = `
:root {
  color-scheme: light dark;
  --fg: #1f2328;
  --muted: #59636e;
  --border: #d1d9e0;
  --surface: #f6f8fa;
  --accent: #0969da;
  --bg: #ffffff;
}
@media (prefers-color-scheme: dark) {
  :root {
    --fg: #e6edf3;
    --muted: #9198a1;
    --border: #3d444d;
    --surface: #151b23;
    --accent: #4493f8;
    --bg: #0d1117;
  }
}
* { box-sizing: border-box; }
body {
  margin: 0;
  background: var(--bg);
  color: var(--fg);
  font: 16px/1.55 system-ui, -apple-system, "Segoe UI", sans-serif;
}
main { max-width: 80rem; margin: 0 auto; padding: 2rem 1.25rem 5rem; }
header { margin-bottom: 2rem; }
h1 { font-size: 2rem; line-height: 1.2; margin: 0 0 0.75rem; }
h2 { font-size: 1.35rem; line-height: 1.3; margin: 2rem 0 0.75rem; }
h3 { font-size: 1rem; margin: 0 0 0.25rem; }
h4 { font-size: 0.95rem; margin: 1.25rem 0 0.5rem; }
p { margin: 0.5rem 0; }
a { color: var(--accent); }
a:focus-visible, summary:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 3px; }
code { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 0.9em; }
.muted { color: var(--muted); }
.files, .paths { padding-left: 1.25rem; margin: 0.5rem 0; overflow-wrap: anywhere; }
.diagram { margin: 1rem 0 1.5rem; }
.diagram img { display: block; width: 100%; height: auto; border: 1px solid var(--border); border-radius: 8px; background: var(--surface); }
figcaption { display: flex; flex-wrap: wrap; gap: 0.5rem; justify-content: space-between; margin-top: 0.5rem; color: var(--muted); font-size: 0.9rem; }
details { border: 1px solid var(--border); border-radius: 8px; margin: 0.9rem 0; background: var(--surface); }
summary { cursor: pointer; padding: 0.8rem 1rem; font-weight: 600; display: flex; flex-wrap: wrap; gap: 0.5rem; justify-content: space-between; }
summary .muted { font-weight: 400; font-size: 0.85rem; }
details .body { padding: 0 1rem 0.75rem; }
details details { background: var(--bg); }
.walkthrough .diagram { margin-top: 1rem; }
.steps { list-style: none; padding: 0; margin: 1rem 0; display: grid; gap: 0.75rem; }
.steps li { display: grid; grid-template-columns: 2rem 1fr; gap: 0.75rem; padding: 0.9rem 1rem; border: 1px solid var(--border); border-radius: 8px; background: var(--surface); }
.step-number { display: grid; place-items: center; align-self: start; width: 2rem; height: 2rem; border-radius: 50%; background: var(--bg); border: 1px solid var(--border); color: var(--muted); font-size: 0.85rem; }
pre { overflow: auto; margin: 0.35rem 0 0.9rem; padding: 0.85rem; border: 1px solid var(--border); border-radius: 6px; background: var(--bg); }
pre.shape { white-space: pre-wrap; overflow-wrap: anywhere; }
.payload-side { border-top: 1px solid var(--border); margin-top: 1rem; padding-top: 0.25rem; }
.payload-side:first-child { border-top: 0; margin-top: 0; padding-top: 0; }
.label { margin: 0.75rem 0 0.15rem; color: var(--muted); font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.04em; }
@media (max-width: 640px) {
  main { padding: 1.25rem 0.9rem 4rem; }
  h1 { font-size: 1.55rem; }
  .steps li { grid-template-columns: 1.75rem 1fr; }
}
`;

/**
 * One page that opens from disk: the diagrams already rendered, the
 * walkthrough, and the sample traffic the comment does not carry.
 *
 * No script, no server, no remote asset. The SVGs stay separate files so the
 * full-size links keep working, and every path here is a sibling filename the
 * manifest generated.
 */
export const renderReport = (graph: GraphDoc, manifest: RenderManifest): string => {
  const groups = groupAssets(manifest);
  const diagrams =
    graph.views.length > 0
      ? graph.views.map((view) => renderView(view, groups)).join("")
      : renderLensGroups(groups);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self' file:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>${escapeHtml(graph.title)} — PR Lens</title>
<style>${STYLE}</style>
</head>
<body>
<main>
<header>
<h1>${escapeHtml(graph.title)}</h1>
${graph.summary === undefined ? "" : `<p>${escapeHtml(graph.summary)}</p>`}
<p class="muted"><a href="drawn.graph.json">drawn.graph.json</a> · <a href="manifest.json">manifest.json</a></p>
</header>
${renderWalkthrough(graph, manifest)}
<section class="diagrams">
<h2>Diagrams</h2>
${diagrams}
</section>
${renderFlows(graph)}
</main>
</body>
</html>
`;
};
