import assert from 'node:assert/strict';
import test from 'node:test';
import worker from '../server/transport/worker.mjs';
import { catalog, knowledge } from '../scripts/lookup.mjs';
import { executeTool } from '../server/tools/tool-service.mjs';
import { RESOURCE_MIME, RESOURCE_URI } from '../server/tools/tool-contract.mjs';

const host = 'https://isaac.rylu.workers.dev';
async function rpc(method, params) {
  const response = await worker.fetch(new Request(host + '/mcp', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      'mcp-protocol-version': '2025-11-25',
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  }));
  assert.equal(response.status, 200);
  const body = await response.text();
  const json = response.headers.get('content-type').startsWith('text/event-stream')
    ? JSON.parse(body.split('\n').find(line => line.startsWith('data: ')).slice(6))
    : JSON.parse(body);
  assert.equal(json.id, 1);
  assert.ok(!json.error, JSON.stringify(json.error));
  return json.result;
}
const heart = 'collectible:182';
const args = { ids: [heart, 'collectible:331', 'collectible:118'], edition: 'repentance-plus' };

test('Worker handshake and rendering-only UI association', async () => {
  const init = await rpc('initialize', {
    protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'release-test', version: '1.0.0' },
  });
  assert.equal(init.serverInfo.name, 'Book of Revelations');
  const { tools } = await rpc('tools/list', {});
  assert.deepEqual(tools.map(tool => tool.name).sort(), [
    'get_assets', 'get_entities', 'get_interactions', 'get_unlocks',
    'list_entities', 'render_assets', 'render_entities', 'search_entities',
  ]);
  assert.deepEqual(tools.filter(tool => tool._meta?.ui?.resourceUri).map(tool => [tool.name, tool._meta.ui.resourceUri]),
    [['render_entities', RESOURCE_URI], ['render_assets', RESOURCE_URI]]);
});

test('comparison, exact CDN, and fallback data agree across transport', async () => {
  const data = await rpc('tools/call', { name: 'get_entities', arguments: args });
  const compare = await rpc('tools/call', { name: 'render_entities', arguments: args });
  assert.ok(!data.isError && !compare.isError);
  assert.deepEqual(data.structuredContent, executeTool(catalog, knowledge, 'get_entities', args));
  assert.deepEqual(compare.structuredContent, executeTool(catalog, knowledge, 'render_entities', args));
  const cards = compare.structuredContent.cards;
  assert.equal(cards[0].stats.damageMultiplier, 2.3);
  assert.equal(cards[0].sprite.url, catalog.assetBase + 'Isaac/Items/Passive/Sacred%20Heart.png');
  assert.deepEqual(cards.map(card => card.name), ['Sacred Heart', 'Godhead', 'Brimstone']);
});

test('related navigation uses only documented same-edition records', async () => {
  const requestFor = edition => rpc('tools/call', {
    name: 'get_entities', arguments: { ids: [heart], edition },
  });
  const older = await requestFor('repentance');
  const newer = await requestFor('repentance-plus');
  assert.deepEqual(older.structuredContent.results[0].related, [{id:'collectible:118',name:'Brimstone'}]);
  assert.deepEqual(newer.structuredContent.results[0].related, []);
});

test('UI returns real HTML and pinned CDN policy, and GIF is discoverable', async () => {
  const resource = (await rpc('resources/read', { uri: RESOURCE_URI })).contents[0];
  assert.equal(resource.mimeType, RESOURCE_MIME);
  assert.deepEqual(resource._meta.ui.csp.resourceDomains, ['https://cdn.jsdelivr.net']);
  assert.match(resource.text, /<main id="app"/);
  const gif = catalog.assets.find(asset => asset.mediaType === 'image/gif');
  const data = await rpc('tools/call', { name: 'get_assets', arguments: { ids: [gif.entityId] } });
  assert.ok(data.structuredContent.results[0].assets.some(asset => asset.url.endsWith('.gif')));
});

test('superseded routes are absent in candidate', async () => {
  for (const route of ['/search?q=Isaac', '/image?name=Sacred%20Heart']) {
    assert.equal((await worker.fetch(new Request(host + route))).status, 404);
  }
});
