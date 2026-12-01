---
name: visual-guide
description: "Use to display Isaac sprites, animated assets, entity cards, galleries, collections, or other visual representations."
---

# Visual presentation

Resolve entities and asset associations through the shared catalog or MCP data tools; never perform a generic image search for a known catalog sprite. `render_entities` is the optional actual MCP renderer. It accepts exact IDs, edition, and layout (detail, comparison, collection). `get_assets` is data-only, not a rendering action. Use a single render invocation for a set. When the renderer is unavailable, use native cards or tables and exact pinned CDN links. Do not claim that a native card has rendered an image merely because a link was returned.

Show alternate sprites and animated assets only if present. A GIF may be animated; do not promise animation for PNG/WebP with no verified motion metadata. Respect reduced-motion preferences. Do not fake custom UI or swap to unrelated images. Version labels distinguish gameplay knowledge from sprite revision. Read `references/mcp-ui.md` for transport and display contract.
