import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {catalog} from '../scripts/lookup.mjs';
import {resolveAsset} from '../server/engines/asset-engine.mjs';
import {spriteMotionIndex} from '../server/engines/sprite-motion-index.mjs';
import {spritePosterRevision} from '../server/engines/sprite-poster-revision.mjs';
test('the same sprite contract keeps exact PNG, GIF and misnamed animated WebP originals',()=>{
 const get=name=>{const a=catalog.assets.find(x=>x.id.endsWith('/'+name));return [resolveAsset(catalog,a),catalog.assetBase+a.encodedPath]};
 for(const [name,mime,motion] of [['Sacred Heart.png','image/png',false],['Blended Heart.gif','image/gif',true],['Black Heart.gif','image/webp',true]]){
  const [a,url]=get(name);
  assert.equal(a.url,url);assert.equal(a.mediaType,mime);
  assert.equal(Boolean(a.poster),motion);
  if(motion)assert.match(a.poster.url,/assets\/sprite-posters\/[a-f0-9]{20}\.png$/);
 }
});
test('every verified moving original has a single transparent pinned first frame',()=>{
 assert.match(spritePosterRevision,/^[a-f0-9]{40}$/);
 assert.equal(spriteMotionIndex.sourceRevision,catalog.sourceRevision);
 for(const [id,info] of Object.entries(spriteMotionIndex.assets)){
  const source=catalog.assets.find(a=>a.id===id);
  assert.ok(source,id);
  if(info.motion!=='animation-capable')continue;
  const a=resolveAsset(catalog,source);
  const png=readFileSync(new URL('../assets/sprite-posters/'+info.poster,import.meta.url));
  assert.ok(a.poster.url.includes('@'+spritePosterRevision+'/'));
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(png[25],6); // PNG truecolor with alpha
 }
});
