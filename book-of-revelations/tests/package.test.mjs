import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {stagePlugin} from '../scripts/package-plugin.mjs';
import {catalog,knowledge} from '../scripts/lookup.mjs';
import {outputSchemas} from '../server/tools/schemas.mjs';
import {executeTool} from '../server/tools/tool-service.mjs';

test('portable package contains only manifests and runtime skills; fallback is canonical',()=>{
 const root=mkdtempSync(join(tmpdir(),'isaac-plugin-'));
 try {
  stagePlugin(root);
  assert.deepEqual(readdirSync(root).sort(),['mcp.json','plugin.json','skills']);
  const skills=['gameplay-analysis','progression-analysis','version-research'];
  assert.deepEqual(readdirSync(join(root,'skills')).sort(),skills);
  for(const name of skills)assert.match(readFileSync(join(root,'skills',name,'SKILL.md'),'utf8'),new RegExp('^---\\nname: '+name+'\\ndescription: .+\\n---'));
  const refs=join(root,'skills/gameplay-analysis/references');
  const read=p=>JSON.parse(readFileSync(join(refs,p),'utf8'));
  const index=read('catalog-index.json');
  const rows=index.shards.flatMap(s=>{const file=read(s.path);assert.equal(file.sourceRevision,index.sourceRevision);return file.entities;});
  const canon=new Map(catalog.entities.map(e=>[e.id,e]));
  const assets=new Map(catalog.assets.map(a=>[a.id,a]));
  assert.equal(rows.length,canon.size);
  assert.equal(rows.flatMap(r=>r.assets).length,assets.size);
  for(const row of rows){
   assert.equal(row.name,canon.get(row.id).name);
   assert.deepEqual(row.assets.map(a=>a.path),canon.get(row.id).assetRefs.map(ref=>assets.get(ref).encodedPath));
  }
  assert.deepEqual(read('mechanics.json'),knowledge);
  assert.equal(read('source-policy.json').sources['official-patch-notes'].url,'https://store.steampowered.com/news/app/250900');
 } finally {rmSync(root,{recursive:true,force:true});}
});

test('every public tool publishes schema-conforming output and research starts on evidence gaps',()=>{
 const queries=['Sacrd Hart','Isaac','???','no such item 123'];const ids=['collectible:182','collectible:331','collectible:118','absent'];
 const edition='repentance-plus';
 const cases={
  search_entities:{queries},list_entities:{type:'collectible',limit:4},get_entities:{ids,edition,patch:'unknown'},
  get_assets:{ids},get_interactions:{ids,edition},get_unlocks:{ids,edition},render_entities:{ids,edition,includeInteractions:true},render_assets:{ids,edition},
 };
 for(const [op,args] of Object.entries(cases)) {
  const output=executeTool(catalog,knowledge,op,args);
  const checked=outputSchemas[op].safeParse(output);assert.ok(checked.success,op+': '+(!checked.success?checked.error.message:''));
 }
 const out=executeTool(catalog,knowledge,'get_entities',cases.get_entities);
 assert.equal(out.research.edition,edition);
 assert.equal(out.research.sources[0].url,'https://isaacguru.com/wiki/isaac');
 assert.ok(out.results.every(r=>!r.facts?.unlock));
});
test('engine, tool, and UI imports respect ownership boundaries',()=>{
 const project=new URL('../',import.meta.url);
 const importsOf=dir=>readdirSync(new URL(dir,project)).filter(x=>x.endsWith('.mjs')).flatMap(file=>{
   const body=readFileSync(new URL(dir+file,project),'utf8');
   return [...body.matchAll(/^(?:import|export)[^\n]+from\s*['"]([^'"]+)['"]/gm)].map(x=>x[1]);
 });
 assert.ok(importsOf('server/engines/').every(x=>x.startsWith('./')||['../../data/active-charges.json','../../data/item-reference.json','../../data/legacy-reference.json'].includes(x)));
 assert.ok(importsOf('server/tools/').every(x=>x==='zod'||x.startsWith('./')||x.startsWith('../engines/')));
 assert.deepEqual(importsOf('ui/').sort(),['../server/engines/presentation-engine.mjs','../server/engines/pool-icons.mjs','./native-icons.mjs','./pool-fit.mjs','@modelcontextprotocol/ext-apps'].sort());
});


test('hosted overlay keeps both pointers without restoring desktop-only MCP config',()=>{
 const temp=mkdtempSync(join(tmpdir(),'isaac-hosted-test-'));
 const name='gpt-f0b041cc12f03e90c310e1a4f6ae526a',apps='./.app.json';
 const iface={displayName:'Book of Revelations',defaultPrompt:['One','Two','Three']};
 const mapping={apps:{isaac:{id:'asdk_app_fixture01'}}};
 const write=(n,body)=>{const p=join(temp,n);writeFileSync(p,JSON.stringify(body));return p};
 try {
  const baseline=write('baseline.json',{name,extensions:{'com.openai':{apps,interface:iface}}});
  const legacy=write('legacy.json',{name,skills:'./skills',mcpServers:'./.mcp.json'});
  const out=join(temp,'pkg');
  stagePlugin(out,{baseline,legacy,apps:write('app.json',mapping),version:'0.48.2'});
  assert.deepEqual(readdirSync(out).sort(),['.app.json','.codex-plugin','plugin.json','skills']);
  const read=p=>JSON.parse(readFileSync(join(out,p),'utf8'));
  assert.deepEqual(read('.app.json'),mapping);
  assert.equal(read('plugin.json').extensions['com.openai'].apps,apps);
  assert.deepEqual(read('plugin.json').extensions['com.openai'].interface.defaultPrompt,iface.defaultPrompt);
  assert.equal(read('.codex-plugin/plugin.json').apps,apps);
  assert.equal(read('.codex-plugin/plugin.json').mcpServers,undefined);
 } finally {rmSync(temp,{recursive:true,force:true});}
});
