// Transport-neutral view model. The widget reuses this after edition changes.
import {iconDefinitions} from './semantic-icons.mjs';
import {poolIconsFor} from './pool-icons.mjs';
const meta=(concept,label,format='delta',direction='higher')=>({concept,label,color:iconDefinitions[concept].color,format,direction});
export const statMeta=Object.freeze({
 damage:meta('damage','Damage'), flatDamage:meta('damage','Flat damage'),
 damageMultiplier:meta('damage','Damage multiplier','multiplier'),
 tears:meta('tears','Tears'), fireRate:meta('tears','Fire rate'), fireRateMultiplier:meta('tears','Fire rate multiplier','multiplier'), tearDelay:meta('tears','Tear delay','delta','lower'),
 shotSpeed:meta('shotSpeed','Shot speed'), range:meta('range','Range'), speed:meta('speed','Movement speed'), movementSpeed:meta('speed','Movement speed'), luck:meta('luck','Luck'),
 health:meta('health','Health'), redHeartContainers:meta('redHeart','Red Heart containers'), soulHearts:meta('soulHeart','Soul hearts'), blackHearts:meta('blackHeart','Black hearts'), eternalHearts:meta('eternalHeart','Eternal Hearts'),
 bombs:meta('bombs','Bombs'), keys:meta('keys','Keys'), coins:meta('coins','Coins'), cards:meta('cards','Cards'),
 activeCharge:meta('activeCharge','Active charge','number','neutral'), quality:meta('quality','Quality','number','neutral'),
 auraDamagePerTick:meta('damage','Aura damage/tick','number','neutral'), auraTicksPerSecond:meta('tears','Aura ticks/sec','number','neutral'),
 beamDamageTicks:meta('damage','Beam ticks','number','neutral'), beamDurationSecondsApprox:meta('tears','Beam duration (s)','number','neutral'),
});
export const effectLineKey=text=>typeof text==='string'?text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim():'';
export function repeatsCardMetadata(text){
 const key=effectLineKey(text);
 return /^(?:(?:this item |it )?(?:is |has )?(?:a )?(?:an? )?(?:item )?(?:quality|tier|q) ?[0-4](?: item| collectible| trinket| quality| tier)?|[0-4] (?:star|stars|quality|tier)(?: item| collectible| trinket)?|(?:this item |it )?(?:is |has )?(?:a )?[0-4] stars?(?: item| collectible| trinket| quality| tier)?)$/.test(key)
  || (/^[\s*:_–—-]*(?:quality|item quality|tier|item tier)\s*[:：]?\s*[★☆⭐]+[\s.!]*$/iu.test(text));
}
// Map only documented bundled effects. Never infer mechanics from free-form labels.
const effectConcepts=new Map([
 ['Adds a filled red-heart container and restores red-heart health.',['redHeart']],
 ['Adds a Red Heart container and fully restores Red Heart health.',['redHeart']],
 ['Fully restores Red Heart health on pickup.',['redHeart']],
 ['Homing tears.',['homing']],
 ['Homing tears',['homing']],
 ['On use, grants one Soul Heart.',['soulHeart']],
 ['Restores one red heart to the user, or two if the user is Tainted Magdalene.',['redHeart']],
 ['Homing tears with a damaging aura that scales with tear size.',['homing']],
 ['Charged piercing, spectral beam replaces tears.',['activeCharge','piercing','spectral']],
 ['A second copy increases beam width and damage; further copies add flat damage.',['damage']],
]);
const wikiOrigin='https://bindingofisaacrebirth.wiki.gg';
const verifiedArticles=new Map([
 ['collectible:indexed:Items%2FActive%2FThe%20D6','/wiki/The_D6'],
 ['pickup:indexed:Pickups%2FHearts%2FBlended%20Heart','/wiki/Blended_Heart'],
 ['pickup:indexed:Pickups%2FHearts%2FBlack%20Heart','/wiki/Black_Heart'],
]);
function wikiLink(sources,id) {
 for(const src of sources) {
  try {const url=new URL(src);if(url.origin===wikiOrigin&&url.pathname.startsWith('/wiki/')&&!url.search)return url.href;} catch {}
 }
 return verifiedArticles.has(id)?wikiOrigin+verifiedArticles.get(id):null;
}
const roleRenderers=['auto','detail','comparison','collection'];
export function project(d,{layout='auto',interactions=null,presentation=null,icons={},assetChoice=null,cardCopy=null}={}){
 if(!roleRenderers.includes(layout))throw Error('Unknown layout');
 const resolved=layout==='auto'?(d.results.length===1?'detail':'comparison'):layout;
 if(resolved==='detail'&&d.results.length!==1)throw Error('Detail requires one entity');
 return {
  schemaVersion:1,edition:d.edition,patch:d.patch??null,datasetRevision:d.datasetRevision,
  knowledgeRevision:d.knowledgeRevision,layout:resolved,presentation,icons,statMeta,interactions,...(cardCopy?{cardCopy}:{}),
  cards:d.results.map(r=>{
   const sources=r.facts?.sources??[], assets=r.assets??[];
   const sprite=assetChoice?assets.find(a=>a.id===assetChoice)??null:assets.find(a=>a.role==='sprite')??null;
   const name=r.entity?.name??r.id, wikiUrl=wikiLink(sources,r.id);
   return {id:r.id,name,type:r.entity?.type??null,subtype:r.entity?.subtype??null,status:r.status,
    quality:r.facts?.quality??null,quote:r.facts?.quote??null,stats:r.facts?.stats??{},effects:r.facts?.effects??[],
    effectConcepts:(r.facts?.effects??[]).map(effect=>effectConcepts.get(effect)??[]),
    pools:r.facts?.pools??[],poolIcons:poolIconsFor(r.facts?.pools??[]),sources,sprite,assets,...(r.editionReference?{editionReference:r.editionReference}:{}),...(r.charge?{charge:r.charge}:{}),notes:r.notes??[],related:r.related??[],wikiUrl,
    wikiSearchUrl:r.entity&&!wikiUrl?wikiOrigin+'/wiki/Special:Search?search='+encodeURIComponent(name):null};
  }),
 };
}
