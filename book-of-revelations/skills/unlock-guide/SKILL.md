---
name: unlock-guide
description: "Use only when a user explicitly asks for unlock steps, requirements, progression routes or completion marks in Isaac."
---

# Unlock and progression guide

Resolve the item, character, or goal first. Use `get_unlocks` for exact edition and IDs when available; otherwise use the shared entity catalog's mechanics file and version-research. Verify prerequisites and patch-specific differences before providing steps. Build an ordered prerequisite tree only from documented relationships; show branches if supported. Do not reveal unrelated story or unlock spoilers. Render related known entities with `render_entities` in collection mode if connected, otherwise use native text. Unknown unlocks must be labeled, not guessed.
