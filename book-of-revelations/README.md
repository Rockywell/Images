# Book of Revelations

A modular, read-only Binding of Isaac knowledge plugin, not a simulated standalone chatbot. Repentance and Repentance+ are separate. GitHub is the source of truth; jsDelivr serves all art directly. Cloudflare is optional transport only. The private plugin keeps bundled data as fallback. Registered MCP tools and exact inline artwork require a verified adapter connection.

## Ownership

| Path | Responsibility |
|---|---|
| `skills/instructions/lookup/` | Shared catalog, asset references, versioned mechanics (legacy resource path retained to preserve installed data) |
| `skills/instructions/scripts/entity-engine.mjs` | Entity discovery and type filtering |
| `skills/instructions/scripts/asset-engine.mjs` | Validated pinned CDN URL resolution |
| `skills/instructions/scripts/knowledge-engine.mjs` | Edition-specific mechanics, interactions, unlocks |
| `skills/instructions/scripts/presentation-engine.mjs` | Detail, comparison, collection and media view models |
| `skills/instructions/scripts/tool-service.mjs` | Transport-neutral tool operations |
| `skills/instructions/scripts/lookup.mjs` | Optional Node CLI and catalog loading |
| `skills/compare-items/`, `skills/synergies/`, `skills/unlock-guide/`, `skills/visual-guide/`, `skills/version-research/`, `skills/build-advice/` | Focused runtime workflows |

The historical `instructions` skill is now a narrow entity-catalog access skill, not a global persona. It keeps the current resource path because the host exposes skill-owned files. Other workflows share it, not copies of the catalog. The 1,356 asset associations remain unchanged; mechanics seed covers only three items. No artwork is asserted to be edition-specific without evidence. Run analysis is conversation-scoped; durable run tracking is deferred.

MCP contract: `search_entities`, `list_entities`, `get_entities`, `get_assets`, `get_interactions`, `get_unlocks`, `render_entities`. The render tool attaches a versioned MCP App resource only on a configured server. A static view model is not a mounted widget. Do not connect an unverified endpoint. See `skills/visual-guide/references/mcp-ui.md`.

## Repository release

This branch mirrors the private v0.46.0 code and skills; the source manifest is a standalone example, not the private plugin's account identity. Apply updates to the current plugin through its verified editable release. The `source/rebuild.mjs` pipeline still owns generation of the existing catalog. The adapter release candidate is under `skills/visual-guide/adapter/`, with a committed lockfile and local transport tests. Run `npm ci` and `npm test` from that directory. Deployment and actual ChatGPT rendering must be verified separately. The actual installed catalog was checked separately for 1,354 entity identities, 1,356 asset references (48 GIF records), matching revisions and valid paths. Package icon and account metadata are preserved in the existing private plugin, not copied into this repository.
