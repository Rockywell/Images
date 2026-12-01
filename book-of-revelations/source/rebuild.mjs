import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {normalize,bucket} from "../skills/instructions/scripts/engine.mjs";
function flatten(o,g=[]){return Object.entries(o).flatMap(([n,v])=>typeof v==="string"?[{key:[...g,n].join("/"),g,n,url:v}]:flatten(v,[...g,n]))}
function build(index,paths,cfg,prior={}){
 const prefix=`https://raw.githubusercontent.com/${cfg.repo}/main/`, rows=flatten(index),byKey=new Map(rows.map(x=>[x.key,x])),valid=new Set(paths),entities=new Map(),assets=new Map(),ids={...prior};
 const pathOf=r=>{if(!r.url.startsWith(prefix))throw Error("Invalid source URL "+r.url);return decodeURIComponent(r.url.slice(prefix.length))};
 for(const row of rows){
  const old=pathOf(row),path=cfg.fixes[old]?.path??old;if(!path.startsWith("Isaac/")||!valid.has(path)||assets.has(path))throw Error("Invalid or duplicate path "+path);
  const key=cfg.groups[row.key]??row.key,root=byKey.get(key);if(!root)throw Error("Missing variant parent "+key);
  const type=({Items:"collectible",Bosses:"boss",Characters:"character",Destinations:"destination",Mechanics:"mechanic",Objects:"object",Pickups:"pickup",Trinkets:"trinket",UI:"ui"})[root.g[0]];if(!type)throw Error("Unknown type "+root.g[0]);
  const name=cfg.fixes[pathOf(root)]?.name??root.n,id=cfg.official[key]??ids[key]??type+":indexed:"+encodeURIComponent(key);
  if(ids[key]&&ids[key]!==id)throw Error("Identity migration required "+key);ids[key]=id;
  const found=entities.get(id);if(found&&found.sourceKey!==key)throw Error("Entity collision "+id);
  const e=found??{id,name,type,subtype:root.g.slice(1).join(" / ")||null,aliases:[...new Set([root.n,...(cfg.aliases[key]??[])].filter(n=>n!==name))],sourceKey:key,identityStatus:cfg.official[key]?"verified":"indexed-candidate",assetRefs:[]};
  if(key!==row.key&&!e.aliases.includes(row.n))e.aliases.push(row.n);
  const ext=path.split(".").pop().toLowerCase();if(!["png","gif","webp","jpg","jpeg"].includes(ext))throw Error("Unexpected extension "+path);
  const a={id:path,entityId:id,role:key===row.key?"sprite":"variant",encodedPath:path.split("/").map(encodeURIComponent).join("/"),mediaType:ext==="jpg"?"image/jpeg":"image/"+ext,edition:null};
  assets.set(path,a);e.assetRefs.push(path);entities.set(id,e);
 }
 const shards=Object.fromEntries(["a-f","g-l","m-r","s-z","other"].map(k=>[k,{schemaVersion:1,sourceRevision:cfg.revision,entities:[],assets:[]}]));
 for(const e of [...entities.values()].sort((a,b)=>a.name.localeCompare(b.name,"en")||a.id.localeCompare(b.id,"en"))){
  e.assetRefs.sort((a,b)=>Number(assets.get(b).role==="sprite")-Number(assets.get(a).role==="sprite")||a.localeCompare(b,"en"));const s=shards[bucket(e.name)];s.entities.push(e);s.assets.push(...e.assetRefs.map(id=>assets.get(id)));
 }
 return {shards,ids,entityCount:entities.size,assetCount:assets.size,assetBase:`https://cdn.jsdelivr.net/gh/${cfg.repo}@${cfg.revision}/`};
}
function encodeShard(s){return '{"schemaVersion":1,"sourceRevision":'+JSON.stringify(s.sourceRevision)+',"entities":[\n'+s.entities.map(e=>JSON.stringify(e)).join(",\n")+'\n],"assets":[\n'+s.assets.map(a=>JSON.stringify(a)).join(",\n")+'\n]}\n'}
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),"utf8")),cfg=read("./config.json"),prior=read("./identity-map.json");
const git=args=>execFileSync("git",args,{cwd:new URL("../../",import.meta.url),encoding:"utf8",maxBuffer:16*1024*1024});
const b=build(JSON.parse(git(["show",cfg.revision+":images.json"])),git(["ls-tree","-r","--name-only","-z",cfg.revision]).split("\0").filter(Boolean),cfg,prior);
const dst=new URL("../skills/instructions/lookup/",import.meta.url),m=read("../skills/instructions/lookup/manifest.json");mkdirSync(new URL("catalog/",dst),{recursive:true});
for(const [key,s] of Object.entries(b.shards))writeFileSync(new URL("catalog/"+key+".json",dst),encodeShard(s));
Object.assign(m,{sourceRevision:cfg.revision,assetBase:b.assetBase,entityCount:b.entityCount,assetCount:b.assetCount,shards:Object.keys(b.shards).map(key=>({range:key,path:"catalog/"+key+".json",entityCount:b.shards[key].entities.length}))});
writeFileSync(new URL("manifest.json",dst),JSON.stringify(m,null,2)+"\n");writeFileSync(new URL("./identity-map.json",import.meta.url),JSON.stringify(b.ids,null,2)+"\n");
