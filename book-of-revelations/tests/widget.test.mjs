import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {statMeta,effectLineKey,repeatsCardMetadata} from '../server/engines/presentation-engine.mjs';
import {iconShapes} from '../ui/native-icons.mjs';
import {poolAtlasUrl,hudAtlasUrls,hudFrames,poolIconsFor,groupPoolIcons,heartHudAtlas,heartHudFrames,counterHudAtlas,counterHudFrames,cardHudIcon} from '../server/engines/pool-icons.mjs';

const source=readFileSync(new URL('../ui/widget.mjs',import.meta.url),'utf8')
 .replace("import {App} from '@modelcontextprotocol/ext-apps';",'const App=globalThis.widgetFixture.App;')
 .replace("import {project,statMeta,effectLineKey,repeatsCardMetadata} from '../server/engines/presentation-engine.mjs';",'const project=globalThis.widgetFixture.project;const {statMeta,effectLineKey,repeatsCardMetadata}=globalThis.widgetFixture;')
 .replace("import {fitPools} from './pool-fit.mjs';",'const fitPools=()=>({});')
 .replace("import {iconShapes} from './native-icons.mjs';",'const {iconShapes}=globalThis.widgetFixture;')
 .replace("import {poolAtlasUrl,hudAtlasUrls,hudFrames,groupPoolIcons,heartHudAtlas,heartHudFrames,counterHudAtlas,counterHudFrames,cardHudIcon} from '../server/engines/pool-icons.mjs';",'const {poolAtlasUrl,hudAtlasUrls,hudFrames,groupPoolIcons,heartHudAtlas,heartHudFrames,counterHudAtlas,counterHudFrames,cardHudIcon}=globalThis.widgetFixture;');
const cdn='https://cdn.jsdelivr.net/gh/Rockywell/Images@'+('a'.repeat(40))+'/';
const wiki='https://bindingofisaacrebirth.wiki.gg/wiki/Sacred_Heart';
class Node {
 constructor(tag,txt=''){
  this.tagName=tag;this.text=txt;this.attrs={};this.children=[];this.classes=new Set();
  this.classList={add:k=>this.classes.add(k),toggle:(k,on)=>on?this.classes.add(k):this.classes.delete(k)};
  this.localStyle();
  this.events={};
 }
 localStyle(){this.style={setProperty:(k,v)=>{this.style[k]=v}}}
 set className(v){this.classes=new Set(v.split(' ').filter(Boolean))}
 get textContent(){return this.text+this.children.map(c=>c.textContent).join('')}
 set textContent(v){this.text=v;this.children=[]}
 append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
 replaceChildren(...nodes){this.children=[];this.text='';this.append(...nodes)}
 addEventListener(event,fn){this.events[event]=fn}
 setAttribute(a,v){this.attrs[a]=v}
 removeAttribute(a){if(a==='style')this.localStyle();delete this.attrs[a]}
 querySelector(tag){return this.find(x=>x.tagName===tag)[0]??null}
 focus(){this.focused=true}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this)}
 find(pred){const out=[];const search=node=>{if(pred(node))out.push(node);for(const child of node.children)search(child)};search(this);return out}
}
let nonce=0;
async function fixture({motion=false,state=null,stateInitialized=true,toolOutput=null,defer=false,failConnect=false,serve}={}){
 let start,finished;
 const whenConnect=new Promise((resolve,reject)=>{start=()=>failConnect?reject(Error('Disconnected')):resolve()});
 const listeners={};
 const host={widgetState:stateInitialized?state:undefined,toolOutput,writes:[],setWidgetState(snapshot){this.widgetState=structuredClone(snapshot);this.writes.push(this.widgetState)}};
 globalThis.window={openai:host,addEventListener:(name,listener)=>{listeners[name]=listener}};
 const root=new Node('main');root.id='app';
 globalThis.document={
  getElementById:id=>root.find(x=>x.id===id)[0]??null,
  createElement:tag=>new Node(tag),
  createElementNS:(_,tag)=>new Node(tag),
  createTextNode:text=>new Node('#text',text)
 };
 const media={matches:motion,addEventListener(name,cb){this.onchange=cb}};
 globalThis.matchMedia=()=>media;
 let app;
 globalThis.widgetFixture={statMeta,effectLineKey,repeatsCardMetadata,iconShapes,poolAtlasUrl,hudAtlasUrls,hudFrames,groupPoolIcons,heartHudAtlas,heartHudFrames,counterHudAtlas,counterHudFrames,cardHudIcon,
  App:class {
   constructor(){app=this;this.opened=[];this.calls=[]}
   connect(){if(!defer)start();return whenConnect}
   openLink({url}){this.opened.push(url);return Promise.resolve({})}
   callServerTool(req){this.calls.push(req);return Promise.resolve(serve?serve(req):{structuredContent:{...payload,edition:req.arguments.edition}})}
  },
  project:(result,{presentation,layout,icons,cardCopy})=>({...result,presentation,layout,icons,cardCopy})
 };
 finished=import('data:text/javascript;base64,'+Buffer.from(source+'\n// '+(++nonce)).toString('base64'));
 if(defer){while(!app)await new Promise(resolve=>setImmediate(resolve))}else await finished;
 return {app,root,media,host,receive:d=>app.ontoolresult({structuredContent:d}),finish:async()=>{start();await finished},
  hostEvent:next=>{host.toolOutput=next;listeners['openai:set_globals']?.({detail:{globals:{toolOutput:next}}})},
  stateEvent:next=>{host.widgetState=next;listeners['openai:set_globals']?.({detail:{globals:{widgetState:next}}})}};

}
const damageIcon={url:cdn+'book-of-revelations/icons/damage.png'};
const item={
 id:'collectible:182',name:'Sacred Heart',type:'collectible',subtype:'Passive',quote:'Homing shots + DMG up',quality:4,
 sprite:{id:'alive',url:cdn+'Isaac/Items/Sacred%20Heart.png',mediaType:'image/png'},
 wikiUrl:wiki,assets:[],stats:{damageMultiplier:2.3,shotSpeed:-0.25},effects:['Homing shots.'],effectConcepts:[['homing']],
 pools:['Angel Room'],sources:[wiki],related:[{id:'collectible:331',name:'Godhead'}]
};
const payload={edition:'repentance-plus',layout:'detail',cards:[item],
 icons:{damage:damageIcon,homing:damageIcon},
 statMeta:{damageMultiplier:{concept:'damage',label:'Damage multiplier',color:'#a61414',direction:'higher',format:'multiplier'},
 shotSpeed:{concept:'shotSpeed',label:'Shot speed',color:'#d17815',direction:'higher',format:'delta'}}};
