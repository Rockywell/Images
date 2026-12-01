import {search,list,getAssets,get,interactions,unlocks,project} from './engine.mjs';
export function executeTool(c,k,name,p={}){
 if(!p||typeof p!=='object'||Array.isArray(p))throw Error('Expected arguments object');
 switch(name){
 case 'search_entities': return {datasetRevision:c.sourceRevision,results:search(c,p.queries,p)};
 case 'list_entities': return {datasetRevision:c.sourceRevision,...list(c,p)};
 case 'get_entities': return get(c,k,p.ids,{edition:p.edition,patch:p.patch});
 case 'get_assets': return getAssets(c,p.ids);
 case 'get_interactions': return interactions(k,p.ids,p.edition);
 case 'get_unlocks': return unlocks(c,k,p.ids,p.edition);
 case 'render_entities': return project(get(c,k,p.ids,{edition:p.edition,patch:p.patch}),{layout:p.layout,interactions:p.includeInteractions&&p.ids.length>=2&&p.ids.length<=16?interactions(k,p.ids,p.edition):null});
 default: throw Error('Unknown operation');
 }
}
