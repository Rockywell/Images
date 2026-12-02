import {App} from '@modelcontextprotocol/ext-apps';
import {project,statMeta} from '../server/engines/presentation-engine.mjs';

const root=document.getElementById('app');
const app=new App({name:'Book of Revelations',version:'1.0.0'});
const reducedMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const history=[],expandedPanels=new Map(),readControls=[],reads=new Map();
const snapshotVersion=1,maxHistory=4,maxPanelEntries=128,maxSnapshotBytes=128*1024,maxReadCache=8,maxReadBytes=384*1024;
let model=null,entryKey=null,connected=false,sequence=0,localChange=false,restored=false;
const host=()=>globalThis.window?.openai;

const el=(tag,text,cls)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=String(text);if(cls)node.className=cls;return node};
const globals=new Set(['title','edition','interactions']);
const headerTypes=['sprite','heading','quote','quality','entity-type'];
const detailTypes=['pools','sources','alternate-art'];
const defaultTypes=[...headerTypes,'stats','effects','notes','details','related'];
const wikiHosts=new Set(['bindingofisaacrebirth.wiki.gg']);
const sourceHosts=new Set([...wikiHosts,'isaacguru.com']);
const modes=new Set(['detail','comparison','collection']);
const own=(obj,key)=>obj&&typeof key==='string'&&Object.hasOwn(obj,key)?obj[key]:undefined;

function isRenderable(data){
 const list=value=>value==null||Array.isArray(value);
 return !!data&&Array.isArray(data.cards)&&data.cards.length>0&&data.cards.length<=32&&
  data.cards.every(card=>card&&typeof card.id==='string'&&typeof card.name==='string'&&
   ['assets','effects','pools','notes','sources','related'].every(key=>list(card[key])))&&
  list(data.presentation?.components)&&list(data.interactions?.matches)&&
  ['repentance','repentance-plus'].includes(data.edition)&&modes.has(data.layout);
}
function fingerprint(data){
 // Canonicalize keys so portable and ChatGPT result copies deduplicate even if serialized differently.
 const json=JSON.stringify(data,(_,value)=>value&&typeof value==='object'&&!Array.isArray(value)
  ?Object.fromEntries(Object.keys(value).sort().map(key=>[key,value[key]])):value);
 let a=2166136261,b=0x9e3779b9;
 for(let i=0;i<json.length;i++){const n=json.charCodeAt(i);a=Math.imul(a^n,16777619);b=Math.imul(b^n,2654435761)}
 return json.length+':'+(a>>>0).toString(16)+':'+(b>>>0).toString(16);
}
function persist(){
 const bridge=host();
 if(typeof bridge?.setWidgetState!=='function'||!entryKey||!isRenderable(model))return;
 try{
  const view={v:snapshotVersion,entryKey,model,history:history.slice(-maxHistory),panels:[...expandedPanels].slice(-maxPanelEntries)};
  const hasRoom=()=>new TextEncoder().encode(JSON.stringify(view)).byteLength<=maxSnapshotBytes;
  while(view.history.length&&!hasRoom())view.history.shift();
  if(hasRoom())bridge.setWidgetState({privateContent:{isaacPresentation:view}});
 }catch{ /* Optional extension or host storage quota must not break the local widget. */ }
}
function restore(saved){
 if(restored||localChange||saved?.v!==snapshotVersion||typeof saved.entryKey!=='string'||
  !/^\d+:[\da-f]{1,8}:[\da-f]{1,8}$/.test(saved.entryKey)||!isRenderable(saved.model)||(model&&entryKey!==saved.entryKey))return false;
 try{if(new TextEncoder().encode(JSON.stringify(saved)).byteLength>maxSnapshotBytes)return false}catch{return false}
 entryKey=saved.entryKey;restored=true;
 expandedPanels.clear();history.length=0;
 if(Array.isArray(saved.panels))for(const pair of saved.panels.slice(-maxPanelEntries)){
  if(Array.isArray(pair)&&pair.length===2&&typeof pair[0]==='string'&&pair[0].length<=550&&typeof pair[1]==='boolean')expandedPanels.set(...pair);
 }
 history.push(...(Array.isArray(saved.history)?saved.history.slice(-maxHistory).filter(isRenderable):[]));
 render(saved.model);
 return true;
}
function acceptInitial(next){
 if(!isRenderable(next))return;
 const key=fingerprint(next);
 if(model&&key===entryKey)return;
 sequence++;history.length=0;expandedPanels.clear();reads.clear();entryKey=key;localChange=false;restored=false;
 render(next);if(host()?.widgetState!==undefined)persist();
}
function readControl(node){
 node.disabled=!connected;
 readControls.push(node);
 return node;
}
function safeUrl(raw,allowed){
 try{const u=new URL(raw);if(u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&allowed(u))return u.href}catch{}
 return null;
}
function cdnUrl(asset){
 return safeUrl(asset?.url,u=>u.origin==='https://cdn.jsdelivr.net'&&
  /^\/gh\/Rockywell\/Images@[0-9a-f]{40}\/(?:Isaac\/|book-of-revelations\/)/.test(u.pathname)&&
  !u.search&&!u.hash&&!/%2f|%5c/i.test(u.pathname));
}
const wikiUrl=raw=>safeUrl(raw,u=>wikiHosts.has(u.hostname));