const cls=(root,name)=>root.find(n=>n.classes.has(name));

test('automatic keeps grouped defaults and routes original sprite clicks to the wiki',async()=>{
 const {root,app,receive}=await fixture();receive(payload);
 assert.equal(cls(root,'head')[0].children[1].children.map(x=>x.tagName).join(','),'h3,p,p,p');
 assert.equal(root.find(x=>x.tagName==='details')[0].open,true);
 assert.equal(root.find(x=>x.tagName==='details').length,1);
 assert.doesNotMatch(root.textContent,/Sources/);
 assert.match(root.textContent,/Collectible · Passive/);
 assert.equal(cls(root,'bar').length,0);
 assert.equal(cls(root,'head')[0].querySelector('select'),root.querySelector('select'));
 assert.equal(root.find(n=>n.attrs.class==='picker-caret').length,1);
 assert.doesNotMatch(root.textContent,/Edition/);
 assert.match(root.textContent,/★{4}/);
 assert.equal(cls(root,'stat')[0].style['--category-color'],'#a61414');
 assert.match(cls(root,'stat-value')[0].textContent,/×2.3/);
 assert.match(cls(root,'stat-value')[1].textContent,/-0.25/);
 const link=cls(root,'art-link')[0];
 assert.equal(link.href,wiki);
 assert.equal(link.children[0].src,item.sprite.url);
 await link.events.click({button:0,preventDefault(){}});
 assert.deepEqual(app.opened,[wiki]);
});

