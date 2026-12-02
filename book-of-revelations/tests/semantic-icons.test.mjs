import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {getSemanticIcon,getSemanticIcons,resolveAsset,semanticIconId} from '../server/engines/asset-engine.mjs';
import {iconDefinitions} from '../server/engines/semantic-icons.mjs';
import {catalog} from '../scripts/lookup.mjs';

const pin='1234567890abcdef1234567890abcdef12345678';
const pngSignature=Buffer.from([137,80,78,71,13,10,26,10]);

test('semantic concept aliases and colors are centralized, independent of typed fact keys',()=>{
 assert.equal(semanticIconId('flatDamage'),'damage');
 assert.equal(semanticIconId('Fire Rate Multiplier'),'tears');
 assert.equal(semanticIconId('Movement Speed'),'speed');
 assert.equal(semanticIconId('redHeartContainers'),'health');
 assert.equal(semanticIconId('Spectral Tears'),'spectral');
 assert.equal(semanticIconId('auraTicksPerSecond'),null);
 assert.equal(getSemanticIcon(catalog,'not an icon'),null);
 const icons=getSemanticIcons(catalog,{customRevision:pin});
 for(const id of ['damage','tears','range','speed','shotSpeed','luck','health','quality','homing','piercing','spectral'])assert.match(icons[id].color,/^#[a-f0-9]{6}$/);
 assert.equal(getSemanticIcon(catalog,'shot speed',{customRevision:pin}).id,'shotSpeed');
 assert.throws(()=>getSemanticIcons(catalog,{customRevision:'main'}),/Invalid semantic-icon CDN revision/);
});

test('custom PNG icons use a separate immutable pin and real HUD icons keep original atlas frames',()=>{
 const icons=getSemanticIcons(catalog,{customRevision:pin});
 for(const [id,icon] of Object.entries(icons)){
  assert.equal(icon.mediaType,'image/png');
  if(id==='cards'){
   assert.equal(icon.provenance,'original-game-hud');assert.match(icon.url,/minimap_icons[.]png$/);
   assert.deepEqual([icon.frame.x,icon.frame.y],[48,64]);
   assert.match(icon.pocketAtlas.url,/ui_cardfronts[.]png$/);
   continue;
  }
  if(['coins','bombs','keys'].includes(id)){
   assert.equal(icon.provenance,'original-game-hud');
   assert.match(icon.url,/hudpickups[.]png$/);
   assert.equal(icon.frame.atlasWidth,128);
   if(id==='bombs')assert.equal(icon.originalSprite.url,catalog.assetBase+'Isaac/Pickups/Bombs/Bomb.png');
   continue;
  }
  if(['health','redHeart','soulHeart','blackHeart','eternalHeart'].includes(id)){
   assert.equal(icon.provenance,'original-game-hud');
   assert.match(icon.url,/ui_hearts\.png$/);
   assert.equal(icon.frame.width,16);assert.equal(icon.frame.atlasWidth,112);
   continue;
  }
  const file=(iconDefinitions[id].art??id)+'.png';
  assert.equal(icon.provenance,'plugin-custom-pixel-art');
  assert.equal(icon.url,'https://cdn.jsdelivr.net/gh/Rockywell/Images@'+pin+'/book-of-revelations/assets/semantic-icons/'+file);
  const png=readFileSync(new URL('../assets/semantic-icons/'+file,import.meta.url));
  assert.deepEqual(png.subarray(0,8),pngSignature);
  assert.equal(png.readUInt32BE(16),32);
  assert.equal(png.readUInt32BE(20),32);
  assert.equal(png.readUInt8(25),6);
 }
 assert.equal(icons.redHeart.originalSprite.id,'Isaac/Pickups/Hearts/Red Heart.gif');
 assert.equal(icons.keys.originalSprite.motion,'animation-capable');
 assert.equal(getSemanticIcons(catalog,{customRevision:null}).damage.url,null);
});

test('byte-audited animated WebP pickup assets keep exact CDN paths despite .gif suffix',()=>{
 const iconMap=getSemanticIcons(catalog,{customRevision:pin});
 for(const prefix of ['Red','Soul','Black']){
  const id='Isaac/Pickups/Hearts/'+prefix+' Heart.gif';
  const icon=iconMap[prefix.toLowerCase()+'Heart'];
  const src=catalog.assets.find(a=>a.id===id);
  const actual=resolveAsset(catalog,src);
  assert.equal(actual.url,catalog.assetBase+src.encodedPath);
  assert.equal(actual.mediaType,'image/webp');
  assert.equal(actual.motion,'animation-capable');
  assert.deepEqual(icon.originalSprite,actual);
 }
 const blended=resolveAsset(catalog,catalog.assets.find(a=>a.id==='Isaac/Pickups/Hearts/Blended Heart.gif'));
 assert.equal(blended.mediaType,'image/gif');
});
