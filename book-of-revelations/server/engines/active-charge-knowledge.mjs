import facts from '../../data/active-charges.json' with {type:'json'};

const editions=new Set(['repentance','repentance-plus']);
const prefixes={repentance:'https://isaacguru.com/wiki/isaac_repentance/c','repentance-plus':'https://isaacguru.com/wiki/isaac/c'};
const numericId=/^collectible:([1-9][0-9]*)$/;

/** Base item only. Never silently substitute from another edition or requested patch. */
export function getActiveChargeFact(entity,edition,{patch}={}){
 if(!editions.has(edition)||!entity||entity.type!=='collectible')return null;
 const snapshot=facts.sources[edition];
 if(patch&&patch!==snapshot.patch)return null;
 const itemId=numericId.exec(entity.id)?.[1]??facts.entityIds[entity.id];
 if(itemId==null)return null;
 const found=facts.editions[edition][itemId];
 if(!found)return null;
 const {reference,...charge}=found;
 return {...charge,verifiedPatch:snapshot.patch,source:reference?prefixes[edition]+itemId:snapshot.url};
}
