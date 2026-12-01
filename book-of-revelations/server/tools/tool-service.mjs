import {researchGap} from '../engines/research-policy.mjs';
import {search,list,getAssets,get,interactions,unlocks,project} from '../engines/engine.mjs';
export function executeTool(c,k,name,p={}){
 if(!p||typeof p!=='object'||Array.isArray(p))throw Error('Expected arguments object');
 switch(name){
 case 'search_entities': return {datasetRevision:c.sourceRevision,results:search(c,p.queries,p)};
 case 'list_entities': return {datasetRevision:c.sourceRevision,...list(c,p)};
 case 'get_entities': {
  const data=get(c,k,p.ids,{edition:p.edition,patch:p.patch});
  if(data.results.some(r=>r.status!=='verified-mechanics')) data.research=researchGap(p.edition,'One or more records are missing, indexed only, or not verified for the requested patch.');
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
 case 'render_entities': return project(get(c,k,p.ids,{edition:p.edition,patch:p.patch}),{layout:p.layout,interactions:p.includeInteractions&&p.ids.length>=2&&p.ids.length<=16?interactions(k,p.ids,p.edition):null});
 default: throw Error('Unknown operation');
 }
}
