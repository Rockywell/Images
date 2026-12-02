export const RESOURCE_URI='ui://book-of-revelations/entities-v12.html';
export const V11_RESOURCE_URI='ui://book-of-revelations/entities-v11.html';
export const V10_RESOURCE_URI='ui://book-of-revelations/entities-v10.html';
export const V9_RESOURCE_URI='ui://book-of-revelations/entities-v9.html';
export const V8_RESOURCE_URI='ui://book-of-revelations/entities-v8.html';
export const V7_RESOURCE_URI='ui://book-of-revelations/entities-v7.html';
export const V6_RESOURCE_URI='ui://book-of-revelations/entities-v6.html';
export const V5_RESOURCE_URI='ui://book-of-revelations/entities-v5.html';
export const V4_RESOURCE_URI='ui://book-of-revelations/entities-v4.html';
export const V3_RESOURCE_URI='ui://book-of-revelations/entities-v3.html';
export const PRIOR_RESOURCE_URI='ui://book-of-revelations/entities-v2.html';
export const LEGACY_RESOURCE_URI='ui://book-of-revelations/entities-v1.html';
export const RESOURCE_MIME='text/html;profile=mcp-app';
export const resourceMeta={ui:{prefersBorder:false,csp:{connectDomains:[],resourceDomains:['https://cdn.jsdelivr.net']}},'openai/widgetCSP':{redirect_domains:['https://bindingofisaacrebirth.wiki.gg','https://isaacguru.com','https://cdn.jsdelivr.net','https://raw.githubusercontent.com']}};
const renderMeta=(invoking,invoked)=>({ui:{resourceUri:RESOURCE_URI},'openai/outputTemplate':RESOURCE_URI,'openai/toolInvocation/invoking':invoking,'openai/toolInvocation/invoked':invoked});
export const descriptors={
 search_entities:{title:'Search Isaac entities',description:'Resolve up to 32 exact names, aliases or misspellings in one request. Returns candidates and ambiguity; does not render.'},
 list_entities:{title:'List Isaac entities',description:'Page through a catalog category or subtype, e.g. mechanic / Curses. Does not prove edition availability and does not render.'},
 get_entities:{title:'Get Isaac entity facts',description:'Fetch canonical IDs and edition-specific facts in one batch. Original records, where present, are returned in legacyReference as edition-unverified evidence only. A populated in-game effect list is not proof of complete stats. Follow cardMechanics research guidance and add independently verified missing stats/effects when rendering. Research guidance accompanies missing or patch-unverified facts; do not use the other edition as a substitute. Excludes unlock spoilers; no widget.'},
 get_assets:{title:'Get Isaac assets',description:'Return exact pinned CDN asset URLs and media types for IDs. Does not download art or render.'},
 get_interactions:{title:'Get Isaac interactions',description:'Retrieve documented interactions between IDs in the specified edition. Missing records do not imply incompatibility. No widget.'},
 get_unlocks:{title:'Get Isaac unlock requirements',description:'Use only on explicit unlock/progression requests. Returns documented requirements and evidence, or unknown. Does not render.'},
 render_entities:{title:'Show Isaac entity cards',description:'Render canonical IDs as detail, comparison, or collection. Omit presentation for the polished default (original asset, header, gold quality, mechanics, and expandable details). Use customized overrides or composable ordered components for selected stats or bespoke layouts; e.g. [{type:"heading"},{type:"stats",statistics:["tears","shotSpeed"]}]. Use cardCopy entries {id,description,descriptionMode,statOverrides,effectLines,synergies,synergyIds} for edition-specific inline Markdown; append context, replace bundled prose while keeping stats, or fill missing summaries after research. Prefer canonical data with no cardCopy. Add only material, researched gaps in actual gameplay stats or mechanics; never repeat quality/stars, pools, type, or existing rows. Use description for context or advice and synergies for interactions. Sources are hidden by default; opt in with customized preserveDefaultOrder and {type:"details",visible:true}, or compose with sources. Use synergyIds for verified links to other canonical items. Use render_assets for sprite-only output. Render only when visually useful.',_meta:renderMeta('Preparing Isaac cards…','Isaac cards ready.')},
 render_assets:{title:'Show original Isaac artwork',description:'Render a standalone original sprite or selected registered animation, without a full entity card. Pass canonical entity IDs; optional exact assetId comes from get_assets for one entity. Images link to the canonical wiki when verified. Do not substitute generic images.',_meta:renderMeta('Loading original Isaac art…','Isaac artwork ready.')}
};
export function resultFor(name,data){
 const rows=data.results??data.cards??data.matches??[];
 const text=name==='render_assets'
  ? 'Isaac artwork: '+rows.map(x=>x.name+(x.sprite?'':' (no matching sprite)')).join(', ')+'.'
  : name==='render_entities'
  ? 'Isaac '+data.layout+': '+rows.map(x=>x.name).join(', ')+'. Exact art and facts are supplied with this result.'
  : rows.length+' '+(name==='get_interactions'?'documented interaction(s)':'result(s)')+(data.edition?' for '+data.edition:'')+(data.research?'; see research guidance for gaps.':'.');
 return {structuredContent:data,content:[{type:'text',text}]};
}
