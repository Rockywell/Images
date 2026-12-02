import test from 'node:test';
import assert from 'node:assert/strict';
import {execute} from '../scripts/lookup.mjs';
import ref from '../data/item-reference.json' with {type:'json'};
const nameId=q=>execute('search',{queries:[q]})[0].matches[0].id;
const get=(q,edition,patch)=>execute('get',{edition,ids:[nameId(q)],...(patch?{patch}:{})});

test('Book of Revelations joins its stable artwork ID to verified effects and five original pools in both editions',()=>{
 for(const edition of ['repentance','repentance-plus']){
  const [x]=get('Book of Revelations',edition).results;
  assert.match(x.id,/^collectible:indexed:/);
  assert.equal(x.status,'verified-mechanics');
  assert.equal(x.facts.quality,3);
  assert.equal(x.charge.pips,6);
  assert.deepEqual(x.facts.pools,['Treasure Room','Angel Room','Library','Greed Treasure Room','Greed Angel Room']);
  assert.ok(x.facts.effects.some(e=>e.includes('Soul Heart'))&&x.facts.effects.some(e=>e.includes('Harbinger')));
  assert.match(x.editionReference,edition==='repentance'?/isaac_repentance\/c78$/:/isaac\/c78$/);
 }
});

test('editions have independently joined quality, pools and mechanics, without leaking conditional lines',()=>{
 const old=get('The Inner Eye','repentance').results[0],plus=get('The Inner Eye','repentance-plus').results[0];
 assert.equal(old.facts.quality,2);
 assert.equal(plus.facts.quality,3);
 const m=get('Magic Mushroom','repentance-plus','unknown').results[0];
 assert.equal(m.facts,null);
 assert.ok(get('Magic Mushroom','repentance-plus','unknown').research);
 const bundled=ref['repentance-plus'].effects.c12;
 assert.ok(bundled.some(line=>line.includes('1.5'))&&!bundled.some(line=>line.includes('locust')));
 assert.equal(ref.repentance.effects.c12,undefined);
 assert.ok(Object.keys(ref.repentance.entityIds).length>850);
 assert.ok(Object.keys(ref['repentance-plus'].effects).length>700);
});

test('Sausage joins edition-scoped researched stats with verified original pickup fields',()=>{
 for(const edition of ['repentance','repentance-plus']){
  const x=get('Sausage',edition).results[0];
  assert.deepEqual(x.facts.stats,{redHeartContainers:1,flatDamage:.5,tears:.5,shotSpeed:.16,range:2.5,speed:.2,luck:1});
  assert.equal(x.facts.pickupGrants.redHeartRefillHalfUnits,99);
  assert.equal(x.facts.quality,3);
  assert.ok(x.facts.effects.some(row=>row.includes('fully')||row.includes('Fully')));
  assert.ok(x.facts.effects.some(row=>row.includes('Planetarium')));
  assert.deepEqual(execute('render',{ids:[x.id],edition}).cards[0].stats,x.facts.stats);
  assert.match(x.facts.sources.find(x=>x.endsWith('/items.xml')),/TBoIR-resources/);
 }
});
test('fixed pickup grants survive across both snapshots and partial effects still prompt research',()=>{
 for(const edition of ['repentance','repentance-plus']){
  const x=get('A Quarter',edition).results[0];
  assert.equal(x.facts.stats.coins,25);
  assert.match(x.cardMechanics.instruction,/numeric stats and nonnumeric effects separately/);
  assert.ok(Object.keys(ref[edition].pickupGrants).length>75);
 }
 const all=get('The Inner Eye','repentance-plus').results[0];
 assert.equal(all.cardMechanics.hasEffects,true);
 assert.match(all.cardMechanics.instruction,/cardCopy/);
});

test('exact original mechanics are addressable without silently claiming their edition, and are not auto-rendered',()=>{
 const id=nameId('Sausage');
 for(const edition of ['repentance','repentance-plus']){
  const x=execute('get',{ids:[id],edition}).results[0];
  assert.equal(x.legacyReference.edition,null);
  assert.match(x.legacyReference.entries[0].fields.Effects,/0[.]2 Shot Speed/);
  assert.equal(x.facts.stats.shotSpeed,.16);
  assert.equal(execute('render',{ids:[id],edition}).cards[0].legacyReference,undefined);
 }
 const birth=get('Birthright','repentance-plus').results[0];
 assert.equal(birth.legacyReference.edition,null);
 assert.ok(birth.legacyReference.entries[0].fields.Effects);
});

test('verified legacy-backed item stats appear in default rendering, without repeating typed stats as effects',()=>{
 const expected={
  "Cricket's Head":{flatDamage:.5,damageMultiplier:1.5},
  'Magic Mushroom':{redHeartContainers:1,flatDamage:.3,damageMultiplier:1.5,range:2.5,speed:.3},
  'The Pact':{blackHearts:2,flatDamage:.5,tears:.7},
  'The Halo':{redHeartContainers:1,flatDamage:.3,tears:.2,range:1.5,speed:.3},
 };
 const ids=Object.keys(expected).map(nameId);
 for(const edition of ['repentance','repentance-plus']){
  const lookup=execute('get',{edition,ids});
  const rendered=execute('render',{edition,ids});
  for(const [i,[name,stats]] of Object.entries(expected).entries()){
   const row=lookup.results[i];
   const card=rendered.cards.find(card=>card.id===ids[i]);
   assert.ok(card,name);
   assert.deepEqual(row.facts.stats,stats,name);
   assert.deepEqual(card.stats,stats,name);
   assert.ok(row.facts.sources.some(url=>url.includes(edition==='repentance'?'/isaac_repentance/':'/isaac/c')),name);
   assert.equal(row.legacyReference.edition,null,name);
   assert.ok(!(row.facts.effects??[]).some(line=>/damage multiplier/i.test(line)),name);
  }
  assert.match(lookup.results[1].facts.effects.join(' '),/Restores all Red Heart health.*25% larger/);
  assert.equal(lookup.results[1].facts.pickupGrants.redHeartRefillHalfUnits,100);
  assert.equal(lookup.results[3].facts.pickupGrants.redHeartRefillHalfUnits,4);
 }
 assert.notEqual(get('The Halo','repentance').results[0].facts.quality,get('The Halo','repentance-plus').results[0].facts.quality);
});
