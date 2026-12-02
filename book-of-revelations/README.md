# Book of Revelations

A read-only Binding of Isaac plugin with a stateless MCP backend and native MCP App renderer. GitHub owns the canonical catalog and mechanics; jsDelivr serves the existing art directly. The private plugin installs workflow guidance and a compact generated fallback, not backend code.

| Path | Owns |
|---|---|
| `plugin/` | Portable manifest, production connection, and three specialized skills |
| `server/engines/` | Entity, asset, knowledge, and presentation models |
| `server/tools/` | Tool contracts and dispatch; ordinary data tools remain UI-free |
| `server/transport/` | Cloudflare Worker and registered MCP resource |
| `data/` | Immutable asset revision, canonical catalog, mechanics, generation inputs |
| `ui/` | MCP App component and host bridge |
| `scripts/`, `tests/` | Build, package, dataset generation, and validation |

Run `npm ci`, `npm test`, `npm run check` at this project root. `npm run pack:plugin -- --out dist/plugin` stages a package. For an in-place private release, give the packer the current manifest and compatibility manifest so it preserves install identity, account metadata and icon paths. See [deployment](docs/deployment.md). The data layer combines curated facts, original game pools and quality in both editions, and pinned Repentance+ short descriptions. See [item reference data](docs/item-reference.md). Missing or patch-uncertain material uses edition-specific browsing rather than inferred coverage.
