import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog,knowledge} from '../scripts/lookup.mjs';
import {inputSchemas,outputSchemas} from '../server/tools/schemas.mjs';
import {executeTool} from '../server/tools/tool-service.mjs';

const edition='repentance-plus', ids=['collectible:182','collectible:331','collectible:118'];
const run=(op,args)=>executeTool(catalog,knowledge,op,{ids:[ids[0]],edition,...args});
test('plain detail preserves original appearance and source inputs',()=>{
 const model=run('render_entities');
 assert.equal(model.presentation,null);
 assert.equal(model.layout,'detail');
 const card=model.cards[0];
 assert.equal(card.name,'Sacred Heart');
 assert.equal(card.quality,4);
 assert.equal(card.quote,'Homing shots + DMG up');
 assert.equal(card.wikiUrl,'https://bindingofisaacrebirth.wiki.gg/wiki/Sacred_Heart');
 assert.equal(card.wikiSearchUrl,null);
 assert.equal(card.sprite.url,catalog.assetBase+'Isaac/Items/Passive/Sacred%20Heart.png');
 assert.equal(card.stats.tears,-0.4);
 assert.ok(card.effects.length&&card.pools.length&&card.sources.length);
 assert.equal(model.statMeta.tears.concept,'tears');
 assert.notEqual(model.statMeta.damage.color,model.statMeta.tears.color);
 assert.equal(model.statMeta.tearDelay.direction,'lower');
 assert.deepEqual(card.effectConcepts[1],['homing']);
});

test('composable and customized presentations preserve ordered intent and independent styles',()=>{
 const composed={mode:'composable',style:{columns:3,gap:12,background:'#151520'},
  components:[{type:'heading',style:{align:'center',fontSize:22}},{type:'stats',statistics:['shotSpeed','tears'],icons:{position:'value',size:18}}],
  statColors:{tears:'#57ebaf'}};
 const result=run('render_entities',{ids,presentation:composed});
 assert.equal(result.layout,'comparison');
 assert.deepEqual(result.presentation,composed);
 assert.deepEqual(result.cards.map(c=>c.name),['Sacred Heart','Godhead','Brimstone']);
 assert.ok(outputSchemas.render_entities.safeParse(result).success);
 const custom={mode:'customized',components:[{type:'sprite',style:{spriteSize:96}},{type:'pools',visible:false},{type:'details',expanded:true}]};
 assert.deepEqual(run('render_entities',{presentation:custom}).presentation,custom);
 assert.ok(!Object.hasOwn(result.cards[2].stats,'shotSpeed'));
});
test('rejects executable/unbounded styling and ambiguous compositions',()=>{
 const bad=[
  {mode:'composable',components:[]},
  {mode:'customized',components:[{type:'stats'},{type:'stats'}]},
  {mode:'customized',style:{color:'url(//evil.test)'}},
  {mode:'customized',style:{columns:99}},
  {mode:'composable',components:[{type:'sprite',html:'<script/>'}]},
  {mode:'customized',statColors:{'x-unknown':'#abcdef'}},
 ];
 for(const presentation of bad){
  assert.equal(inputSchemas.render_entities.safeParse({ids,edition,presentation}).success,false);
  assert.throws(()=>run('render_entities',{ids,presentation}),/Invalid presentation arguments/);
 }
});

test('standalone artwork selects only known immutable assets and keeps verified wiki navigation',()=>{
 const artwork=run('render_assets',{style:{spriteSize:110}});
 assert.deepEqual(artwork.presentation,{mode:'composable',components:[{type:'sprite',style:{spriteSize:110}}]});
 assert.ok(artwork.cards[0].wikiUrl.endsWith('/Sacred_Heart'));
 assert.equal(artwork.cards[0].sprite.id,'Isaac/Items/Passive/Sacred Heart.png');
 assert.throws(()=>run('render_assets',{assetId:'https://evil.example/asset.png'}),/Invalid asset ID/);
 assert.throws(()=>run('render_assets',{ids,assetId:artwork.cards[0].sprite.id}),/Specify one entity/);
 const animation=run('render_assets',{ids:['pickup:indexed:Pickups%2FHearts%2FBlended%20Heart'],assetId:'Isaac/Pickups/Hearts/Blended Heart.gif'});
 assert.equal(animation.cards[0].sprite.motion,'animation-capable');
 assert.ok(animation.cards[0].sprite.url.endsWith('Blended%20Heart.gif'));
 assert.equal(animation.cards[0].wikiUrl,'https://bindingofisaacrebirth.wiki.gg/wiki/Blended_Heart');
 assert.ok(outputSchemas.render_assets.safeParse(animation).success);
});