test('targeted customized overrides keep the grouped layout and persist across edition changes',async()=>{
 const {root,app,receive}=await fixture();
 const presentation={mode:'customized',preserveDefaultOrder:true,statColors:{damage:'#fff'},components:[
  {type:'quote',visible:false},{type:'details',expanded:true},
  {type:'stats',icons:{position:'value',size:22},statistics:['damageMultiplier']}]};
 receive({...payload,presentation});
 assert.ok(cls(root,'head').length);
 assert.doesNotMatch(root.textContent,/Homing shots \+ DMG up/);
 assert.equal(cls(root,'stat').length,1);
 assert.equal(cls(root,'stat')[0].style['--category-color'],'#fff');
 assert.equal(cls(root,'semantic-icon')[0].style['--icon-size'],'22px');
 assert.equal(root.find(x=>x.tagName==='details')[1].open,true);
 const select=root.querySelector('select');select.value='repentance';await select.onchange();
 assert.equal(app.calls[0].arguments.edition,'repentance');
 assert.equal(cls(root,'stat').length,1);
 assert.equal(root.find(x=>x.tagName==='option').find(x=>x.selected)?.value,'repentance');
});

test('composable comparison includes only selected statistics and exact component order',async()=>{
 const {root,receive}=await fixture();receive({...payload,layout:'comparison',cards:[item,{...item,id:'collectible:331',name:'Godhead'}],
  presentation:{mode:'composable',components:[{type:'stats',statistics:['shotSpeed'],icons:{visible:false}},{type:'heading'}]}});
 assert.equal(root.find(x=>x.tagName==='article').length,2);
 for(const card of root.find(x=>x.tagName==='article')){
  assert.deepEqual(card.children.map(x=>x.tagName),['div','h3']);
  assert.match(card.textContent,/Shot speed/);
  assert.doesNotMatch(card.textContent,/Damage multiplier/);
 }
 assert.equal(root.querySelector('select'),null);
 assert.equal(root.querySelector('img'),null);
});

test('the same sprite autoplays and shows an exact static poster under reduced motion',async()=>{
 const {root,receive,media}=await fixture();
 const poster={url:cdn+'book-of-revelations/posters/Blended-Heart.png',mediaType:'image/png'};
 const sprite={...item.sprite,url:cdn+'Isaac/Pickups/Blended%20Heart.gif',mediaType:'image/gif',motion:'animated',poster};
 const assetPayload={...payload,cards:[{...item,sprite,wikiUrl:null,wikiSearchUrl:'https://bindingofisaacrebirth.wiki.gg/wiki/Special:Search?search=Blended+Heart'}],
  presentation:{mode:'composable',components:[{type:'sprite',style:{spriteSize:120}}]}};
 receive(assetPayload);
 assert.equal(root.querySelector('img').src,sprite.url);assert.equal(root.querySelector('button'),null);
 assert.match(root.querySelector('a').href,/Special:Search/);
 assert.equal(cls(root,'art-frame')[0].style['--sprite-size'],'120px');
 media.matches=true;media.onchange();
 assert.equal(root.querySelector('img').src,poster.url);
 assert.equal(root.querySelector('button'),null);
 receive({...assetPayload,cards:[{...assetPayload.cards[0],sprite:{...sprite,poster:null}}]});
 assert.equal(root.querySelector('img'),null);assert.equal(root.querySelector('button'),null);
 assert.match(root.querySelector('a').href,/Special:Search/);
});

test('untrusted sprite links are not emitted and model map keys do not resolve prototypes',async()=>{
 const {root,receive}=await fixture();receive({...payload,cards:[{...item,stats:JSON.parse('{"constructor":2}'),sprite:{url:'https://example.com/unsafe.png'}}]});
 assert.equal(root.find(x=>x.tagName==='img').filter(x=>x.src==='https://example.com/unsafe.png').length,0);
 assert.match(root.textContent,/No sprite/);
 assert.match(cls(root,'stat-value')[0].textContent,/constructor:/);
});

