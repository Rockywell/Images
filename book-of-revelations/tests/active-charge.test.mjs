import assert from 'node:assert/strict';
import {test} from 'node:test';
import {catalog} from '../scripts/lookup.mjs';
import {getActiveCharge,resolveAsset} from '../server/engines/asset-engine.mjs';
import {getActiveChargeFact} from '../server/engines/active-charge-knowledge.mjs';

const byName=name=>catalog.entities.find(x=>x.name===name&&x.subtype==='Active');
const charge=(name,edition='repentance-plus',options)=>getActiveCharge(catalog,byName(name),edition,options);

test('fixed charges use the exact pinned original recharge asset, independent of the item sprite',()=>{
 const d6=charge('The D6');
 assert.equal(d6.kind,'rooms');
 assert.equal(d6.pips,6);
 assert.equal(d6.minimumPips,6);
 const e=catalog.assets.find(a=>a.id==='Isaac/Mechanics/Recharge Bars/Recharge 6 Rooms.png');
 assert.equal(d6.sprite.url,resolveAsset(catalog,e).url);
 assert.deepEqual([d6.sprite.width,d6.sprite.height],[60,270]);
 assert.equal(d6.sprite.provenance,'original-game-sprite');
 assert.equal(charge('Book of Revelations').pips,6);
 const official=getActiveChargeFact({type:'collectible',id:'collectible:105'},'repentance-plus');
 assert.equal(official.pips,6);
 assert.equal(getActiveCharge({...catalog,assets:[]},byName('The D6'),'repentance-plus').sprite,null);
});

test('edition changes, requested patch and unknown or non-active mechanics never fall back',()=>{
 assert.equal(charge('Void','repentance').pips,6);
 assert.equal(charge('Void','repentance-plus').pips,4);
 assert.equal(charge('The Bean','repentance').pips,1);
 assert.deepEqual([charge('The Bean').kind,charge('The Bean').pips,charge('The Bean').cooldownTicks],['time',null,120]);
 assert.equal(charge('The D6','repentance-plus',{patch:'1.9.7.15'}).verifiedPatch,'1.9.7.15');
 assert.equal(charge('The D6','repentance-plus',{patch:'9.0.0'}),null);
 assert.equal(charge('Book of Virtues'),null);
 assert.equal(charge('unknown'),null);
 assert.equal(getActiveChargeFact({type:'collectible',id:'collectible:182'},'repentance-plus'),null);
 assert.equal(getActiveChargeFact({type:'pickup',id:'collectible:105'},'repentance-plus'),null);
});

test('partial, variable, special currency, one-use, zero, floor and damage are distinct',()=>{
 for(const name of ['Everything Jar','Larynx']){
  const partial=charge(name);
  assert.equal(partial.pips,12);
  assert.equal(partial.minimumPips,1);
  assert.match(partial.sprite.id,/Recharge 12 Rooms/);
 }
 const blanket=charge('Blank Card');
 assert.deepEqual([blanket.kind,blanket.pips,blanket.defaultPips],['variable',null,4]);
 assert.equal(blanket.sprite.motion,'animation-capable');
 assert.deepEqual([charge('Eraser').kind,charge('Eraser').pips,charge('Eraser').sprite],['floor',null,null]);
 assert.deepEqual([charge('Alabaster Box').kind,charge('Alabaster Box').pips,charge('Alabaster Box').requirement],['special',null,12]);
 assert.deepEqual([charge('Diplopia').kind,charge('Diplopia').pips],['one-use',null]);
 assert.deepEqual([charge("Eden's Soul").kind,charge("Eden's Soul").pips,charge("Eden's Soul").oneUse],['rooms',12,true]);
 assert.deepEqual([charge('How to Jump').kind,charge('How to Jump').pips],['unlimited',0]);
 assert.equal(charge('Berserk!').kind,'damage');
});

test('verified source covers almost the entire indexed active-art catalog in both snapshots',()=>{
 const indexed=catalog.entities.filter(e=>e.subtype==='Active');
 for(const edition of ['repentance','repentance-plus']){
  const unknown=indexed.filter(e=>!getActiveChargeFact(e,edition)).map(e=>e.name);
  assert.deepEqual(unknown,['Book of Virtues']);
 }
});
