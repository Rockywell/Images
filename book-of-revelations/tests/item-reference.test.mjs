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
 const [m]=get('Magic Mushroom','repentance-plus').results;
 assert.equal(m.facts.summaryScope,'in-game-summary');
 assert.ok(m.facts.effects.some(x=>x.includes('1.5'))&&!m.facts.effects.some(x=>x.includes('locust')));
 assert.deepEqual(get('Magic Mushroom','repentance').results[0].facts.effects,[]);
 assert.equal(get('Magic Mushroom','repentance-plus','unknown').results[0].facts,null);
 assert.ok(get('Magic Mushroom','repentance-plus').research);
 assert.ok(Object.keys(ref.repentance.entityIds).length>850);
 assert.ok(Object.keys(ref['repentance-plus'].effects).length>700);
});
