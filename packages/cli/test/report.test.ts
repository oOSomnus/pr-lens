import { SCHEMA_VERSION, parseRenderManifest } from "@coldtea/pr-lens-schema";
import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { afterEach, expect, test } from "vitest";
import { run } from "../src/cli.js";
import type { Terminal } from "../src/terminal.js";

const GOLDEN = fileURLToPath(new URL("../../schema/examples/payload.graph.json", import.meta.url));
const roots: string[] = [];

const directory = async (): Promise<string> => {
  const root = await mkdtemp(join(tmpdir(), "pr-lens-report-"));
  roots.push(root);
  return root;
};

const invoke = async (...args: string[]): Promise<{ out: string[]; err: string[] }> => {
  const out: string[] = [];
  const err: string[] = [];
  const terminal: Terminal = { out: (line) => out.push(line), err: (line) => err.push(line) };
  expect(await run(args, terminal, {})).toBe(0);
  return { out, err };
};

afterEach(async () => {
  await Promise.all(roots.splice(0).map((root) => rm(root, { recursive: true, force: true })));
});

test("--report writes one local page with both themes, nested views, the walkthrough and the payloads", async () => {
  const root = await directory();
  const { out, err } = await invoke("render", GOLDEN, "--report", "--no-config", "--out", root);

  expect(err).toEqual([]);
  expect(out.join("\n")).toContain(`Report: ${pathToFileURL(join(root, "index.html")).href}`);

  const html = await readFile(join(root, "index.html"), "utf8");
  const manifest = parseRenderManifest(JSON.parse(await readFile(join(root, "manifest.json"), "utf8")));

  expect(html).toContain("Architecture — blast radius");
  expect(html).toContain("The new batch path");
  expect(html).toContain("Walkthrough");
  expect(html).toContain("Postmark now gets 500 emails per call");
  expect(html).toContain("BroadcastJob");
  expect(html).toContain("WriteResult");
  expect(html).toContain("&lt;html&gt;…");
  expect(html).not.toContain("<html>…");

  for (const asset of manifest.assets) expect(html).toContain(asset.path ?? "");
  for (const asset of manifest.walkthrough) expect(html).toContain(asset.path ?? "");
});

test("a neutral report keeps the transcript and inserts no walkthrough image", async () => {
  const root = await directory();
  await invoke("render", GOLDEN, "--report", "--theme", "neutral", "--no-config", "--out", root);

  const html = await readFile(join(root, "index.html"), "utf8");
  const manifest = parseRenderManifest(JSON.parse(await readFile(join(root, "manifest.json"), "utf8")));

  expect(manifest.walkthrough).toEqual([]);
  expect(html).toContain("Walkthrough");
  expect(html).toContain("Postmark now gets 500 emails per call");
  expect(html).toContain("This render has no animated walkthrough image");
  expect(html).not.toContain("walkthrough-light-");
  expect(html).not.toContain("walkthrough-dark-");
  expect(html).not.toContain("<picture>");
});

test("a correction that empties a view removes it from the report and the manifest alike", async () => {
  const root = await directory();
  const config = join(root, "pr-lens.yml");
  await writeFile(
    config,
    `schemaVersion: ${SCHEMA_VERSION}
map:
  exclude:
    - "id:process-broadcast"
    - "id:send-single-email"
`,
    "utf8",
  );

  await invoke("render", GOLDEN, "--report", "--config", config, "--out", root);

  const html = await readFile(join(root, "index.html"), "utf8");
  const manifest = parseRenderManifest(JSON.parse(await readFile(join(root, "manifest.json"), "utf8")));

  expect(manifest.assets.some((asset) => asset.view === "retired-path")).toBe(false);
  expect(html).not.toContain("What was retired");
});

test("graph text and payload values are escaped, never interpreted", async () => {
  const root = await directory();
  const source = join(root, "graph.json");
  const document = JSON.parse(await readFile(GOLDEN, "utf8"));
  document.title = "Broadcast <b>with tags</b>";
  await writeFile(source, JSON.stringify(document), "utf8");

  await invoke("render", source, "--report", "--no-config", "--out", root);

  const html = await readFile(join(root, "index.html"), "utf8");
  expect(html).toContain("Broadcast &lt;b&gt;with tags&lt;/b&gt;");
  expect(html).not.toContain("Broadcast <b>with tags</b>");
  expect(html).toContain("&lt;html&gt;…");
});

test("render writes no page unless asked", async () => {
  const root = await directory();
  await invoke("render", GOLDEN, "--no-config", "--out", root);

  expect(await readdir(root)).not.toContain("index.html");
});