test('snapshot paints before initialize and ignores replay without resetting edition or detail toggles',async()=>{
 const payloadWithSources={...payload,presentation:{mode:'customized',preserveDefaultOrder:true,components:[{type:'details',visible:true}]}};
 const cold=await fixture({toolOutput:payloadWithSources,defer:true});
 assert.match(cold.root.textContent,/Sacred Heart/);
 assert.equal(cold.root.querySelector('select').disabled,true);
 assert.deepEqual(cold.app.calls,[]);
 await cold.finish();
 const original=cold.root.querySelector('select');
 assert.equal(original.disabled,false);
 const details=cold.root.find(x=>x.tagName==='details')[1];details.open=true;details.events.toggle();
 assert.equal(cold.host.widgetState.privateContent.isaacPresentation.panels[0][1],true);
 original.value='repentance';await original.onchange();
 const state=cold.host.widgetState;assert.equal(state.privateContent.isaacPresentation.model.edition,'repentance');
 const saved=await fixture({state,toolOutput:payloadWithSources,defer:true});
 assert.match(saved.root.textContent,/Sacred Heart/);
 assert.equal(saved.root.find(x=>x.tagName==='option').find(x=>x.selected)?.value,'repentance');
 assert.equal(saved.root.find(x=>x.tagName==='details')[1].open,true);
 saved.receive(Object.fromEntries(Object.entries(payloadWithSources).reverse()));
 assert.equal(saved.root.find(x=>x.tagName==='option').find(x=>x.selected)?.value,'repentance');
 saved.hostEvent(payloadWithSources);
 assert.equal(saved.root.find(x=>x.tagName==='details')[1].open,true);
 assert.deepEqual(saved.app.calls,[]);
 await saved.finish();
 saved.receive({...payloadWithSources,cards:[{...item,name:'A fresh result'}]});
 assert.match(saved.root.textContent,/A fresh result/);
 assert.equal(saved.root.find(x=>x.tagName==='details')[1].open,false);
});

test('MCP connection and lookup failures leave the latest readable card and preserve state',async()=>{
 const initial=await fixture({toolOutput:payload,failConnect:true});
 assert.match(initial.root.textContent,/Sacred Heart/);
 assert.match(initial.root.textContent,/Live lookups are unavailable/);
 const connected=await fixture({toolOutput:payload,serve:()=>({isError:true})});
 const select=connected.root.querySelector('select');select.value='repentance';await select.onchange();
 assert.match(connected.root.textContent,/Sacred Heart/);
 assert.match(connected.root.textContent,/Edition lookup failed; showing previous result/);
 assert.equal(select.value,'repentance-plus');
 assert.equal(connected.host.widgetState.privateContent.isaacPresentation.model.edition,'repentance-plus');
 connected.app.ontoolresult({isError:true});
 assert.match(connected.root.textContent,/Showing the last available card/);
});

test('related controls have a visible heading, and Back is local after remount',async()=>{
 const godhead={...item,id:'collectible:331',name:'Godhead',related:[]};
 const first=await fixture({toolOutput:payload,serve:()=>({structuredContent:{...payload,cards:[godhead]}})});
 const nav=first.root.querySelector('nav');
 assert.equal(nav.children[0].textContent,'Documented synergies & interactions');
 assert.equal(nav.querySelector('button').attrs['aria-label'],'Open Godhead item details');
 await nav.querySelector('button').onclick();
 assert.match(first.root.textContent,/Godhead/);assert.equal(first.app.calls.length,1);
 const next=await fixture({state:first.host.widgetState,toolOutput:payload,defer:true});
 const back=next.root.find(n=>n.tagName==='button'&&n.textContent==='Back')[0];
 assert.ok(back);back.onclick();
 assert.match(next.root.textContent,/Sacred Heart/);assert.deepEqual(next.app.calls,[]);
 await next.finish();
});

test('verified charge appears just to the right of the sprite in original-art-only presentations',async()=>{
 const {root,receive}=await fixture();
 const charge={kind:'rooms',pips:6,sprite:{url:cdn+'Isaac/Mechanics/Recharge%20Bars/Recharge%206%20Rooms.png'}};
 const d={...payload,cards:[{...item,charge}],presentation:{mode:'composable',components:[{type:'sprite'}]}};
 receive(d);
 const art=cls(root,'art-frame')[0];
 assert.equal(art.children[0].querySelector('img').src,item.sprite.url);
 assert.equal(art.children[1].attrs['aria-label'],'6 charge pips');
 assert.equal(art.children[1].querySelector('img').src,charge.sprite.url);
 receive({...d,cards:[{...item,charge:{kind:'time',pips:null,sprite:charge.sprite}}]});
 assert.equal(cls(root,'charge-rail')[0].attrs['aria-label'],'Timed recharge');
 assert.equal(cls(root,'charge-pip').length,0);
});
test('a compatible host snapshot arriving after toolOutput is restored before any interaction',async()=>{
 const first=await fixture({toolOutput:payload});
 const select=first.root.querySelector('select');select.value='repentance';await select.onchange();
 const resumed=await fixture({toolOutput:payload,stateInitialized:false,defer:true});
 assert.equal(resumed.host.writes.length,0);
 resumed.stateEvent(first.host.widgetState);
 assert.equal(resumed.root.find(x=>x.tagName==='option').find(x=>x.selected)?.value,'repentance');
 await resumed.finish();
});

