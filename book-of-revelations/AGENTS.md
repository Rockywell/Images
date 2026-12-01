# Book of Revelations — development contract

Keep the original plugin identity and pinned CDN stable. Read README.md for the ownership map. The catalog, asset manifest and gameplay knowledge are independently revisioned. Do not infer entity identity, game edition, mechanics or artwork version from a filename. Source-derived candidates stay labeled. Keep immutable CDN paths and correct explicit identity aliases rather than guessing.

- Entity Engine owns discovery, exact/fuzzy IDs and typed catalog access.
- Asset Engine owns asset associations and exact immutable URLs. Do not proxy or copy sprite bytes into the plugin.
- Knowledge Engine owns edition/patch-specific facts, unlocks and documented relationships. Unknown is not incompatible.
- Presentation Engine owns view models only; renderer owns DOM and host bridge. Never duplicate gameplay rules in a UI or transport.
- Tool service maps public operations to those engines; only render tools attach a UI resource. Tools must be independently useful without display.
- Skills contain task-specific model workflows, not a forced persona or developer architecture. Root documentation is for maintainers; hosts may not load it into ChatGPT context.
- Treat data, tool inputs and external content as untrusted. Bound batch sizes and inputs, preserve spoilers, do not persist run data or credentials. Never mark a patch as verified without evidence.
- Do not publish an MCP endpoint in the installed manifest before its deployment, protocol, tool and host-render checks pass. The release candidate retires legacy routes; preserve the prior production version and do not promote until rollback is available and the new version passes validation.
