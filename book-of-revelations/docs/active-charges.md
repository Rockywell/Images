# Active item charge data

`getActiveChargeFact` keeps charge facts independent of artwork. It matches
stable collector IDs or the explicitly generated join of image-indexed item IDs
to collectible IDs. It is a subset of the pinned, extracted game data, not a
runtime scrape. Every coverage entry has a source and an audited PC patch.
Repentance is verified at 1.7.9b, and Repentance+ at 1.9.7.15. No explicit
unsupported patch borrows values from either edition. With an edition and no
patch, the tool displays that edition's pinned baseline and carries
`verifiedPatch`; treat it as a base-item figure, not a claim for later patches
or runtime modifiers. See the exact Git revisions and SHA-256 inputs in
`scripts/build-active-charges.py`.

The game's `maxcharges` is room capacity only for normal room recharge and can
otherwise mean frames, swings, resource requirements or a default variable
capacity. Find explicit edge-case rules and item-page evidence in the generator.
Neither a zero nor absent XML value alone means unlimited or single-use.
Numeric `pips` are full base room capacity, while `minimumPips` is the known
minimum to activate. Use 12 max / 1 minimum for Larynx and Everything Jar.
Item-specific mechanics or exact patches without evidence remain unrendered;
Book of Virtues has no independent fixed charge rail in the base XML.

`getActiveCharge` attaches the canonical room or special rail only from
`Isaac/Mechanics/Recharge Bars/` at the existing source revision. The
11 exact images were verified over the existing pinned CDN: 60×270 with
transparent PNG rails, plus an animated GIF for variable charges. No art is
copied or invented. A missing matching original rail remains null rather than
using a misleading count. The widget can choose when to show labels or rails.
