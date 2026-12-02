import {McpServer,createMcpHandler} from '@modelcontextprotocol/server';
import {catalog,knowledge} from './generated/data.mjs';
import html from './generated/widget.mjs';
import {executeTool} from '../tools/tool-service.mjs';
import {RESOURCE_URI,V11_RESOURCE_URI,V10_RESOURCE_URI,V9_RESOURCE_URI,V8_RESOURCE_URI,V7_RESOURCE_URI,V6_RESOURCE_URI,V5_RESOURCE_URI,V4_RESOURCE_URI,V3_RESOURCE_URI,PRIOR_RESOURCE_URI,LEGACY_RESOURCE_URI,RESOURCE_MIME,resourceMeta,descriptors,resultFor} from '../tools/tool-contract.mjs';
import {inputSchemas,outputSchemas} from '../tools/schemas.mjs';
export function createServer(){
 const server=new McpServer({name:'Book of Revelations',version:'0.3.11'},{instructions:'Use the exact edition and stable entity IDs. Batch entity discovery and lookup. Read research guidance when knowledge is partial; missing evidence is not incompatibility. Unlocks are opt-in. Only render_entities and render_assets mount visual components. Prefer automatic defaults for ordinary requests, customize or compose only when the request benefits, and use render_assets for standalone canonical art. Never substitute arbitrary art. For ordinary cards use the facts already supplied. Add copy only for a verified gameplay gap or requested insight; if web research reveals missing stats or effects, put them into the relevant card rows as well as citing the source. Existing effects do not imply complete stats. Quality is header metadata, never a stat or effect.'});
 for(const [name,uri] of [['entity-cards',RESOURCE_URI],['entity-cards-v11',V11_RESOURCE_URI],['entity-cards-v10',V10_RESOURCE_URI],['entity-cards-v9',V9_RESOURCE_URI],['entity-cards-v8',V8_RESOURCE_URI],['entity-cards-v7',V7_RESOURCE_URI],['entity-cards-v6',V6_RESOURCE_URI],['entity-cards-v5',V5_RESOURCE_URI],['entity-cards-v4',V4_RESOURCE_URI],['entity-cards-v3',V3_RESOURCE_URI],['entity-cards-v2',PRIOR_RESOURCE_URI],['entity-cards-legacy',LEGACY_RESOURCE_URI]])server.registerResource(name,uri,{mimeType:RESOURCE_MIME},async()=>({contents:[{uri,mimeType:RESOURCE_MIME,text:html,_meta:resourceMeta}]}));
 for(const [name,d] of Object.entries(descriptors))server.registerTool(name,{...d,inputSchema:inputSchemas[name],outputSchema:outputSchemas[name],annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},async args=>{
  try{return resultFor(name,executeTool(catalog,knowledge,name,args))}catch(e){const userError=/^(Invalid |Specify |Detail requires |Explicit edition |Unknown layout)/.test(e.message);return {isError:true,content:[{type:'text',text:JSON.stringify({code:userError?'INVALID_ARGUMENT':'INTERNAL_ERROR',message:userError?e.message:'Isaac could not complete this request.'})}]}}
 });
 return server;
}
// SDK-managed stateless transport; no storage, auth tokens, legacy route rewrites or proxy image bytes.
const handle=createMcpHandler(createServer);
export default {fetch(request,env,ctx){const u=new URL(request.url);if(u.pathname!=='/mcp')return new Response('Book of Revelations MCP. Use /mcp.',{status:u.pathname==='/'?200:404});if(request.headers.get('content-length')>65536)return new Response('Request too large',{status:413});return handle.fetch(request)}};
