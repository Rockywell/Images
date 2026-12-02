import data from '../../data/item-reference.json' with {type:'json'};
const own=(o,k)=>o&&Object.hasOwn(o,k)?o[k]:null;
const namespaces={repentance:'isaac_repentance','repentance-plus':'isaac'};
/** Stable artwork identities are kept intact; game data is joined separately for each edition. */
export function itemReference(entity,edition,patch){
 const snapshot=own(data,edition),id=own(snapshot?.entityIds,entity.id);
 if(!id)return null;
 const url='https://isaacguru.com/wiki/'+namespaces[edition]+'/'+id;
 const num=id.slice(1);
 const metadata=id.startsWith('c')?own(snapshot.collectibles,num):null;
 const effects=own(snapshot.effects,id)??[];
 const grants=id.startsWith('c')?own(snapshot.pickupGrants,num):null;
 const sources=[url,...(metadata?[snapshot.sources.itempools,snapshot.sources.items_metadata]:[]),
  ...(effects.length?[snapshot.sources.info_display]:[]),...(grants?[snapshot.sources.items]:[])];
 const match=!patch||patch===snapshot.patch;
 return {url,gameId:id,verifiedPatch:snapshot.patch,match,
  facts:match&&(metadata||effects.length)?{edition,patch:snapshot.patch,quality:metadata?.[0]??null,pools:metadata?.[1]??[],
    effects,...(grants?{stats:grants.stats,pickupGrants:grants}:{}),summaryScope:effects.length?'in-game-summary':grants?'game-fields':'game-metadata',sources}:null};
}