test('exact edition read cache reuses successes but does not cache failed results',async()=>{
 let attempts=0;
 const f=await fixture({toolOutput:payload,serve:({arguments:args})=>{
  if(++attempts===1)return {isError:true};
  return {structuredContent:{...payload,edition:args.edition,results:args.ids.map(id=>({id,status:'verified-mechanics'}))}};
 }});
 const change=async edition=>{const select=f.root.querySelector('select');select.value=edition;await select.onchange()};
 await change('repentance');
 assert.match(f.root.textContent,/Edition lookup failed/);
 await change('repentance');await change('repentance-plus');
 assert.equal(attempts,3);
 await change('repentance');await change('repentance-plus');
 assert.equal(attempts,3);
});

test('plain stats group multiplier and flat damage under one original color HUD sword',async()=>{
 const {root,receive}=await fixture();
 const card={...item,stats:{flatDamage:1,shotSpeed:-.25,damageMultiplier:2.3},
  pools:['Angel Room','Battery Bum','Baby Shop'],
  poolIcons:poolIconsFor(['Angel Room','Battery Bum','Baby Shop'])};
 const flatDamage={concept:'damage',label:'Flat damage',color:'#a61414',direction:'higher',format:'delta'};
 receive({...payload,cards:[card],statMeta:{...payload.statMeta,flatDamage}});
 const [damage,shot]=cls(root,'stat');
 assert.match(damage.children[0].style.backgroundImage,/hudstats2\.png/);
 assert.equal(damage.children[0].style.backgroundPosition,'0px 0px');
 assert.equal(shot.children[0].style.backgroundPosition,'-22px -22px');
 const values=cls(damage,'stat-value');
 assert.deepEqual(values.map(x=>x.children[1].textContent),['×2.3','+1']);
 assert.deepEqual(values.map(x=>x.attrs['data-tooltip']),['Damage multiplier','Flat damage']);
 assert.ok(values.every(x=>x.tabIndex===0&&x.children[0].classes.has('sr-only')));
 assert.equal(cls(root,'pool-entry').length,3);
 assert.equal(cls(root,'head')[0].children.at(-1),cls(root,'pool-section')[0]);
 assert.equal(root.find(x=>x.tagName==='details').at(-1).textContent.includes('Item pools'),false);
 assert.equal(cls(root,'pool-entry')[1].attrs['data-tooltip'],'Battery Bum');
 assert.equal(cls(root,'pool-entry')[1].style['--pool-size'],'32px');
 assert.equal(cls(root,'pool-atlas-frame')[1].style.transform,'scale(2)');
 assert.equal(cls(root,'pool-atlas-frame')[1].style.backgroundPosition,'-80px -112px');
 assert.match(cls(root,'pool-icon')[2].src,/Adoption%20Papers\.png$/);
});

