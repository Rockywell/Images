# Semantic pixel icons

These graphics are UI symbols, not replacement entity sprites. Toolkit-created
art in this folder is original to Book of Revelations and exposed as
`plugin-custom-pixel-art`. The existing static Bomb pickup is reused without
copying, classified `original-game-sprite`. The already hosted red, soul, and
black hearts, Key, and Penny sprites remain indexed as originals. Those are
animated at the pinned revision, so the semantic icons use still custom glyphs
while the original artwork stays available to asset rendering.

The Found HUD uses dedicated stat artwork (see the
[HUD reference](https://bindingofisaacrebirth.wiki.gg/wiki/HUD)). This repo has
pickup and room-tag artwork but no verified standalone Found HUD icons. We do
not extract, download, or redistribute unrelated third-party textures as part
of the icon build. Static icons for missing concepts use independent pixel grids.

To edit an icon, modify `pixels.json`, run
`python3 scripts/build-semantic-icons.py` from the project folder, and commit
the PNGs and grids. Publish this asset commit to `Rockywell/Images`. Then set
`semanticIconRevision` in
`server/engines/semantic-icon-revision.mjs` to that full commit SHA before the
worker build. An icon-specific pin avoids churning the independently tracked
original game-sprite dataset. The custom CDN root is
`https://cdn.jsdelivr.net/gh/Rockywell/Images@<asset-commit>/book-of-revelations/assets/semantic-icons/`.
The first commit only needs to contain these PNGs and their grids; the subsequent
runtime commit may refer back to it. Keep existing source URLs and provenance.

Stat colors describe categories, not directional benefit. Sensible color / contrast
overrides and sign display are the presentation layer's responsibility.
