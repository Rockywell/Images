import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { catalog, knowledge, manifest } from './lookup.mjs';
import { resolveAsset } from '../server/engines/asset-engine.mjs';
import { sources, researchGap } from '../server/engines/research-policy.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const src=join(root,'plugin');
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const write=(path,value)=>writeFileSync(path,JSON.stringify(value,null,2)+'\n');
const compact=(path,head,rows)=>writeFileSync(path,
  JSON.stringify(head).slice(0,-1)+',"entities":[\n'+rows.map(row=>JSON.stringify(row)).join(',\n')+'\n]}\n');

export function stagePlugin(out,{baseline,legacy,version='0.48.0'}={}) {
  mkdirSync(out,{recursive:true});
  if(readdirSync(out).length)throw new Error('Choose a new, empty package directory');
  const template=read(join(src,'plugin.json'));
  const base=baseline?read(baseline):template;
  if(baseline&&base.name!=='gpt-f0b041cc12f03e90c310e1a4f6ae526a')throw new Error('Wrong private plugin manifest');
  if(!/^\d+\.\d+\.\d+$/.test(version))throw new Error('Expected semantic version');
  const currentInterface=base.extensions['com.openai'].interface;
  const copy='Version-aware Binding of Isaac mechanics, comparisons, and interactive cards with original sprites.';
  const next={...base,version,description:copy,extensions:{...base.extensions,'com.openai':{
    ...base.extensions['com.openai'],interface:{...currentInterface,shortDescription:'Isaac item lookup, comparisons, and sprites',longDescription:copy},
  }}};
  write(join(out,'plugin.json'),next);
  cpSync(join(src,'mcp.json'),join(out,'mcp.json'));
  cpSync(join(src,'skills'),join(out,'skills'),{recursive:true});
  // Compatibility releases overlay the already installed icon; this script never copies private art into Git.
  if(legacy) {
    const prior=read(legacy);
    if(prior.name!==base.name)throw new Error('Manifest identity mismatch');
    mkdirSync(join(out,'.codex-plugin'));
    write(join(out,'.codex-plugin/plugin.json'),{...prior,version,description:copy,interface:next.extensions['com.openai'].interface});
  }
  const ref=join(out,'skills/gameplay-analysis/references');
  const dir=join(ref,'catalog');mkdirSync(dir,{recursive:true});
  const assetMap=new Map(catalog.assets.map(a=>[a.id,a]));
  for(const shard of manifest.shards){
    const source=read(join(root,'data',shard.path));
    const entities=source.entities.map(({id,name,type,subtype,aliases,identityStatus,assetRefs})=>({
      id,name,type,...(subtype?{subtype}:{}),...(aliases.length?{aliases}:{}),identityStatus,
      assets:assetRefs.map(id=>{const a=resolveAsset(catalog,assetMap.get(id));return {
        path:a.encodedPath,mediaType:a.mediaType,...(a.edition?{edition:a.edition}:{})
      };}),
    }));
    compact(join(ref,shard.path),{sourceRevision:catalog.sourceRevision},entities);
  }
  write(join(ref,'catalog-index.json'),{sourceRevision:catalog.sourceRevision,assetBase:catalog.assetBase,
    entityCount:manifest.entityCount,assetCount:manifest.assetCount,knowledgeRevision:knowledge.revision,shards:manifest.shards});
  write(join(ref,'mechanics.json'),knowledge);
  write(join(ref,'source-policy.json'),{sources,defaultResearch:researchGap('repentance-plus','Do not assert an edition or patch beyond the evidence.').instruction});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const args=process.argv.slice(2);
  if(args.length%2)throw new Error('Use --out DIR [--baseline FILE] [--legacy FILE] [--version VERSION]');
  const opt=Object.fromEntries(Array.from({length:args.length/2},(_,i)=>[args[2*i].slice(2),args[2*i+1]]));
  if(!opt.out||Object.keys(opt).some(k=>!['out','baseline','legacy','version'].includes(k)))throw new Error('Invalid package arguments');
  stagePlugin(resolve(opt.out),opt);
}
