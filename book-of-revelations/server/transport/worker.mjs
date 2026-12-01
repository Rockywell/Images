import {McpServer,createMcpHandler} from '@modelcontextprotocol/server';
import {catalog,knowledge} from './generated/data.mjs';
import html from './generated/widget.mjs';
import {executeTool} from '../tools/tool-service.mjs';
import {RESOURCE_URI,RESOURCE_MIME,resourceMeta,descriptors,resultFor} from '../tools/tool-contract.mjs';
import {inputSchemas,outputSchemas} from '../tools/schemas.mjs';
export function createServer(){
 const server=new McpServer({name:'Book of Revelations',version:'0.2.0'},{instructions:'Use the exact edition and stable entity IDs. Batch entity discovery and lookup. Read research guidance when knowledge is partial; missing evidence is not incompatibility. Unlocks are opt-in. Only render_entities mounts a visual card; never substitute arbitrary art.'});
 server.registerResource('entity-cards',RESOURCE_URI,{mimeType:RESOURCE_MIME},async()=>({contents:[{uri:RESOURCE_URI,mimeType:RESOURCE_MIME,text:html,_meta:resourceMeta}]}));
 for(const [name,d] of Object.entries(descriptors))server.registerTool(name,{...d,inputSchema:inputSchemas[name],outputSchema:outputSchemas[name],annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},async args=>{
  try{return resultFor(name,executeTool(catalog,knowledge,name,args))}catch(e){const userError=/^(Invalid |Specify |Detail requires |Explicit edition |Unknown layout)/.test(e.message);return {isError:true,content:[{type:'text',text:JSON.stringify({code:userError?'INVALID_ARGUMENT':'INTERNAL_ERROR',message:userError?e.message:'Isaac could not complete this request.'})}]}}
 });
 return server;
}
// SDK-managed stateless transport; no storage, auth tokens, legacy route rewrites or proxy image bytes.
const handle=createMcpHandler(createServer);
export default {fetch(request,env,ctx){const u=new URL(request.url);if(u.pathname!=='/mcp')return new Response('Book of Revelations MCP. Use /mcp.',{status:u.pathname==='/'?200:404});if(request.headers.get('content-length')>65536)return new Response('Request too large',{status:413});return handle.fetch(request)}};
