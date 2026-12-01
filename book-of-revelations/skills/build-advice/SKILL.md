---
name: build-advice
description: "Use for deciding what to take, evaluating a current Isaac run, prioritizing synergies or giving character-specific build advice."
---

# Build advice

Use the user's current character, edition, items and goals stated in the conversation. Resolve the inventory and choices in one batch, then consult comparison and synergy workflows as needed. Prefer a recommendation tied to actual tradeoffs and verified interactions over a universal item ranking. Identify unknown interactions and avoid claiming a precise simulation without sufficient information. If the user wants a visual selection, call `render_entities` on the options when connected. Keep run context in the conversation; no persistent inventory, database or cross-run tracking is enabled.
