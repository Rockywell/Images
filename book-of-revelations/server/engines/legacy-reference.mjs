import legacy from '../../data/legacy-reference.json' with {type:'json'};
// Missing edition provenance is kept explicit. The view never confuses these
// records with current stats, pools, charge or other edition-filtered facts.
const safeFields=fields=>Object.fromEntries(Object.entries(fields).flatMap(([key,value])=>{
 if(/unlock|achievement|prerequisite/i.test(key))return [];
 if(value&&typeof value==='object'&&!Array.isArray(value))return [[key,safeFields(value)]];
 return [[key,value]];
}));
export function getLegacyReference(id){
 const entries=Object.hasOwn(legacy.records,id)?legacy.records[id]:null;
 return entries?{source:legacy.source,edition:null,entries:entries.map(({sourceKey,fields})=>({sourceKey,fields:safeFields(fields)})),
  instruction:'Original mechanics supplied for research only; edition unverified. Cross-check independently before rendering any of these values. Do not reveal unlocks unless asked.'}:null;
}
