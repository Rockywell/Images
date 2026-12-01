export function project(d,{layout='auto',interactions=null}={}){
 if(!['auto','detail','comparison','collection'].includes(layout))throw Error('Unknown layout');
 const resolved=layout==='auto'?(d.results.length===1?'detail':'comparison'):layout;
 if(resolved==='detail'&&d.results.length!==1)throw Error('Detail requires one entity');
 return {schemaVersion:1,edition:d.edition,patch:d.patch??null,datasetRevision:d.datasetRevision,knowledgeRevision:d.knowledgeRevision,layout:resolved,cards:d.results.map(r=>({id:r.id,name:r.entity?.name??r.id,type:r.entity?.type??null,subtype:r.entity?.subtype??null,status:r.status,quality:r.facts?.quality??null,quote:r.facts?.quote??null,stats:r.facts?.stats??{},effects:r.facts?.effects??[],pools:r.facts?.pools??[],sources:r.facts?.sources??[],sprite:r.assets?.find(a=>a.role==='sprite')??null,assets:r.assets??[],notes:r.notes??[],related:r.related??[]})),interactions};
}
