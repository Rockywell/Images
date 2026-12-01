export function buildCatalog(manifest,shards,knowledge){
 if(!manifest||manifest.schemaVersion!==1||knowledge?.schemaVersion!==1||knowledge.revision!==manifest.knowledgeRevision||shards.some(s=>s.schemaVersion!==1||s.sourceRevision!==manifest.sourceRevision))throw Error('Mixed schema or dataset revisions');
 const entities=shards.flatMap(s=>s.entities),assets=shards.flatMap(s=>s.assets);
 const es=new Map(entities.map(e=>[e.id,e])),as=new Map(assets.map(a=>[a.id,a]));
 if(es.size!==entities.length||as.size!==assets.length||entities.length!==manifest.entityCount||assets.length!==manifest.assetCount||assets.some(a=>!es.get(a.entityId)?.assetRefs.includes(a.id))||entities.some(e=>e.assetRefs.some(id=>as.get(id)?.entityId!==e.id)))throw Error('Catalog integrity failure');
 return {sourceRevision:manifest.sourceRevision,assetBase:manifest.assetBase,entities,assets};
}
