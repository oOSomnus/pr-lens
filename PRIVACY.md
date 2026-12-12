# Privacy

The local workflow in this repository runs on your machine and reports nothing to us. The SVGs, the manifest and the `--report` page are written to the output directory: `.pr-lens/<title>/` by default, or wherever `--out` points, which may be outside the checkout. No page, diagram, payload or source file is uploaded.

`analyze` is the only local command that can send anything. It sends the repository name, the base and head commits with their refs, the changed file list and the diff to the model endpoint you choose, with the key from that provider's environment variable. The default provider is Gemini, so with no `--provider` and no `--base-url` the request goes to Google's Gemini API. Point it at a server on the same machine and the diff stays on the machine. `validate`, `render`, `export` and the local report make no network request.

The optional hosted parts of PR Lens, the GitHub App, prlens.dev and the canvases `pr-lens canvas push` publishes there, are covered by the privacy policy and terms on the site:

- [Privacy policy](https://prlens.dev/privacy): what is received, where it is kept, who can read it, how to have it deleted, and the sub-processors with their regions.
- [Terms of service](https://prlens.dev/terms)

Questions, deletion requests and data processing agreements go to hello@coldtea.ai.
