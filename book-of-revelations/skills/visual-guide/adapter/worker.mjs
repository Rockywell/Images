import {McpServer,createMcpHandler} from '@modelcontextprotocol/server';
import {z} from 'zod';
import {catalog,knowledge} from './generated/data.mjs';
import html from './generated/widget.mjs';
import {executeTool} from '../../instructions/scripts/tool-service.mjs';
import {RESOURCE_URI,RESOURCE_MIME,resourceMeta,descriptors,resultFor} from './tool-contract.mjs';
const ids=z.array(z.string().min(1).max(512)).min(1).max(32),edition=z.enum(['repentance','repentance-plus']);
const type=z.enum(['collectible','boss','character','destination','mechanic','object','pickup','trinket','ui']).optional();
const subtype=z.string().min(1).max(128).optional(),patch=z.string().min(1).max(64).optional();
const schemas={
 search_entities:z.object({queries:z.array(z.string().min(1).max(128)).min(1).max(32),type,subtype,limit:z.number().int().min(1).max(50).optional()}),
 list_entities:z.object({type,subtype,offset:z.number().int().min(0).optional(),limit:z.number().int().min(1).max(50).optional()}),
 get_entities:z.object({ids,edition,patch}),get_assets:z.object({ids}),
 get_interactions:z.object({ids:ids.min(2).max(16),edition}),get_unlocks:z.object({ids,edition}),
 render_entities:z.object({ids,edition,patch,layout:z.enum(['auto','detail','comparison','collection']).optional(),includeInteractions:z.boolean().optional()})
};
export function createServer(){
 const server=new McpServer({name:'Book of Revelations',version:'0.1.0'});
 server.registerResource('entity-cards',RESOURCE_URI,{mimeType:RESOURCE_MIME},async()=>({contents:[{uri:RESOURCE_URI,mimeType:RESOURCE_MIME,text:html,_meta:resourceMeta}]}));
 for(const [name,d] of Object.entries(descriptors))server.registerTool(name,{...d,inputSchema:schemas[name],annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},async args=>{
  try{return resultFor(name,executeTool(catalog,knowledge,name,args))}catch(e){return {isError:true,content:[{type:'text',text:e.message}]}}
 });
 return server;
}
// SDK-managed stateless transport; no storage, auth tokens, legacy route rewrites or proxy image bytes.
const handle=createMcpHandler(createServer);
export default {fetch(request,env,ctx){const u=new URL(request.url);if(u.pathname!=='/mcp')return new Response('Book of Revelations MCP preview. Use /mcp.',{status:u.pathname==='/'?200:404});if(request.headers.get('content-length')>65536)return new Response('Request too large',{status:413});return handle(request,env,ctx)}};