test('a comparison has just one unlabeled picker above its cards',async()=>{
 const {root,receive}=await fixture();
 receive({...payload,cards:[item,{...item,id:'collectible:331'}],layout:'comparison'});
 assert.equal(root.find(n=>n.tagName==='select').length,1);
 assert.equal(cls(root,'bar')[0].querySelector('select'),root.querySelector('select'));
 assert.equal(cls(root,'head').every(head=>!head.querySelector('select')),true);
 assert.doesNotMatch(root.textContent,/Edition/);
});
test('inline copy extends or replaces prose, preserves stats, and expires across editions',async()=>{
 const {root,receive}=await fixture({serve:({arguments:a})=>({structuredContent:{
  ...payload,edition:a.edition,results:a.ids.map(id=>({id,status:'verified-mechanics'}))
 }})});
 const entry={id:item.id,description:'Read **this**. <img src=x>\n\n- First bullet.'};
 const data={...payload,cardCopy:{edition:payload.edition,patch:null,entries:[entry]}};
 receive(data);
 assert.match(root.textContent,/Additional info/);
 assert.match(root.textContent,/Homing shots\./);
 assert.equal(cls(root,'inline-copy')[0].querySelector('strong').textContent,'this');
 assert.equal(cls(root,'inline-copy')[0].querySelector('li').textContent,'First bullet.');
 assert.equal(cls(root,'inline-copy')[0].querySelector('img'),null);
 assert.equal(cls(root,'effect').length,1);
 const select=root.querySelector('select');select.value='repentance';await select.onchange();
 assert.doesNotMatch(root.textContent,/Additional info/);
 const switched=root.querySelector('select');switched.value='repentance-plus';await switched.onchange();
 assert.match(root.textContent,/Additional info/);
 receive({...data,cardCopy:{...data.cardCopy,entries:[{...entry,descriptionMode:'replace'}]}});
 assert.doesNotMatch(root.textContent,/Homing shots\./);
 assert.match(root.textContent,/Damage multiplier/);
 assert.equal(cls(root,'stat-value').length,2);
 const sparse={...item,stats:{},effects:[],status:'indexed-only'};
 receive({...payload,cards:[sparse],cardCopy:{...data.cardCopy,entries:[{id:item.id,description:'Researched summary'}]}});
 assert.match(root.textContent,/DescriptionResearched summary/);
 assert.doesNotMatch(root.textContent,/No verified effect summary/);
});
test('model supplied synergy buttons open canonical items and Back restores the original',async()=>{
 const target={...item,id:'collectible:118',name:'Brimstone',related:[]};
 const links=[{id:target.id,name:target.name},...item.related];
 const {root,receive,app}=await fixture({serve:()=>({structuredContent:{...payload,cards:[target]}})});
 receive({...payload,cardCopy:{edition:payload.edition,patch:null,entries:[{id:item.id,synergies:'A researched example.',synergyLinks:links}]}});
 assert.equal(root.find(n=>n.tagName==='button'&&n.textContent==='Godhead').length,1);
 const button=cls(root,'synergy-links')[0].querySelector('button');assert.equal(button.textContent,'Brimstone');
 await button.onclick();
 assert.deepEqual(app.calls[0].arguments.ids,[target.id]);
 assert.match(root.textContent,/Brimstone/);
 root.find(n=>n.tagName==='button'&&n.textContent==='Back')[0].onclick();
 assert.match(root.textContent,/Sacred Heart/);
 assert.match(root.textContent,/A researched example/);
});

test('sparse cards show added stats and icon-bearing effects in the regular panel without Sources by default',async()=>{
 const {root,receive}=await fixture(),sparse={...item,stats:{},effects:[],status:'indexed-only'};
 const cardCopy={edition:payload.edition,patch:null,entries:[{id:item.id,statOverrides:{keys:1},effectLines:[{text:'Charges the active item.'}]}]};
 const data={...payload,cards:[sparse],cardCopy};
 receive(data);
 const mechanics=root.querySelector('details');
 assert.match(mechanics.textContent,/Stats and effects/);
 assert.match(mechanics.textContent,/Keys: \+1/);
 assert.match(mechanics.textContent,/Charges the active item/);
 assert.equal(cls(mechanics,'effect')[0].children[0].children.length,4);
 assert.doesNotMatch(root.textContent,/Sources|No verified effect summary/);
 receive({...data,presentation:{mode:'customized',preserveDefaultOrder:true,components:[{type:'details',visible:true}]}});
 assert.ok(root.find(x=>x.tagName==='summary'&&x.textContent==='Sources').length);
});

test('a card without gameplay rows never shows an empty mechanics dropdown',async()=>{
 const {root,receive}=await fixture();
 receive({...payload,cards:[{...item,stats:{quality:4},effects:[],status:'indexed-only'}]});
 assert.equal(root.querySelector('details'),null);
 assert.match(root.textContent,/★★★★/);
 assert.doesNotMatch(root.textContent,/Stats and effects|No verified effect summary/);
});

