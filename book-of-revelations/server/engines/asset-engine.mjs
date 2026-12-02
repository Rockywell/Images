import {getActiveChargeFact} from './active-charge-knowledge.mjs';
import {validateIds} from './entity-engine.mjs';
import {iconDefinitions,semanticIconId} from './semantic-icons.mjs';
import {semanticIconRevision} from './semantic-icon-revision.mjs';
import {heartHudAtlas,heartHudFrames,counterHudAtlas,counterHudFrames,cardHudIcon,pocketCardAtlas} from './pool-icons.mjs';
import {spriteMotion} from './sprite-motion.mjs';
export {semanticIconId} from './semantic-icons.mjs';
const root='https://cdn.jsdelivr.net/gh/Rockywell/Images@';
export function resolveAsset(c,a){
 if(!a||!c.assetBase.startsWith(root)||!/^https:\/\/cdn\.jsdelivr\.net\/gh\/Rockywell\/Images@[0-9a-f]{40}\/$/.test(c.assetBase)||c.assetBase!==root+c.sourceRevision+'/')throw Error('Untrusted asset base');
 if(typeof a.encodedPath!=='string'||!a.encodedPath.startsWith('Isaac/')||a.encodedPath.includes('?')||a.encodedPath.includes('#'))throw Error('Invalid asset path');
 const segments=a.encodedPath.split('/').map(decodeURIComponent);
 if(segments.some(s=>!s||s==='.'||s==='..'||s.includes('/')||s.includes('\\'))||segments.join('/')!==a.id)throw Error('Asset path mismatch');
 return {...a,url:c.assetBase+a.encodedPath,...spriteMotion(c,a)};
}
export function getAssets(c,ids){validateIds(ids);const es=new Map(c.entities.map(e=>[e.id,e])),as=new Map(c.assets.map(a=>[a.id,a]));return {datasetRevision:c.sourceRevision,results:ids.map(id=>{const e=es.get(id);if(!e)return {id,status:'not-found',assets:[]};const assets=e.assetRefs.map(ref=>as.get(ref)).filter(a=>a&&a.entityId===id).map(a=>resolveAsset(c,a));return {id,status:assets.length?'found':'no-assets',assets}})}}

const iconRoot=root;
const customIconPath='book-of-revelations/assets/semantic-icons/';
const commitSha=/^[a-f0-9]{40}$/;
const source='plugin-custom-pixel-art';

function resolvedIcon(c,id,original,revision){
 const d=iconDefinitions[id];
 const originalSprite=original?resolveAsset(c,original):null;
 const hud=Object.hasOwn(heartHudFrames,id)?heartHudFrames[id]:Object.hasOwn(counterHudFrames,id)?counterHudFrames[id]:id==='cards'?cardHudIcon.frame:null;
 const atlas=Object.hasOwn(heartHudFrames,id)?heartHudAtlas:id==='cards'?cardHudIcon:counterHudAtlas;
 if(hud)return {id,label:d.label,color:d.color,url:atlas.url,mediaType:'image/png',provenance:'original-game-hud',frame:{x:hud[0],y:hud[1],width:atlas.frameSize,height:atlas.frameSize,atlasWidth:atlas.width,atlasHeight:atlas.height},...(id==='cards'?{pocketAtlas:pocketCardAtlas}:{}),...(originalSprite?{originalSprite}:{})};
 const useOriginal=Boolean(d.staticOriginal&&originalSprite?.mediaType==='image/png');
 const customPath=customIconPath+(d.art??id)+'.png';
 const url=useOriginal?originalSprite.url:(revision?iconRoot+revision+'/'+customPath:null);
 return {id,label:d.label,color:d.color,url,mediaType:'image/png',provenance:useOriginal?'original-game-sprite':source,...(originalSprite&&!useOriginal?{originalSprite}: {})};
}

/** Concept IDs are independent from fact field names; callers can select any subset. */
export function getSemanticIcons(c,{customRevision=semanticIconRevision}={}){
 if(customRevision!==null&&!commitSha.test(customRevision))throw Error('Invalid semantic-icon CDN revision');
 const originals=new Map((c.assets??[]).filter(a=>a.role==='sprite').map(a=>[a.id,a]));
 return Object.fromEntries(Object.entries(iconDefinitions).map(([id,d])=>[id,resolvedIcon(c,id,originals.get(d.original),customRevision)]));
}

export function getSemanticIcon(c,concept,options){
 const id=semanticIconId(concept);
 return id?getSemanticIcons(c,options)[id]:null;
}

const rechargeFilename={
 damage:'Damage.png','one-use':'One Time.png',time:'Time.png',unlimited:'Unlimited.png',variable:'Variable.gif'
};
/** Compose verified base charge facts with existing original recharge-bar artwork. */
export function getActiveCharge(c,entity,edition,options){
 const charge=getActiveChargeFact(entity,edition,options);
 if(!charge)return null;
 const filename=charge.kind==='rooms'?charge.pips+' Rooms.png':rechargeFilename[charge.kind];
 const id=filename&&'Isaac/Mechanics/Recharge Bars/Recharge '+filename;
 const asset=id&&c.assets.find(a=>a.id===id&&a.role==='sprite');
 return {...charge,sprite:asset?{...resolveAsset(c,asset),width:60,height:270,provenance:'original-game-sprite'}:null};
}

export {poolIconsFor} from './pool-icons.mjs';
