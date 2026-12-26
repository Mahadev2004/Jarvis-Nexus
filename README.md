# JARVIS · Nexus

[Nexus live](https://jarvis-nexus.clymber-lab.workers.dev) — Search papers, organise sources, connect ideas by tag and import lab snapshots.

Launch with “Jarvis, open Nexus” or visit directly. Educational models use simplified assumptions and illustrative scales. The notebook saves browser-local snapshots. Export JSON before clearing browser data. Separate domains do not share storage. Import exports explicitly in Nexus.
Paper search sends submitted queries to Crossref. Notes and file imports stay local.

## Development
Edit template.html for the interface and model.js for the interactive tools. Run `node build.mjs` with Node 22+, then `node --check worker.mjs`. Use `npx wrangler dev` for a preview and `npx wrangler deploy` from the intended Cloudflare account to publish. The Worker serves a self-contained page. Computation runs in the browser.
