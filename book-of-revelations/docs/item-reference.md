# Item reference data

The asset index tells us which sprites exist, not what an item does. The
Knowledge Engine joins the stable art keys to game collectible and trinket IDs
independently in each pinned edition. It never renames existing IDs. A name or
alias must resolve unambiguously within the same type. Unmatched entries stay
unmatched, and metadata-only matches do not claim to verify effects.

The original game pool tables provide base positive-weight memberships, not all
possible spawn methods or probabilities. Quality comes from each edition's item
metadata. The base Repentance+ info display contributes short unconditional
descriptions; conditional synergies, markup-only entries, and dynamic stats are
not inferred. Edition-specific manually verified records take precedence,
while preserving separately verified metadata. Repentance never borrows
Repentance+ effects; reference links let a reader or a browsing model follow up.
No live fetch, runtime scraper, or new infrastructure is needed.

To rebuild, fetch the `items.xml`, `items_metadata.xml`, and `itempools.xml`
siblings for each edition in `scripts/build-active-charges.py`, and the
Repentance+ `info_display.xml` sibling. Name files as documented in
`scripts/build-item-reference.py` (the corresponding input directory is the
argument). The generator checks all SHA-256 pins. Verification of these
game files does not establish effects for other patches or console ports.
