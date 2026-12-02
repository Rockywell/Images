# Book of Revelations MCP renderer

The adapter serves the same generated catalog and knowledge as the private plugin. It registers six read-only data tools and two render tools. Only `render_entities` and `render_assets` attach the UI resource. Sprites and animations load directly from the revision-pinned CDN. Relationship navigation follows only documented, same-edition interactions; the Knowledge Engine combines curated records with pinned in-game descriptions and edition-specific metadata. There is no storage or persistent run tracking.

## Verification and deployment

1. Run `npm ci`, `npm test`, and `npm run check` at the project root. The suite checks the real Worker request handler and generated widget resource as well as the transport-neutral engines. It does not prove ChatGPT mounts the widget.
2. Check the current `isaac` deployment and save its version, bundle where practical, and configuration for rollback. Keep traffic on the existing version while uploading and checking the new version. Do not create another Worker. A Version URL is useful for the stateless endpoint; it is not an isolated environment or a substitute for host testing.
3. Verify initialization, the eight tools, resources/read, exact sprite URLs, and the Repentance+ comparison. Confirm that the existing private plugin can take the MCP connection without changing its identity. Do not create another plugin if it cannot.
4. Promote only the tested version, then check the same production host at `/mcp` and verify the existing plugin mounts one native comparison with the exact Sacred Heart sprite, autoplay, a focused layout, and the edition selector. Test an explicitly selected, refreshed plugin in a brand-new ChatGPT conversation. An old chat lacking newly registered tools is not a valid rollback signal; distinguish an actual production regression from stale client state before deciding.
5. After promotion, `/image` and `/search` intentionally return 404. There are no Worker storage bindings, no image proxy, and no private data on this read-only endpoint.

## Existing private package

Read the current private release manifests before preparing an overlay. Run:
```sh
npm run pack:plugin -- --out dist/plugin --baseline /private/path/plugin.json --legacy /private/path/codex-plugin.json --apps /private/path/app.json --version 0.48.12
(cd dist/plugin && zip -qr ../book-of-revelations-update.zip .)
```
The installed icon is retained from the existing private release. Verify its identity, audience, icon paths and starter prompts. Remove exact obsolete paths only after comparing the current installed inventory to the candidate; leave backend, build scripts and test files out of the package. For the hosted private plugin, preserve the exact already-registered Isaac MCP app mapping in both manifests and do not reintroduce standalone MCP configuration into the private release. The standalone portable package is separate. Refresh the registered Isaac MCP connection after the same Worker is promoted and test in a fresh Work chat.
