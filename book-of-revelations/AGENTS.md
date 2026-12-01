# Book of Revelations development rules

- GitHub is canonical. Generate the installed package and Worker build from the same source; do not edit generated copies. Keep the existing plugin identity and Worker name.
- Deterministic identity, assets, knowledge, and presentation models live in engines. Tools call engines; transport owns protocol and registration; UI consumes presentation models and the host bridge. Preserve those dependency directions.
- Use stable IDs and immutable jsDelivr asset references. Do not copy artwork, infer editions from filenames, invent mechanics, or let a missing fact become an incompatibility claim.
- MCP data tools never attach UI; the renderer is the only widget producer. A backend test is not proof of native ChatGPT rendering.
- Preserve spoiler protection, explicit edition provenance, and the skills-only fallback. No storage, credentials, or cross-run data.
- Run `npm ci`, `npm test`, `npm run check`, and the release-package checks before publishing. Keep production and prior rollback available while validating a new release.
