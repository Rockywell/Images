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

test('default, composed and standalone artwork use the same charge rail and motion data',()=>{
 const d6='collectible:indexed:Items%2FActive%2FThe%20D6', passive='collectible:182';
 const standard=run('render_entities',{ids:[d6]});
 assert.equal(standard.cards[0].charge?.pips,6);
 assert.equal(standard.cards[0].wikiUrl,'https://bindingofisaacrebirth.wiki.gg/wiki/The_D6');
 assert.match(standard.cards[0].charge.sprite.url,/Recharge%206%20Rooms\.png$/);
 assert.equal(standard.cards[0].charge.sprite.provenance,'original-game-sprite');
 const alone=run('render_assets',{ids:[d6]});
 assert.deepEqual(alone.cards[0].charge,standard.cards[0].charge);
 assert.deepEqual(run('get_entities',{ids:[d6]}).results[0].charge,standard.cards[0].charge);
 const comparison=run('render_entities',{ids:[d6,passive],presentation:{mode:'composable',components:[{type:'sprite'}]}});
 assert.equal(comparison.cards[0].charge.pips,6);
 assert.equal(comparison.cards[1].charge,undefined);
 const animation=run('render_assets',{ids:['pickup:indexed:Pickups%2FHearts%2FBlended%20Heart']}).cards[0].sprite;
 assert.match(animation.poster.url,/sprite-posters\/[a-f0-9]{20}\.png$/);
 assert.equal(animation.mediaType,'image/gif');
});

test('render-only copy validates canonical targets and does not mutate underlying knowledge',()=>{
 const cardCopy=[{id:ids[0],description:'A useful note.',descriptionMode:'replace',
  synergyIds:[ids[2]]}];
 const view=run('render_entities',{ids,cardCopy});
 assert.deepEqual(view.cardCopy,{edition,patch:null,entries:[{...cardCopy[0],synergyLinks:[{id:ids[2],name:'Brimstone'}]}]});
 assert.deepEqual(view.cards,run('render_entities',{ids}).cards);
 assert.ok(outputSchemas.render_entities.safeParse(view).success);
 assert.throws(()=>run('render_entities',{cardCopy:[{id:ids[2],description:'wrong card'}]}),/Invalid cardCopy ID/);
 assert.throws(()=>run('render_entities',{cardCopy:[{id:ids[0],synergyIds:['bad-id']}]}),/Invalid synergy ID/);
 assert.throws(()=>run('render_entities',{cardCopy:[{id:ids[0],synergyIds:[ids[0]]}]}),/Invalid presentation arguments/);
});

test('quality cannot be authored as a stat or effect badge; redundant effects are discarded',()=>{
 const copy=entry=>run('render_entities',{cardCopy:[{id:ids[0],...entry}]});
 assert.throws(()=>copy({statOverrides:{quality:4}}),/Invalid presentation arguments/);
 assert.throws(()=>copy({effectLines:[{text:'Quality 4',icon:'quality'}]}),/Invalid presentation arguments/);
 const effects=copy({statOverrides:{flatDamage:1},effectLines:[
  {text:'Quality: ★★★★'},{text:'This item is quality 4.'},{text:'HOMING TEARS!'},
  {text:'Rolls a quality 4 item when activated.'},{text:'Rolls a quality 4 item when activated!'}
 ]}).cardCopy.entries[0];
 assert.equal(effects.statOverrides,undefined);
 assert.deepEqual(effects.effectLines,[{text:'Rolls a quality 4 item when activated.'}]);
 assert.equal(copy({effectLines:[{text:'Tier 4'}]}).cardCopy,undefined);
});