function status(text){
 const p=document.getElementById('status');
 if(p)p.textContent=text;
}
function openLink(href,label){
 const a=el('a',label);
 a.href=href;a.target='_blank';a.rel='noopener noreferrer';
 a.addEventListener('click',async e=>{
  if(!connected||typeof app.openLink!=='function'||e.defaultPrevented||e.button!==0||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  const capabilities=app.getHostCapabilities?.();
  if(capabilities&&!capabilities.openLinks)return;
  e.preventDefault();
  try{
   const result=await app.openLink({url:href});
   if(!result?.isError)return;
  }catch{}
  const p=document.getElementById('status');
  if(p)p.replaceChildren(document.createTextNode('The host did not open this link. '),directLink(href,'Open or copy link'));
 });
 return a;
}
function directLink(href,label){
 const a=el('a',label);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a;
}
function color(raw){return typeof raw==='string'&&/^#[\da-f]{3}(?:[\da-f]{3})?$/i.test(raw)?raw:null}
const clamp=(n,min,max)=>typeof n==='number'&&Number.isFinite(n)?Math.min(max,Math.max(min,n)):null;
function style(node,options){
 if(!node||!options)return node;
 const out=node.style;
 const colorFields={color:'color',background:'backgroundColor',borderColor:'borderColor'};
 for(const [from,to] of Object.entries(colorFields)){const val=color(options[from]);if(val)out[to]=val}
 const pixels={fontSize:['fontSize',8,80],width:['width',12,1100],padding:['padding',0,48],gap:['gap',0,48],radius:['borderRadius',0,48],borderWidth:['borderWidth',0,12]};
 for(const [from,[to,min,max]] of Object.entries(pixels)){const val=clamp(options[from],min,max);if(val!==null)out[to]=val+'px'}
 if(color(options.borderColor)||clamp(options.borderWidth,0,12)!==null)out.borderStyle='solid';
 const weight=clamp(options.fontWeight,400,900);if(weight!==null)out.fontWeight=String(weight);
 if(node===root){
  const size=clamp(options.fontSize,8,80),gap=clamp(options.gap,0,48);
  if(size!==null)out.setProperty('--presentation-font-size',size+'px');
  if(weight!==null)out.setProperty('--presentation-font-weight',String(weight));
  if(gap!==null){out.setProperty('--presentation-gap',gap+'px');out.setProperty('--composition-gap',gap+'px')}
 }
 if(['start','center','end'].includes(options.align)){
  out.textAlign=options.align;
  out.setProperty('--align',options.align);
  out.setProperty('--justify',options.align==='start'?'flex-start':options.align==='end'?'flex-end':'center');
 }
 const columns=clamp(options.columns,1,6);
 if(columns!==null)out.setProperty('--columns',String(Math.round(columns)));
 const spriteSize=clamp(options.spriteSize,16,384);
 if(spriteSize!==null)out.setProperty('--sprite-size',spriteSize+'px');
 return node;
}
const chargeLabels={time:'Timed recharge',variable:'Variable recharge',damage:'Damage recharge','one-use':'One-time use',unlimited:'Unlimited charge',floor:'Uses reset per floor',special:'Special charge'};
function chargeRail(charge){
 const pips=Number.isInteger(charge?.pips)&&charge.pips>=1&&charge.pips<=12?charge.pips:null;
 const fixed=charge?.kind==='rooms'||!charge?.kind;
 const minimum=Number.isInteger(charge?.minimumPips)&&charge.minimumPips>=1&&charge.minimumPips<pips?charge.minimumPips:null;
 const units={swings:'swings',shots:'shots','half-soul-hearts':'half Soul Hearts'};
 const amount=charge?.capacity??charge?.requirement;
 const label=fixed?(pips?pips+' charge '+(pips===1?'pip':'pips')+(minimum?', usable at '+minimum:'')+(charge?.oneUse?', one-time use':''):null)
  :charge.kind==='floor'&&Number.isInteger(charge.usesPerFloor)?charge.usesPerFloor+' '+(charge.usesPerFloor===1?'use':'uses')+' per floor'
  :charge.kind==='special'&&Number.isInteger(amount)&&own(units,charge.unit)?amount+' '+units[charge.unit]
  :own(chargeLabels,charge?.kind);
 if(!label)return null;
 const rail=el('span',undefined,'charge-rail');rail.setAttribute('role','img');rail.setAttribute('aria-label',label);rail.title=label;
 const fallback=()=>{
  rail.replaceChildren();
  if(fixed&&pips){for(let i=0;i<pips;i++)rail.append(el('span',undefined,'charge-pip'));return}
  rail.classList.add('charge-text');rail.append(el('span',label));
 };
 const moving=['animated','animation-capable'].includes(charge.sprite?.motion)||
  ((!charge.sprite?.motion||charge.sprite.motion==='unverified')&&charge.sprite?.mediaType==='image/gif');
 const src=cdnUrl(moving&&reducedMotion?.matches?charge.sprite.poster:charge.sprite);
 if(src){
  const img=el('img');img.alt='';img.setAttribute('aria-hidden','true');img.decoding='async';
  img.addEventListener('error',fallback,{once:true});img.src=src;rail.append(img);
 }else fallback();
 return rail;
}
function renderArt(asset,name,exactWiki,searchWiki,options,lazy=false,charge=null){
 const frame=style(el('div',undefined,'art-frame'),options),art=el('div',undefined,'art');
 const rail=chargeRail(charge);if(rail)frame.append(rail);
 frame.append(art);
 const url=cdnUrl(asset);
 if(!url){art.append(el('span','No sprite','muted'));return frame}
 const href=exactWiki||searchWiki||url;
 const label=exactWiki?'Open '+name+' on the wiki':searchWiki?'Search the wiki for '+name:'Open exact artwork for '+name;
 function display(src,alt,fallback=true){
  const img=el('img');img.alt=alt;img.decoding='async';if(lazy)img.loading='lazy';
  const link=openLink(href);link.className='art-link';link.title=label;link.setAttribute('aria-label',label);
  link.append(img);
  if(fallback)img.addEventListener('error',()=>art.replaceChildren(openLink(url,'Open sprite')),{once:true});
  img.src=src;return link;
 }
 const animated=['animated','animation-capable'].includes(asset.motion)||
  ((!asset.motion||asset.motion==='unverified')&&asset.mediaType==='image/gif');
 if(animated&&reducedMotion?.matches){
  const poster=['image/png','image/jpeg'].includes(asset.poster?.mediaType)?cdnUrl(asset.poster):null;
  if(poster){
   const preview=display(poster,name+' static preview',false);
   preview.querySelector('img').addEventListener('error',()=>art.replaceChildren(openLink(href,label)),{once:true});
   art.append(preview);
  }else art.append(openLink(href,label));
 }else art.append(display(url,name));
 return frame;
}
function statValue(meta,n){
 if(typeof n!=='number'||!Number.isFinite(n))return String(n);
 const rounded=Number(n.toFixed(3));
 if(meta?.format==='multiplier')return '×'+rounded;
 if(meta?.format==='delta'&&rounded>0)return '+'+rounded;
 return String(rounded);
}
function statOutcome(meta,n){
 if(typeof n!=='number'||!Number.isFinite(n)||!['higher','lower'].includes(meta?.direction))return null;
 if(meta.format!=='delta'&&meta.format!=='multiplier')return null;
 const baseline=meta.format==='multiplier'?1:0;
 if(n===baseline)return null;
 return (meta.direction==='higher'?n>baseline:n<baseline)?'Beneficial change':'Detrimental change';
}
function iconNode(concept,data,iconOptions){
 if(!concept||iconOptions?.visible===false)return null;
 const asset=own(data.icons,concept),url=cdnUrl(asset);
 if(!url)return null;
 const img=el('img',undefined,'semantic-icon');
 img.alt='';img.setAttribute('aria-hidden','true');img.decoding='async';
 const size=clamp(iconOptions?.size,8,48);if(size!==null)img.style.setProperty('--icon-size',size+'px');
 img.addEventListener('error',()=>img.remove(),{once:true});img.src=url;
 return img;
}
function stats(c,d,cfg){
 const grid=style(el('div',undefined,'stats'),cfg?.style);
 const ordered=Array.isArray(cfg?.statistics)?cfg.statistics:Object.keys(c.stats??{});
 for(const key of new Set(ordered)){
  if(!Object.hasOwn(c.stats??{},key))continue;
  const tile=el('div',undefined,'stat'),meta=own(d.statMeta,key)??own(statMeta,key),n=c.stats[key];
  const colors=d.presentation?.statColors;
  const categoryColor=color(own(colors,key))||color(own(colors,meta?.concept))||color(meta?.color);
  if(categoryColor)tile.style.setProperty('--category-color',categoryColor);
  const label=el('span',undefined,'stat-label'),value=el('strong',undefined,'stat-value');
  const icon=iconNode(meta?.concept,d,cfg?.icons);
  if(icon&&cfg?.icons?.position!=='value')label.append(icon);
  label.append(el('span',meta?.label??key));
  if(icon&&cfg?.icons?.position==='value')value.append(icon);
  value.append(el('span',statValue(meta,n)));
  const outcome=statOutcome(meta,n);
  if(outcome){value.title=outcome;value.append(el('span',' ('+outcome+')','sr-only'))}
  tile.append(label,value);grid.append(tile);
 }
 return grid.children.length?grid:null;
}
function effects(c,d,cfg,showFallback){
 if(!c.effects?.length)return showFallback?style(el('p',(Object.keys(c.stats??{}).length?'Effects':'Mechanics')+' unavailable for this edition.','muted'),cfg?.style):null;
 const ul=style(el('ul',undefined,'effects'),cfg?.style);
 for(const [i,effect] of c.effects.entries()){
  const li=el('li');
  const concepts=c.effectConcepts?.[i]??own(c.effectConcepts,effect)??[];
  const icons=(Array.isArray(concepts)?concepts:[concepts]).map(concept=>iconNode(concept,d,cfg?.icons)).filter(Boolean);
  if(cfg?.icons?.position!=='value')li.append(...icons);
  li.append(document.createTextNode(effect));
  if(cfg?.icons?.position==='value')li.append(...icons);
  ul.append(li);
 }
 return ul;
}
function artGallery(c,cfg){
 const assets=c.assets?.filter(a=>a.id!==c.sprite?.id)??[];
 if(!assets.length)return null;
 const media=style(el('div',undefined,'media'),cfg?.style);
 for(const asset of assets)media.append(renderArt(asset,c.name+' alternate artwork',wikiUrl(c.wikiUrl),wikiUrl(c.wikiSearchUrl),undefined,true));
 return media;
}
function sourceLinks(c,cfg){
 const links=style(el('div',undefined,'links'),cfg?.style);
 const seen=new Set();
 for(const source of c.sources??[]){
  const href=safeUrl(source,u=>sourceHosts.has(u.hostname));
  if(!href||seen.has(href))continue;
  const label=wikiUrl(href)?'Wiki':'IsaacGuru';
  links.append(openLink(href,label));seen.add(href);
 }
 const verifiedWiki=wikiUrl(c.wikiUrl);
 if(verifiedWiki&&!seen.has(verifiedWiki))links.append(openLink(verifiedWiki,'Wiki'));
 const sprite=cdnUrl(c.sprite);
 if(sprite)links.append(openLink(sprite,'Exact sprite'));
 return links.children.length?links:null;
}
function details(title,expanded,children,cfg,entityId,key){
 const group=style(el('details'),cfg?.style);
 const panelKey=entityId+':'+key;
 group.open=expandedPanels.get(panelKey)??cfg?.expanded??expanded;
 group.addEventListener('toggle',()=>{
  if(group.isConnected===false||group.open===(expandedPanels.get(panelKey)??cfg?.expanded??expanded))return;
  localChange=true;expandedPanels.delete(panelKey);expandedPanels.set(panelKey,group.open);
  if(expandedPanels.size>maxPanelEntries)expandedPanels.delete(expandedPanels.keys().next().value);
  persist();
 });
 group.append(el('summary',title));
 for(const child of children)if(child)group.append(child);
 return group.children.length>1?group:null;
}
function part(type,c,d,cfg={},embedded=new Set(),fallback=false,childConfigs){
 switch(type){
  case 'sprite':return renderArt(c.sprite,c.name,wikiUrl(c.wikiUrl),wikiUrl(c.wikiSearchUrl),cfg.style,false,c.charge);
  case 'heading':return style(el('h3',c.name),cfg.style);
  case 'quote':return c.quote?style(el('p',c.quote,'muted'),cfg.style):null;
  case 'quality':{
   if(!(Number.isInteger(c.quality)&&c.quality>=0&&c.quality<=4))return null;
   const q=style(el('p','★'.repeat(c.quality)+'☆'.repeat(4-c.quality),'quality'),cfg.style);
   q.setAttribute('aria-label','Quality '+c.quality+' of 4');return q;
  }
  case 'entity-type':{
   const text=[c.type,c.subtype].filter(Boolean).join(' · ');
   return text?style(el('p',text,'muted'),cfg.style):null;
  }
  case 'stats':return stats(c,d,cfg);
  case 'effects':return effects(c,d,cfg,fallback);
  case 'pools':return c.pools?.length?style(el('p','Pools: '+c.pools.join(', ')),cfg.style):null;
  case 'sources':return sourceLinks(c,cfg);
  case 'alternate-art':return artGallery(c,cfg);
  case 'notes':{
   if(!c.notes?.length)return null;
   const notes=style(el('div',undefined,'notes'),cfg.style);
   for(const note of c.notes)notes.append(el('p',note,'muted'));
   return notes;
  }
  case 'details':{
   const available=detailTypes.filter(x=>!embedded.has(x)&&childConfigs?.get(x)?.visible!==false);
   const children=available.map(x=>part(x,c,d,childConfigs?.get(x)));
   if(c.assets?.length&&(available.includes('alternate-art')||available.includes('sources')))children.push(el('p','Artwork revision is pinned; edition is unverified unless documented.','muted'));
   return details('Pools, sources and artwork',false,children,cfg,c.id,'sources');
  }
  case 'related':{
   if(!c.related?.length)return null;
   const nav=style(el('nav',undefined,'related'),cfg.style), links=el('div',undefined,'links');
   nav.setAttribute('aria-label','Documented synergies and interactions');
   nav.append(el('h4','Documented synergies & interactions','section-heading'));
   for(const r of c.related){
    const b=el('button',r.name);b.type='button';b.setAttribute('aria-label','Open '+r.name+' item details');
    readControl(b);b.onclick=()=>openEntity(r.id);links.append(b);
   }
   nav.append(links);
   return nav;
  }
  default:return null;
 }
}
function standardCard(c,d,configs=new Map()){
 const item=el('article',undefined,'card'),head=el('div',undefined,'head'),label=el('div');
 const draw=(type,fallback=false)=>{
  const cfg=configs.get(type);
  return cfg?.visible===false?null:part(type,c,d,cfg,new Set(),fallback,configs);
 };
 const art=draw('sprite');if(art)head.append(art);
 for(const type of headerTypes.slice(1)){const x=draw(type);if(x)label.append(x)}
 if(label.children.length)head.append(label);
 if(head.children.length)item.append(head);
 const mechanics=details('Stats and effects',true,[draw('stats'),draw('effects',true)],{expanded:configs.get('stats')?.expanded??configs.get('effects')?.expanded},c.id,'mechanics');
 if(mechanics)item.append(mechanics);
 for(const type of ['notes','details','related']){const x=draw(type);if(x)item.append(x)}
 return item.children.length?item:null;
}
function orderedCard(c,d,configs,embedded,bespoke){
 const item=el('article',undefined,bespoke?'card composed-card':'card');
 for(const cfg of configs){
  let node=part(cfg.type,c,d,cfg,embedded,false);
  if(node&&typeof cfg.expanded==='boolean'&&['stats','effects'].includes(cfg.type))node=details(cfg.type==='stats'?'Stats':'Effects',cfg.expanded,[node],c.id,cfg.type);
  if(node)item.append(node);
 }
 return item.children.length?item:null;
}
function currentTitle(d){
 return d.presentation?.title??(d.layout==='comparison'?'Item comparison':d.layout==='collection'?'Entity collection':'Book of Revelations');
}
function backButton(){
 if(!history.length)return null;
 const b=el('button','Back');b.type='button';
 b.onclick=()=>{localChange=true;sequence++;render(history.pop());persist()};
 return b;
}
function editionControl(data,cfg){
 const label=style(el('label','Edition ','edition'),cfg?.style),select=el('select');
 select.setAttribute('aria-label','Game edition');
 for(const [v,n] of [['repentance','Repentance'],['repentance-plus','Repentance+']]){
  const option=el('option',n);option.value=v;option.selected=v===data.edition;select.append(option);
 }
 readControl(select);
 label.append(select);
 select.onchange=()=>changeEdition(select);
 return label;
}
function interactions(d,cfg){
 if(!d.interactions)return null;
 const rel=style(el('section',undefined,'relationships'),cfg?.style);
 rel.append(el('h3','Documented interactions','section-heading'));
 if(!d.interactions.matches?.length)rel.append(el('p','No interaction records for this edition. This does not mean incompatible.','muted'));
 for(const item of d.interactions.matches??[])rel.append(el('p',item.summary));
 return rel;
}
function cardGrid(d,renderer,cls=''){
 const grid=el('section',undefined,'grid '+(d.layout==='detail'?'detail ':'')+cls);
 for(const c of d.cards){const card=renderer(c);if(card)grid.append(card)}
 return grid.children.length?grid:null;
}
function render(d){
 if(!isRenderable(d))return;
 model=d;readControls.length=0;root.replaceChildren();root.removeAttribute('style');
 const presentation=d.presentation;
 style(root,presentation?.style);
 const s=el('p','','muted');s.id='status';s.setAttribute('role','status');root.append(s);
 const components=presentation?.components??[];
 const bespoke=presentation?.mode==='composable';
 const grouped=!bespoke&&(!components.length||presentation?.preserveDefaultOrder===true);
 root.classList.toggle('composed-widget',!grouped);
 if(grouped){
  const configs=new Map(components.map(cfg=>[cfg.type,cfg]));
  const bar=el('div',undefined,'bar'),back=backButton(),titleCfg=configs.get('title'),editionCfg=configs.get('edition');
  if(titleCfg?.visible!==false)bar.append(style(el('h2',currentTitle(d)),titleCfg?.style));
  if(back)bar.append(back);
  if(editionCfg?.visible!==false)bar.append(editionControl(d,editionCfg));
  if(bar.children.length)root.append(bar);
  const grid=cardGrid(d,c=>standardCard(c,d,configs));if(grid)root.append(grid);
  const interactionCfg=configs.get('interactions'),rel=interactionCfg?.visible===false?null:interactions(d,interactionCfg);
  if(rel)root.append(rel);
  if(root.children.length===1)status('None of the selected components have data for this result.');
  return;
 }
 const given=new Set(components.map(c=>c.type));
 const embedded=new Set(components.filter(c=>detailTypes.includes(c.type)).map(c=>c.type));
 const getDefaults=types=>types.filter(type=>!given.has(type)).map(type=>({type}));
 const plan=bespoke?components:[...getDefaults(['title','edition']),...components,...getDefaults([...defaultTypes,'interactions'])];
 let segment=[];
 const flush=()=>{if(segment.length){
  const grid=cardGrid(d,c=>orderedCard(c,d,segment,embedded,bespoke),bespoke?'composed-grid':'');
  if(grid)root.append(grid);segment=[];
 }};
 if(history.length){const back=backButton();if(back)root.append(back)}
 for(const cfg of plan){
  if(cfg.visible===false)continue;
  if(!globals.has(cfg.type)){segment.push(cfg);continue}
  flush();
  let node;
  if(cfg.type==='title')node=style(el('h2',currentTitle(d),'composition-title'),cfg.style);
  if(cfg.type==='edition')node=editionControl(d,cfg);
  if(cfg.type==='interactions')node=interactions(d,cfg);
  if(node)root.append(node);
 }
 flush();
 if(root.children.length===1)status('None of the selected components have data for this result.');
}
async function exactRead(name,args){
 const key=JSON.stringify([name,args.ids,args.edition,args.patch??null]),previous=reads.get(key);
 if(previous){reads.delete(key);reads.set(key,previous);return previous}
 const origin=entryKey,result=await app.callServerTool({name,arguments:args}),data=result?.structuredContent;
 const valid=data&&data.edition===args.edition&&(name==='get_entities'
  ?Array.isArray(data.results)&&data.results.length===args.ids.length&&data.results.every((r,i)=>r?.id===args.ids[i]&&r.status!=='not-found')
  :Array.isArray(data.matches));
 if(!result?.isError&&valid&&origin===entryKey){
  try{
   const bytes=new TextEncoder().encode(JSON.stringify(data)).byteLength;
   if(bytes<=maxReadBytes/maxReadCache){
    reads.set(key,{structuredContent:data});
    if(reads.size>maxReadCache)reads.delete(reads.keys().next().value);
   }
  }catch{ /* A fresh successful result can still be viewed if it cannot be cached. */ }
 }
 return result;
}
function resultProject(result,previous,layout,interactionData=null,presentation=previous.presentation){
 return project(result.structuredContent,{layout,interactions:interactionData,presentation,icons:previous.icons});
}
async function openEntity(id){
 localChange=true;
 const token=++sequence,previous=model;
 status('Loading related entity…');
 try{
  const args={ids:[id],edition:previous.edition,...(previous.patch?{patch:previous.patch}:{})};
  const r=await exactRead('get_entities',args);
  if(r.isError||r.structuredContent?.results?.[0]?.status==='not-found'||!r.structuredContent)throw Error('Lookup failed');
  if(token===sequence){
   const next=resultProject(r,previous,'detail',null,null);
   if(!isRenderable(next))throw Error('Lookup failed');
   history.push(previous);if(history.length>maxHistory)history.shift();
   render(next);persist();
  }
 }catch{if(token===sequence)status('Related entity could not be loaded.')}
}
async function changeEdition(select){
 localChange=true;
 const token=++sequence,edition=select.value,previous=model;
 select.disabled=true;status('Loading '+edition+'…');
 try{
  const ids=previous.cards.map(c=>c.id),r=await exactRead('get_entities',{ids,edition});
  if(r.isError||!r.structuredContent)throw Error('Lookup failed');
  let foundInteractions=null;
  let interactionsUnavailable=false;
  if(previous.interactions&&ids.length>=2&&ids.length<=16){
   try{
    const x=await exactRead('get_interactions',{ids,edition});
    if(x.isError||!x.structuredContent)throw Error('Interactions unavailable');
    foundInteractions=x.structuredContent;
   }catch{interactionsUnavailable=true}
  }
  if(token===sequence){
   const next=resultProject(r,previous,previous.layout,foundInteractions);
   if(!isRenderable(next))throw Error('Lookup failed');
   render(next);persist();
   if(interactionsUnavailable)status('Item details updated; interactions could not be loaded for this edition.');
  }
 }catch{
  if(token===sequence){select.value=previous.edition;select.disabled=false;status('Edition lookup failed; showing previous result.')}
 }
}
reducedMotion?.addEventListener?.('change',()=>{if(model)render(model)});
function hydrate(){
 const current=host();
 restore(current?.widgetState?.privateContent?.isaacPresentation);
 acceptInitial(current?.toolOutput);
}
globalThis.window?.addEventListener?.('openai:set_globals',event=>{
 if(event.detail?.globals?.toolOutput!==undefined||event.detail?.globals?.widgetState!==undefined)hydrate();
});
app.ontoolresult=result=>{
 if(!result?.isError&&isRenderable(result?.structuredContent))acceptInitial(result.structuredContent);
 else if(model)status('The update could not be loaded. Showing the last available card.');
};
// Paint the known result without waiting for the portable MCP connection.
hydrate();
try{
 await app.connect();connected=true;
 for(const node of readControls)node.disabled=false;
}catch{
 if(model)status('Live lookups are unavailable. Showing the last available card.');
 else root.replaceChildren(el('p','MCP host unavailable. Use the data result or exact sprite links.','muted'));
}
