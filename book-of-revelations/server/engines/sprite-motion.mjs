import {spriteMotionIndex} from './sprite-motion-index.mjs';
import {spritePosterRevision} from './sprite-poster-revision.mjs';

// Preserve the canonical URL. Optional first-frame data is consumed only by the local widget.
export function spriteMotion(catalog,asset){
 const audited=catalog.sourceRevision===spriteMotionIndex.sourceRevision&&
  Object.hasOwn(spriteMotionIndex.assets,asset.id)?spriteMotionIndex.assets[asset.id]:null;
 const mediaType=audited?.mediaType??asset.mediaType;
 const motion=audited?.motion??(mediaType==='image/gif'?'animation-capable':'unverified');
 const poster=audited?.poster&&/^[a-f0-9]{20}\.png$/.test(audited.poster)&&/^[a-f0-9]{40}$/.test(spritePosterRevision)
  ?{mediaType:'image/png',url:'https://cdn.jsdelivr.net/gh/Rockywell/Images@'+spritePosterRevision+'/book-of-revelations/assets/sprite-posters/'+audited.poster}
  :null;
 return {mediaType,motion,...(poster?{poster}:{})};
}
