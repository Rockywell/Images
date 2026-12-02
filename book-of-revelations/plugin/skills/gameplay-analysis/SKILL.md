---
name: gameplay-analysis
description: "Use for Binding of Isaac item identification, build decisions, synergies, comparisons, or when the Isaac tools are unavailable and the bundled catalog is needed."
---

# Gameplay analysis

Compare the effects that matter to the current character, edition, build, and decision. Distinguish independent effects from documented interactions and do not imply unexplained differences are conflicts. Prefer a contextual recommendation when asked; keep run state in this conversation only.

When MCP is unavailable, use the generated [fallback guide](references/fallback.md), catalog, and mechanics instead of substituting an image search or pretending to mount a widget. For gaps, use edition-specific research. [Original mechanics archive](references/legacy-reference.json) and the lookup tool’s legacyReference preserve the pre-migration source. The old file has no edition tag: use it as evidence to verify, not as the current edition’s facts. Never reveal unrequested unlocks.

Look up the edition's existing facts before authoring card copy. Check stats and effects independently. A short in-game summary or fixed pickup grants can omit most stats and conditional effects; even if some rows are present, research when the user asks for complete stats/effects or lookup flags relevant gaps. If you searched the web and found missing edition-specific mechanics, put them in the native card via cardCopy.statOverrides (numeric stats) and cardCopy.effectLines (effects); do not stop at a prose answer. Cite the consulted source in chat. If research does not substantiate any, leave the panel absent instead of guessing. Do not add an effect just to fill space. Keep quality/stars, pool, type and pickup quote in their existing slots; never restate them in Stats and Effects. Put researched strategy or extra context in the description or chat, and interactions in synergies.

When visuals help, see [optional presentation patterns](references/presentation.md). Defaults are suggestions; choose a full card, a focused comparison, standalone art, selected components, or a native visualization as appropriate.
