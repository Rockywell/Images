---
name: synergies
description: "Use for item synergies, conflicts, transformations, character-specific attack behavior and interactions."
---

# Analyze interactions

Resolve all items and characters using the entity catalog. Ask `get_interactions` for the relevant IDs and exact edition, if connected. Otherwise inspect the shared catalog's `lookup/mechanics.json` interaction records. Do not substitute Repentance interactions for Repentance+. Missing data means undocumented, not incompatible. Verify missing interactions via version-research, and distinguish independently applying effects from a special synergy.

When available, use `render_entities` with `layout: "comparison"` for the item art and documented interaction summary; when showing animation, use only cataloged media with actual provenance, never present an invented simulation as gameplay. If the user requests a simulation, label its assumptions separately. Explain which effects survive, are overridden, or combine, including character-specific conditions.
