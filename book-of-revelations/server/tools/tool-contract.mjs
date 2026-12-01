export const RESOURCE_URI='ui://book-of-revelations/entities-v1.html';
export const RESOURCE_MIME='text/html;profile=mcp-app';
export const resourceMeta={ui:{prefersBorder:true,csp:{connectDomains:[],resourceDomains:['https://cdn.jsdelivr.net']}}};
export const descriptors={
 search_entities:{title:'Search Isaac entities',description:'Resolve up to 32 exact names, aliases or misspellings in one request. Returns candidates and ambiguity; does not render.'},
 list_entities:{title:'List Isaac entities',description:'Page through a catalog category or subtype, e.g. mechanic / Curses. Does not prove edition availability and does not render.'},
 get_entities:{title:'Get Isaac entity facts',description:'Fetch canonical IDs and edition-specific facts in one batch. Research guidance accompanies missing or patch-unverified facts; do not use the other edition as a substitute. Excludes unlock spoilers; no widget.'},
 get_assets:{title:'Get Isaac assets',description:'Return exact pinned CDN asset URLs and media types for IDs. Does not download art or render.'},
 get_interactions:{title:'Get Isaac interactions',description:'Retrieve documented interactions between IDs in the specified edition. Missing records do not imply incompatibility. No widget.'},
 get_unlocks:{title:'Get Isaac unlock requirements',description:'Use only on explicit unlock/progression requests. Returns documented requirements and evidence, or unknown. Does not render.'},
 render_entities:{title:'Show Isaac entity cards',description:'After resolving and retrieving entity data, display selected canonical IDs in a single inline detail, comparison or collection component. Includes exact CDN sprites, alternate media, expandable details, and edition selector. Call only when visual presentation is useful.',_meta:{ui:{resourceUri:RESOURCE_URI},'openai/toolInvocation/invoking':'Preparing Isaac cards…','openai/toolInvocation/invoked':'Isaac cards ready.'}}
};
export function resultFor(name,data){
 const rows=data.results??data.cards??data.matches??[];
 const text=name==='render_entities'
  ? 'Isaac '+data.layout+': '+rows.map(x=>x.name).join(', ')+'. Exact art and facts are supplied with this result.'
  : rows.length+' '+(name==='get_interactions'?'documented interaction(s)':'result(s)')+(data.edition?' for '+data.edition:'')+(data.research?'; see research guidance for gaps.':'.');
 return {structuredContent:data,content:[{type:'text',text}]};
}
