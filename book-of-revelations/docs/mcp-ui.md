# MCP presentation contract

Data tools expose no widget. Only `render_entities` and `render_assets` attach the shared MCP Apps HTML resource. Use the renderers after obtaining stable entity IDs; never submit arbitrary code, stylesheets, URLs, or markup. Tools take bounded structured fields and share the same library in the iframe.

- Automatic (omitted, or `mode: "automatic"`): original grouped card, sprite, name/quote/type/quality, stats, effects, secondary details, and edition selector. Comparisons and collections use the same components.
- Customized: supply controls for exceptions; `preserveDefaultOrder: true` applies them in place. Otherwise listed components go in request order, followed by unlisted defaults.
- Composable: only the ordered visible component list is shown. The renderer shares leaf functions with the default card. Stats can be filtered and ordered, without representing unrecorded stats as zero.
- Standalone: `render_assets` presents the pinned original artwork independently. Optional exact `assetId` is checked against a single entity's registered assets.
- Semantic colors and icons describe stat/effect categories. Positive/negative direction is separate. Model styling uses bounded sizes, columns, spacing, alignment, backgrounds, borders, and hex values.
- Original sprites use immutable CDN paths. Animation auto-plays via the original bytes; reduced-motion viewers can opt in. Art links go to a verified wiki article if available, otherwise a clearly labeled wiki search, never a guessed article. Icons label provenance as original or custom.

The bridge can switch edition and navigate documented related entities without fabricating data. Both renderer descriptors use the same versioned resource and preserve a legacy URI for old conversations. Resource CSP permits only the pinned CDN for image loads; wiki links navigate externally via the host. No persistence, extra hosting, or generic image searches.

Backend and browser-level widget tests do not prove ChatGPT mounts the iframe. Refresh the existing Isaac MCP connection when metadata changes, then test a new ChatGPT Work conversation selecting the existing Book of Revelations plugin.
