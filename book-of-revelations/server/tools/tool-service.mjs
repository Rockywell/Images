import {researchGap} from '../engines/research-policy.mjs';
import {search,list,getAssets,get,interactions,unlocks,project} from '../engines/engine.mjs';
import {getSemanticIcons} from '../engines/asset-engine.mjs';
import {inputSchemas} from './schemas.mjs';
export function executeTool(c,k,name,p={}){
 if(!p||typeof p!=='object'||Array.isArray(p))throw Error('Expected arguments object');
 switch(name){
 case 'search_entities': return {datasetRevision:c.sourceRevision,results:search(c,p.queries,p)};
 case 'list_entities': return {datasetRevision:c.sourceRevision,...list(c,p)};
 case 'get_entities': {
  const data=get(c,k,p.ids,{edition:p.edition,patch:p.patch});
  if(data.results.some(r=>r.status!=='verified-mechanics'||r.facts?.summaryScope==='in-game-summary')) data.research=researchGap(p.edition,'Some results have only game metadata or a short in-game summary, or are not verified for this patch.');
  return data;
 }
 case 'get_assets': return getAssets(c,p.ids);
 case 'get_interactions': {
  const data=interactions(k,p.ids,p.edition);
  return {...data,research:researchGap(p.edition,'Bundled interaction coverage is partial. Missing records are not evidence of incompatibility.')};
 }
 case 'get_unlocks': {
  const data=unlocks(c,k,p.ids,p.edition);
  if(data.results.some(r=>r.status!=='verified')) data.research=researchGap(p.edition,'One or more requested prerequisites are not verified.');
  return data;
 }
 case 'render_entities': {
  p=renderInput(name,p);
  const data=get(c,k,p.ids,{edition:p.edition,patch:p.patch});
  if(p.cardCopy?.some(entry=>!data.results.some(r=>r.id===entry.id&&r.status!=='not-found')))throw Error('Invalid cardCopy ID: use a canonical ID included in this render');
  const synergyIds=new Set(p.cardCopy?.flatMap(entry=>entry.synergyIds??[])??[]);
  const synergyTargets=new Map(synergyIds.size?c.entities.filter(e=>synergyIds.has(e.id)).map(e=>[e.id,e.name]):[]);
  if(synergyTargets.size!==synergyIds.size)throw Error('Invalid synergy ID: use a canonical entity ID from search_entities');
  const entries=p.cardCopy?.map(entry=>entry.synergyIds?{...entry,synergyLinks:entry.synergyIds.map(id=>({id,name:synergyTargets.get(id)}))}:entry);
  return project(data,{layout:p.layout,presentation:p.presentation??null,icons:getSemanticIcons(c),
   cardCopy:entries?{edition:data.edition,patch:data.patch??null,entries}:null,
   interactions:p.includeInteractions&&p.ids.length>=2&&p.ids.length<=16?interactions(k,p.ids,p.edition):null});
 }
 case 'render_assets': {
  p=renderInput(name,p);
  if(p.assetId&&p.ids.length!==1)throw Error('Specify one entity when selecting an asset ID');
  const data=get(c,k,p.ids,{edition:p.edition,patch:p.patch});
  if(p.assetId&&!data.results[0]?.assets?.some(a=>a.id===p.assetId))throw Error('Invalid asset ID for the selected entity');
  return project(data,{layout:p.ids.length===1?'detail':'collection',assetChoice:p.assetId,
   presentation:{mode:'composable',components:[{type:'sprite',...(p.style?{style:p.style}:{})}]}});
 }
 default: throw Error('Unknown operation');
 }
}

function renderInput(name,p){
 const parsed=inputSchemas[name].safeParse(p);
 if(!parsed.success){
  const issue=parsed.error.issues[0];
  throw Error('Invalid presentation arguments: '+[issue.path.join('.'),issue.message].filter(Boolean).join(': '));
 }
 return parsed.data;
}
