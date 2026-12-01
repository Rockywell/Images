import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {buildCatalog} from '../server/engines/catalog-store.mjs';
import {executeTool} from '../server/tools/tool-service.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../data/'+p,import.meta.url),'utf8'));
const manifest=read('manifest.json'),knowledge=read(manifest.mechanics),catalog=buildCatalog(manifest,manifest.shards.map(s=>read(s.path)),knowledge);
export {catalog,knowledge,manifest};
const aliases={search:'search_entities',list:'list_entities',get:'get_entities',assets:'get_assets',interactions:'get_interactions',unlocks:'get_unlocks',render:'render_entities'};
export function execute(command,p){const r=executeTool(catalog,knowledge,aliases[command]??command,p);return command==='search'?r.results:r}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){try{console.log(JSON.stringify(execute(process.argv[2],JSON.parse(process.argv[3]??'{}')),null,2))}catch(e){console.error(e.message);process.exitCode=1}}
