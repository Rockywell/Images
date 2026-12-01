# Optional MCP renderer — deployment candidate

This adapter wraps the same shared engines and generated catalog; it is not a separate gameplay database. It registers six data tools and one rendering tool. The widget shows actual pinned remote art via img tags, supports GIF play on demand, responsive comparison/collection layouts, stat and pool details, canonical links, and edition switching through data tools without remounting. Interaction display is deliberately limited to documented records. No invented simulation, permanent run history or complete unlock graph is claimed.

## Preview gate

1. Use a source checkout containing the current lookup shards and all sibling engine modules. Run `npm install` here and commit the generated dependency lockfile to the source repo. Run `npm run build` and `npm test`, then `npm run dev`; connect MCP Inspector to local `/mcp`.
2. `tools/list` must expose all seven tools; verify only `render_entities` has the UI URI. `resources/read` must return the app MIME and exact CDN resource CSP. Test Sacred Heart, then Brimstone + Godhead + Sacred Heart using Repentance+. Test unknown data, wrong patch, spoofed IDs and missing art. Check the actual rendered iframe and animations rather than claiming success from tool results alone.
3. The example Wrangler name is intentionally `isaac-mcp-preview`, not production `isaac`. Provision only a new preview endpoint after approval, never overwrite the old Worker. Once its actual HTTPS `/mcp` URL is verified, configure `mcp.json` for the existing plugin; do not guess a URL or connect an undeployed server. Keep the legacy Worker routes untouched.
4. Test in the intended ChatGPT host: exact inline sprite, comparison in one component, version switching without remount, optional animated sprites, and fallback for no UI. Only after that consider moving the adapter to the legacy Worker or retiring `/image` and `/search` separately.

The source uses the documented stateless MCP SDK, Zod, and MCP Apps bridge. Dependencies and Cloudflare runtime are not installed in the offline authoring environment; no deployment has been attempted. The build packages JSON references, not image bytes.
