# JARVIS · Nexus

[Nexus live](https://jarvis-nexus.clymber-lab.workers.dev) — Search papers, organise sources, connect ideas by tag and import lab snapshots.

Launch with [JARVIS](https://github.com/Mahadev2004/Jarvis-Ai-Model#hosted-workspaces) in Vision or Classic to control the active view from the desktop. Direct URLs also work independently.

## Controls

Use **Controls** to type a command or **Speak** to dictate once. Browser speech recognition availability varies and may send audio to your browser's speech provider. For example, use `next`, `pause`, `resume`, `reset`, `save snapshot`, `rotate left` or `zoom in`. Parameters depend on the view.

Select **Hands** to load MediaPipe Tasks Vision 1.1.1 on demand. First use downloads the tracking model and WebAssembly runtime. Pinch and move horizontally to rotate or vertically to change the first slider. Two pinches zoom. Hold up two fingers to advance, a fist to pause, or an open palm to resume. Pinch to draw on the whiteboard or select graph nodes. Camera frames stay local. Switching tabs stops the camera. [MediaPipe licence](https://github.com/google-ai-edge/mediapipe/blob/master/LICENSE)

## Data

The first online load caches the application shell in supported browsers. Organ and hand assets cache on use. Simulations are simplified educational models. Saved entries are per browser and site. Export JSON for a backup.

A JARVIS-launched session uses a short-lived link to a local loopback server while JARVIS runs. Allow the browser's local network request for the lab if prompted. Reopen via JARVIS after a refresh. Saving a connected snapshot shares only the displayed result, module and timestamp with the in-memory session. A connected Nexus notebook imports these summaries automatically.

## Development

Edit template.html, model.js, controls.js or hands.js and run `node build.mjs && node --test test.mjs` with Node 22+. Use `npx wrangler dev` for a preview and `npx wrangler deploy` for publishing via your Cloudflare account. Keep the model asset paths and SHA-256 values in serve.mjs aligned. Changes to shared modules should be tested in each repository before release.

## Research privacy

Paper queries go to Crossref. Ask Nexus ranks local text and related topics by default. Optional Gemini mode sends your question and up to 24 passages directly to Google for vector embeddings. The four best matches by cosine similarity are passed to Gemini for generation. Your browser holds the key only in that view. No key is included in exports. Confirm provider privacy terms and quota before enabling. Verify generated citations against the retrieved passages.
