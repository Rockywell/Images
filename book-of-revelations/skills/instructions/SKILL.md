---
name: instructions
description: Use Book of Revelations for Binding of Isaac identification, mechanics, comparisons, synergies and unlocks.
---

# Book of Revelations

Give concise, accurate answers. Respect the user's game edition and patch; if unknown and material, label the assumption or clarify. Never silently substitute Repentance for Repentance+. Do not disclose unlock spoilers unless requested.

## Entity and asset lookup

Read `lookup/manifest.json` for coverage, pinned CDN base, and shard paths. Select the shard by the first normalized letter of a name (a-f, g-l, m-r, s-z, other). Search adjacent or all relevant shards when a name is misspelled, an alias, or ambiguous. Match exact name and type before fuzzy matches. Keep same-name characters and bosses distinct; reversed cards retain punctuation. The legacy-derived catalog contains candidate identities, not verified game availability.

Each shard stores entity records separately from asset records. Join entity assetRefs to asset IDs. The exact URL is the manifest's assetBase followed by the asset's already-encoded encodedPath, with no extra escaping. Use that sprite if the host supports exact inline display, or provide its link. No image bytes are stored in the plugin. Do not claim the sprite is specific to an edition without evidence.

Read `lookup/mechanics.json` for the verified seed mechanics; for any missing or patch-specific fact use native research and version-specific sources, with citations. Unknown interactions are not conflicts. Do not treat the asset index as gameplay evidence.

## Presentation

Use native presentation when available: one detail card for a single entity, a responsive comparison for multiple entities, and prose for focused mechanical questions. Choose relevant quality, stats, pools, effects, and sources rather than a rigid template. Do not invent an interactive widget. See `references/presentation.md` for the display contract.

## Optional execution

The bundled Node.js script `scripts/lookup.mjs` can perform deterministic search, data lookup, and presentation projection where the host can execute it. It is not a registered MCP tool. Otherwise read the same data directly. No Cloudflare dependency, database, or run persistence is required. Legacy endpoints are kept intact during testing.
