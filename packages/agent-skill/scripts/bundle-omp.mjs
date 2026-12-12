/**
 * Packs both skills and the single-file CLI into `dist/pr-lens-omp`, one
 * directory `omp plugin link` installs as a local plugin. Run it through
 * `pnpm bundle:omp`, which builds the bundle copied here first.
 *
 * Files are overwritten in place, never deleted with the directory, so a
 * directory already linked into omp keeps working after a rebuild.
 */
import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = fileURLToPath(new URL("../../../", import.meta.url));
const pluginRoot = join(repoRoot, "dist", "pr-lens-omp");

const files = [
  ["skills/pr-lens/SKILL.md", "skills/pr-lens/SKILL.md"],
  ["skills/pr-lens/LICENSE", "skills/pr-lens/LICENSE"],
  ["skills/eli5/SKILL.md", "skills/eli5/SKILL.md"],
  ["packages/cli/dist/pr-lens.mjs", "skills/pr-lens/pr-lens.mjs"],
];

for (const [from, to] of files) {
  const destination = join(pluginRoot, to);
  await mkdir(dirname(destination), { recursive: true });
  await cp(join(repoRoot, from), destination);
}

const cli = JSON.parse(
  await readFile(join(repoRoot, "packages", "cli", "package.json"), "utf8"),
);

await writeFile(
  join(pluginRoot, "package.json"),
  `${JSON.stringify(
    {
      name: "pr-lens-omp",
      version: cli.version,
      private: true,
      description: "Local PR Lens reports in omp",
      license: "MIT",
      engines: { node: ">=20.11" },
      omp: {},
    },
    null,
    2,
  )}\n`,
  "utf8",
);

console.log(
  `Packed ${relative(repoRoot, pluginRoot)}\n  omp plugin link ./${relative(repoRoot, pluginRoot)}`,
);