test('pool UI combines exact shared artwork and preserves all single-mode or distinct labels',async()=>{
 const {root,receive}=await fixture();
 const labels=['Greed Devil Room','Angel Room','Devil Room','Curse Room','Greed Curse Room','Greed Shop',
  'Treasure Room','Greed Treasure Room','Custom A','Custom B','No Art A','No Art B'];
 const standAlone=poolIconsFor(['Shell Game'])['Shell Game'];
 receive({...payload,cards:[{...item,pools:labels,poolIcons:{...poolIconsFor(labels),'Custom A':standAlone,'Custom B':standAlone}}]});
 const entries=cls(root,'pool-entry');
 assert.deepEqual(entries.map(e=>e.attrs['data-tooltip']??e.textContent),[
  'Devil Room + Greed','Angel Room','Curse Room + Greed','Greed Shop','Treasure Room','Greed Treasure Room',
  'Custom A · Custom B','No Art A','No Art B']);
 assert.deepEqual(entries.filter(e=>e.tabIndex===0).map(e=>e.textContent),
  ['Devil Room + Greed','Angel Room','Curse Room + Greed','Greed Shop','Treasure Room','Greed Treasure Room','Custom A · Custom B']);
 assert.deepEqual(cls(root,'pool-icon').map(e=>e.attrs['data-pool-mode']),
  ['both','normal','both','greed','normal','greed','normal']);
 receive({...payload,cards:[{...item,pools:labels,poolIcons:poolIconsFor(labels)}],
  presentation:{mode:'composable',components:[{type:'pools',icons:{visible:false}}]}});
 assert.deepEqual(cls(root,'pool-entry').map(e=>e.textContent),labels);
 for(const [label,mode] of [['Greed Devil Room','greed'],['Devil Room','normal']]){
  receive({...payload,cards:[{...item,pools:[label],poolIcons:poolIconsFor([label])}]});
  assert.equal(cls(root,'pool-entry')[0].attrs['data-tooltip'],label);
  assert.equal(cls(root,'pool-icon')[0].attrs['data-pool-mode'],mode);
 }
});

test('a pool label opens on tap, toggles, and dismisses on Escape',async()=>{
 const {root,receive}=await fixture();
 const pools=['Shop'];
 receive({...payload,cards:[{...item,pools,poolIcons:poolIconsFor(pools)}]});
 const entry=cls(root,'pool-entry')[0];
 entry.events.click();
 assert.equal(entry.attrs['data-pool-open'],'');
 entry.events.click();
 assert.equal(entry.attrs['data-pool-open'],undefined);
 entry.events.keydown({key:'Enter',preventDefault(){}});
 assert.equal(entry.attrs['data-pool-open'],'');
 entry.events.keydown({key:'Escape'});
 assert.equal(entry.attrs['data-pool-open'],undefined);
});

test('heart stats use the original HUD atlas for red, blue, black and Eternal Hearts',async()=>{
 const {root,receive}=await fixture();
 receive({...payload,cards:[{...item,stats:{redHeartContainers:1,soulHearts:1,blackHearts:2,eternalHearts:1}}]});
 const icons=cls(root,'hud-icon');
 assert.equal(icons.length,4);
 assert.ok(icons.every(x=>x.style.backgroundImage.includes('ui_hearts.png')));
 assert.deepEqual(icons.map(x=>x.style.backgroundPosition),['0px 0px','0px -22px','-44px -22px','-66px 0px']);
 assert.ok(icons.every(x=>x.style.backgroundSize==='154px 88px'));
});

test('coins, bombs, and keys use the real inventory counter HUD art, not pickups',async()=>{
 const {root,receive}=await fixture();
 receive({...payload,cards:[{...item,stats:{coins:1,bombs:1,keys:1}}]});
 const icons=cls(root,'hud-icon');
 assert.deepEqual(icons.map(x=>x.style.backgroundPosition),['0px 0px','0px -22px','-22px 0px']);
 assert.ok(icons.every(x=>x.style.backgroundImage.includes('hudpickups.png')));
});

test('effects-only cards use the mechanics spacing and stat tooltips carry no value judgments',async()=>{
 const {root,receive}=await fixture();
 receive({...payload,cards:[{...item,stats:{}}]});
 const panel=cls(root,'mechanics-panel')[0];
 assert.deepEqual(panel.children.map(x=>x.tagName),['summary','ul']);
 assert.match(readFileSync(new URL('../ui/widget.css',import.meta.url),'utf8'),/mechanics-panel\[open\]>summary\+\*\{margin-block-start:10px\}/);
 receive(payload);
 const values=cls(root,'stat-value');
 assert.equal(values[0].attrs['data-tooltip'],'Damage multiplier');
 assert.equal(values[1].attrs['data-tooltip'],'Shot speed');
 assert.ok(values.every(x=>!/beneficial|detrimental/i.test(x.textContent)));
});
