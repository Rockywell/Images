# Sprite first frames

Accessibility companions for the original animations already served by Rockywell/Images. These are palette/alpha-preserving PNGs of the first composited frame, not replacements for or edits to the original sprites. Normal-motion clients continue to load the existing immutable game art and preserve the original timing.

Generate from the pinned catalog with `python3 scripts/build-sprite-posters.py` (Node dependencies, curl, ImageMagick 7). The motion index records byte-verified media types and frame presence; never infer those from a filename alone. Commit the companion assets first, then pin that commit in the runtime. Nothing here is bundled into the skills-only download.
