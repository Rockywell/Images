# Book of Revelations — server-optional preview

This is a source candidate for the existing migrated plugin, not an installed release. Do not replace its unknown current manifest or create a duplicate; resolve the editable backend ID and current files first. The example manifest is for standalone validation.

The original Isaac sprite tree remains the only image store. All 1356 indexed paths were validated against pinned Git tree 6600715c6ff508bf372c65315ac4197859e943ee, with the stale Guppy's Hairball path corrected. 1354 candidate entities include two grouped boss variants and three verified collectible IDs. The legacy files are untouched. The manifest stores only references, with a shared immutable CDN base; no sprites are copied. Unknown art edition remains unknown.

Mechanics coverage is a deliberately small three-item seed for two distinct editions; all other mechanics require native research. Run tracking is deferred. There is no MCP registration or Cloudflare dependency.

Run from the repository checkout:

- `node book-of-revelations/source/rebuild.mjs`
- `node book-of-revelations/tests/engine.test.mjs`
- `node book-of-revelations/skills/instructions/scripts/lookup.mjs search '{"queries":["Sacrd Hart","Isaac"]}'`

The engine functions passed 17 checks in the authoring runtime. Node file-loading, archive ingestion, live CDN fetch and actual ChatGPT native rendering still require independent preview. The preview fixtures cover Sacred Heart and a three-item comparison. If native execution/rendering is insufficient, add a minimal transport adapter only after verifying that limitation.

No deployment: leave the existing Cloudflare root, /image and /search endpoints and main branch intact. Review identity-map migrations before updating the pinned source. Do not retire legacy endpoints before a live preview passes.
