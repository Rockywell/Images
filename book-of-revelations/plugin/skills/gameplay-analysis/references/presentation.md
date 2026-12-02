# Optional visual patterns

Choose the smallest visual that answers the question. Use native ChatGPT visualizations for charts or other views when helpful; a plugin widget can sit beside normal prose or native visuals where the host supports it. Do not fake an inline widget when the tool is missing.

- **Full item:** use `render_entities` with IDs and edition, no presentation argument. The default preserves original artwork on a transparent surface, quality, mechanic rows, labeled pool icons, and expandable source details. Stat rows group values by concept; focus or hover a value to reveal its label.
- **Just artwork:** use `render_assets` for the original sprite; pass `assetId` from `get_assets` only for a specific registered alternate. Do not substitute generic imagery. All sprites use the same call; animated originals autoplay unless the viewer prefers reduced motion, in which case the widget shows a still. Known active items display their base charge art beside the sprite automatically; do not deduce an unknown charge from artwork alone.
- **Small change:** use presentation `{ "mode":"customized", "preserveDefaultOrder":true, "components":[{"type":"sprite","style":{"spriteSize":96}},{"type":"pools","visible":false}] }`. This uses the existing template and edits only those components.
- **Focused comparison:** pass multiple IDs, then `{ "mode":"composable", "components":[{"type":"heading"},{"type":"stats","statistics":["tears","shotSpeed"],"icons":{"position":"value","size":16}}] }`. Missing stats are not zero and should not be inferred.
- **Custom summary:** try sprite, heading, quote, and effects in a deliberate order, or just stats as a standalone grid. Use semantic colors by default; only override a palette with safe hex colors when useful.

These are suggestions, not rules. Use the edition, stable IDs, and verified facts regardless of presentation. Do not infer game mechanics from color or icon alone.
