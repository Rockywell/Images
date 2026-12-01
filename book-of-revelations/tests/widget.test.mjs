import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../ui/widget.mjs',import.meta.url),'utf8')
 .replace("import {App} from '@modelcontextprotocol/ext-apps';",'const App=globalThis.widgetFixture.App;')
 .replace("import {project,statMeta} from '../server/engines/presentation-engine.mjs';",'const project=globalThis.widgetFixture.project;const statMeta={};');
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
async function fixture(motion=false){
 const root=new Node('main');root.id='app';
 globalThis.document={
  getElementById:id=>root.find(x=>x.id===id)[0]??null,
  createElement:tag=>new Node(tag),
  createTextNode:text=>new Node('#text',text)
 };
 const media={matches:motion,addEventListener(name,cb){this.onchange=cb}};
 globalThis.matchMedia=()=>media;
 let app;
 globalThis.widgetFixture={
  App:class {
   constructor(){app=this;this.opened=[];this.calls=[]}
   connect(){return Promise.resolve()}
   openLink({url}){this.opened.push(url);return Promise.resolve({})}
   callServerTool(req){this.calls.push(req);return Promise.resolve({structuredContent:{...payload,edition:req.arguments.edition}})}
  },
  project:(result,{presentation,layout,icons})=>({...result,presentation,layout,icons})
 };
 await import('data:text/javascript;base64,'+Buffer.from(source+'\n// '+(++nonce)).toString('base64'));
 return {app,root,media,receive:d=>app.ontoolresult({structuredContent:d})};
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
 assert.equal(root.find(x=>x.tagName==='details')[1].open,false);
 assert.match(root.textContent,/★{4}/);
 assert.equal(cls(root,'stat')[0].style['--category-color'],'#a61414');
 assert.match(cls(root,'stat-value')[0].textContent,/×2.3.*Beneficial/);
 assert.match(cls(root,'stat-value')[1].textContent,/-0.25.*Detrimental/);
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
 assert.equal(cls(root,'stat-value')[0].children[0].style['--icon-size'],'22px');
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

test('standalone art autoplays; reduced motion never requests animation before opt-in',async()=>{
 const {root,receive,media}=await fixture();
 const sprite={...item.sprite,url:cdn+'Isaac/Pickups/Blended%20Heart.gif',mediaType:'image/gif'};
 const assetPayload={...payload,cards:[{...item,sprite,wikiUrl:null,wikiSearchUrl:'https://bindingofisaacrebirth.wiki.gg/wiki/Special:Search?search=Blended+Heart'}],
  presentation:{mode:'composable',components:[{type:'sprite',style:{spriteSize:120}}]}};
 receive(assetPayload);
 assert.equal(root.querySelector('img').src,sprite.url);assert.equal(root.querySelector('button'),null);
 assert.match(root.querySelector('a').href,/Special:Search/);
 assert.equal(cls(root,'art')[0].style['--sprite-size'],'120px');
 media.matches=true;media.onchange();
 assert.equal(root.querySelector('img'),null);
 root.querySelector('button').events.click();
 assert.equal(root.querySelector('img').src,sprite.url);
 assert.equal(root.querySelector('a').focused,true);
});

test('untrusted sprite links are not emitted and model map keys do not resolve prototypes',async()=>{
 const {root,receive}=await fixture();receive({...payload,cards:[{...item,stats:JSON.parse('{"constructor":2}'),sprite:{url:'https://example.com/unsafe.png'}}]});
 assert.equal(root.find(x=>x.tagName==='img').filter(x=>x.src==='https://example.com/unsafe.png').length,0);
 assert.match(root.textContent,/No sprite/);
 assert.equal(cls(root,'stat-label')[0].textContent,'constructor');
});
