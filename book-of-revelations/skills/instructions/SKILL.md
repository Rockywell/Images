---
name: instructions
description: "Use to resolve Binding of Isaac entities, retrieve a shared catalog record, or identify the exact sprite of an entity."
---

# Entity catalog access

Use the registered `search_entities`, `list_entities`, `get_entities`, or `get_assets` data tools if available. Batch named entities instead of querying each separately. If the adapter is not connected, read `lookup/manifest.json`, then the indicated `lookup/catalog/*.json` shard(s) using the installed skill resources. The manifest contains the immutable CDN base and shard ranges. For aliases and uncertain spelling, search other relevant shards. Preserve ambiguous matches and punctuation (reversed cards); indexed candidates are not proof of unique canonical game IDs or edition availability.

Resolve each record's `assetRefs` by exact asset ID. The URL is `assetBase + encodedPath`, without further escaping. Asset edition is unknown unless recorded. For mechanics read `lookup/mechanics.json` for the exact requested edition or invoke `get_entities`; if absent or patch-dependent, use the version-research skill. Never disclose unlocks unless requested. Provide useful text when art is unavailable.

Optional local execution: `scripts/lookup.mjs` accepts JSON requests if the host can run Node with bundled files. The script is not a registered MCP tool. When unavailable, read the same catalog directly. The compare-items, synergies, unlock-guide, visual-guide, version-research and build-advice skills use this shared catalog rather than private copies.
