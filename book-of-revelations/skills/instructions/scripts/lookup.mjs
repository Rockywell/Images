import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {search,get,interactions,unlocks,project} from "./engine.mjs";
const read=p=>JSON.parse(readFileSync(new URL("../lookup/"+p,import.meta.url),"utf8"));
const manifest=read("manifest.json"),knowledge=read(manifest.mechanics),shards=manifest.shards.map(s=>read(s.path));
if(shards.some(s=>s.sourceRevision!==manifest.sourceRevision))throw Error("Mixed revisions");
const catalog={sourceRevision:manifest.sourceRevision,assetBase:manifest.assetBase,entities:shards.flatMap(s=>s.entities),assets:shards.flatMap(s=>s.assets)};
export {catalog,knowledge,manifest};
export function execute(command,p){
 switch(command){case "search":return search(catalog,p.queries,p);case "get":return get(catalog,knowledge,p.ids,p);case "interactions":return interactions(knowledge,p.ids,p.edition);case "unlocks":return unlocks(catalog,knowledge,p.ids,p.edition);case "render":return project(get(catalog,knowledge,p.ids,p));default:throw Error("Unknown command");}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){try{console.log(JSON.stringify(execute(process.argv[2],JSON.parse(process.argv[3]??"{}")),null,2))}catch(e){console.error(e.message);process.exitCode=1}}
