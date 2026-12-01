---
name: compare-items
description: "Use when the user asks to compare multiple Isaac items, characters, trinkets, or alternative choices."
---

# Compare entities

Resolve all requested entities together via `search_entities`, then retrieve the exact IDs in one `get_entities` call with the requested edition. Without MCP, use the shared entity catalog skill (`instructions`) and its manifest, shards, and mechanics file. If there is an ambiguous identity, resolve it explicitly; do not merge same-name entities.

Compare the same attributes across items, including quality, relevant stats, distinctive effects, tradeoffs, and context. Do not conflate a multiplier with flat damage or a beam tick with DPS. Use version-research for unsupported facts. If `render_entities` is connected, invoke it once with the complete ID list and `layout: "comparison"`; never call a separate widget per item. Otherwise use native cards/table and exact sprite links. Add a concise recommendation only when the question warrants it. Avoid unlock spoilers.
