import {validateIds} from './entity-engine.mjs';
const root='https://cdn.jsdelivr.net/gh/Rockywell/Images@';
export function resolveAsset(c,a){
 if(!a||!c.assetBase.startsWith(root)||!/^https:\/\/cdn\.jsdelivr\.net\/gh\/Rockywell\/Images@[0-9a-f]{40}\/$/.test(c.assetBase)||c.assetBase!==root+c.sourceRevision+'/')throw Error('Untrusted asset base');
 if(typeof a.encodedPath!=='string'||!a.encodedPath.startsWith('Isaac/')||a.encodedPath.includes('?')||a.encodedPath.includes('#'))throw Error('Invalid asset path');
 const segments=a.encodedPath.split('/').map(decodeURIComponent);
 if(segments.some(s=>!s||s==='.'||s==='..'||s.includes('/')||s.includes('\\'))||segments.join('/')!==a.id)throw Error('Asset path mismatch');
 return {...a,url:c.assetBase+a.encodedPath,motion:a.mediaType==='image/gif'?'animation-capable':'unverified'};
}
export function getAssets(c,ids){validateIds(ids);const es=new Map(c.entities.map(e=>[e.id,e])),as=new Map(c.assets.map(a=>[a.id,a]));return {datasetRevision:c.sourceRevision,results:ids.map(id=>{const e=es.get(id);if(!e)return {id,status:'not-found',assets:[]};const assets=e.assetRefs.map(ref=>as.get(ref)).filter(a=>a&&a.entityId===id).map(a=>resolveAsset(c,a));return {id,status:assets.length?'found':'no-assets',assets}})}}
