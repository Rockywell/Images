import {validateIds} from './entity-engine.mjs';
import {getAssets,getActiveCharge} from './asset-engine.mjs';
import {itemReference} from './item-reference.mjs';
export function editionCheck(edition){if(!['repentance','repentance-plus'].includes(edition))throw Error('Explicit edition required')}
export function get(c,k,ids,{edition,patch,includeUnlocks=false}={}){
 editionCheck(edition);validateIds(ids);if(patch!==undefined&&(typeof patch!=='string'||patch.length>64))throw Error('Invalid patch');const es=new Map(c.entities.map(e=>[e.id,e])),as=getAssets(c,ids).results;
 const related=new Map(ids.map(id=>[id,new Map()]));
 for(const record of k.interactions){if(!record.editions.includes(edition))continue;for(const id of record.ids){const links=related.get(id);if(!links)continue;for(const target of record.ids){const entity=es.get(target);if(target!==id&&entity)links.set(target,{id:target,name:entity.name});}}}

 return {edition,patch:patch??null,datasetRevision:c.sourceRevision,knowledgeRevision:k.revision,results:ids.map((id,i)=>{
  const entity=es.get(id);if(!entity)return {id,status:'not-found'};
  const reference=itemReference(entity,edition,patch);
  const typedIdentity=reference?.gameId?'collectible:'+reference.gameId.slice(1):null;
  const raw=k.entities[id]?.[edition]??(reference?.gameId?.startsWith('c')?k.entities[typedIdentity]?.[edition]:null);
  const curated=patch&&raw?.patch!==patch?null:raw;
  const metadata=reference?.facts;
  const facts=curated?{...metadata,...curated,...(metadata?.stats||curated.stats?{stats:{...metadata?.stats,...curated.stats}}:{}),sources:[...new Set([...(curated.sources??[]),...(metadata?.sources??[])])],summaryScope:'curated'}:metadata?{...metadata}:null;
  if(facts&&!includeUnlocks)delete facts.unlock;
  const status=curated||metadata?.effects?.length||Object.keys(metadata?.stats??{}).length?'verified-mechanics':
   patch&&(raw||reference&&!reference.match)?'edition-only':'indexed-only';
  const charge=getActiveCharge(c,entity,edition,{patch});
  const notes=status==='edition-only'?['The selected patch has no matching bundled mechanics.']:[];
  return {id,status,entity,facts,assets:as[i].assets,...(reference?{editionReference:reference.url}:{}),
   ...(charge?{charge}:{}),related:[...related.get(id).values()].slice(0,12),notes};
 })};

}
export function interactions(k,ids,edition){editionCheck(edition);validateIds(ids,2,16);const set=new Set(ids),matches=k.interactions.filter(x=>x.editions.includes(edition)&&x.ids.every(id=>set.has(id)));return {edition,status:matches.length?'partial-documented':'not-documented',complete:false,matches}}
export function unlocks(c,k,ids,edition){const d=get(c,k,ids,{edition,includeUnlocks:true});return {...d,results:d.results.map(r=>({id:r.id,status:r.facts?.unlock?'verified':r.status==='not-found'?'not-found':'unknown',unlock:r.facts?.unlock??null,sources:r.facts?.sources??[]}))}}
