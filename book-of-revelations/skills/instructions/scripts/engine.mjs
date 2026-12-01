// Compatibility facade. Subsystem implementation has a single owner.
export {normalize,bucket,search,list,validateIds} from './entity-engine.mjs';
export {resolveAsset,getAssets} from './asset-engine.mjs';
export {editionCheck,get,interactions,unlocks} from './knowledge-engine.mjs';
export {project} from './presentation-engine.mjs';
