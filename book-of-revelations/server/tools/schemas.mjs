import { z } from 'zod';
import { presentation, style } from './presentation-schema.mjs';
import {iconDefinitions} from '../engines/semantic-icons.mjs';
import {statMeta} from '../engines/presentation-engine.mjs';

const id = z.string().min(1).max(512);
const ids = z.array(id).min(1).max(32);
const edition = z.enum(['repentance','repentance-plus']);
const type = z.enum(['collectible','boss','character','destination','mechanic','object','pickup','trinket','ui']);
const subtype = z.string().min(1).max(128);
const patch = z.string().min(1).max(64);
const layout = z.enum(['detail','comparison','collection']);
const limit = z.number().int().min(1).max(50);
const count = z.number().int().nonnegative();
const revision = z.string().regex(/^[a-f0-9]{40}$/);
const cardCopyFields={
 id, description:z.string().trim().min(1).max(2400).optional().describe('Inline Markdown description: paragraphs, bullet lists, bold and italic.'),
 descriptionMode:z.enum(['append','replace']).optional().describe('Append by default; replace hides the bundled prose effects, not numeric stats. A supplied description fills an otherwise empty summary.'),
 synergies:z.string().trim().min(1).max(2400).optional().describe('Inline Markdown synergies specific to this item and edition. Does not replace canonical interaction data.'),
 statOverrides:z.partialRecord(z.enum(Object.keys(statMeta).filter(k=>k!=='quality')),z.number().min(-1000000).max(1000000)).optional()
  .describe('Verified gameplay numbers only, e.g. flatDamage, shotSpeed, or keys. Never use for quality/stars or other header metadata. Add only relevant missing values, or correct a specific sourced value.'),
 effectLines:z.array(z.strictObject({
  text:z.string().trim().min(1).max(400),
  icon:z.enum(['effect',...Object.keys(iconDefinitions).filter(k=>k!=='quality')]).optional().describe('Existing concept icon. Omit for the default sparkle.'),
 })).min(1).max(8).optional().describe('Only new, verified gameplay mechanics: what the item does, when it triggers, and real exceptions. Do not restate shown facts, quality, pool, or type. Put strategy, context, and comparisons in description or synergies instead.'),
 synergyIds:z.array(id).min(1).max(8).optional().describe('Canonical IDs of researched synergy targets; clickable buttons open those items in the widget.'),
};
const cardCopyEntry=z.strictObject(cardCopyFields).refine(entry=>(entry.description||entry.synergies||entry.synergyIds||entry.effectLines||Object.keys(entry.statOverrides??{}).length)&&(!entry.descriptionMode||entry.description),{message:'Provide at least one display override; descriptionMode requires a description.'})
 .refine(entry=>!entry.synergyIds||(new Set(entry.synergyIds).size===entry.synergyIds.length&&!entry.synergyIds.includes(entry.id)),{message:'Synergy IDs must be unique and cannot include the item itself.'});
const cardCopyList=z.array(cardCopyEntry).min(1).max(16).superRefine((entries,ctx)=>{
 if(new Set(entries.map(x=>x.id)).size!==entries.length)ctx.addIssue({code:'custom',message:'Only one cardCopy entry per ID.'});
 if(entries.reduce((sum,x)=>sum+(x.description?.length??0)+(x.synergies?.length??0)+(x.effectLines??[]).reduce((n,row)=>n+row.text.length,0),0)>8000)ctx.addIssue({code:'custom',message:'Inline copy must total at most 8000 characters.'});
});
const cardCopyScope=z.object({edition,patch:patch.nullable(),entries:z.array(z.object({...cardCopyFields,synergyLinks:z.array(z.object({id,name:z.string()})).optional()})).min(1).max(16)});
export const inputSchemas = {
  search_entities: z.object({ queries:z.array(z.string().min(1).max(128)).min(1).max(32), type:type.optional(), subtype:subtype.optional(), limit:limit.optional() }),
  list_entities: z.object({ type:type.optional(), subtype:subtype.optional(), offset:count.optional(), limit:limit.optional() }),
  get_entities: z.object({ ids, edition, patch:patch.optional() }),
  get_assets: z.object({ ids }),
  get_interactions: z.object({ ids:ids.min(2).max(16), edition }),
  get_unlocks: z.object({ ids, edition }),
  render_entities: z.object({ ids, edition, patch:patch.optional(), layout:z.union([layout,z.literal('auto')]).optional(), includeInteractions:z.boolean().optional(), presentation:presentation.optional(), cardCopy:cardCopyList.optional().describe('Omit by default. Per-ID display additions scoped to the requested edition and patch, only for researched gaps, a specific correction, or requested extra material. Does not modify the catalog.') }),
  render_assets: z.strictObject({ ids, edition, patch:patch.optional(), assetId:id.optional().describe('An exact registered asset ID from get_assets; valid only when rendering a single entity. Omit to use each original sprite.'), style:style.optional() }),
};

const source=z.object({name:z.string(),url:z.url(),use:z.string()});
const research=z.object({edition,reason:z.string(),sources:z.array(source),instruction:z.string()});
const entity=z.looseObject({id,name:z.string(),type,subtype:subtype.nullish(),identityStatus:z.string()});
const asset=z.looseObject({id:z.string(),entityId:id,role:z.string(),url:z.url(),encodedPath:z.string(),mediaType:z.string(),motion:z.string()});
const facts=z.looseObject({edition,patch:patch.nullish(),sources:z.array(z.url())});
const status=z.enum(['not-found','indexed-only','edition-only','verified-mechanics']);
const legacyReference=z.object({source:z.string(),edition:z.null(),instruction:z.string(),entries:z.array(z.object({sourceKey:z.string(),fields:z.record(z.string(),z.unknown())}))});
const cardMechanics=z.object({hasStats:z.boolean(),hasEffects:z.boolean(),instruction:z.string().optional()});
const interactionRecord=z.looseObject({ids,editions:z.array(edition),summary:z.string(),sources:z.array(z.url())});
const interactions=z.object({edition,status:z.enum(['partial-documented','not-documented']),complete:z.literal(false),matches:z.array(interactionRecord),research:research.optional()});
const knowledgeHeader={edition,patch:patch.nullable(),datasetRevision:revision,knowledgeRevision:z.string()};
const renderResult=z.object({schemaVersion:z.literal(1),...knowledgeHeader,layout,
  cards:z.array(z.looseObject({id,name:z.string(),status,sprite:asset.nullable(),assets:z.array(asset)})),
  cardCopy:cardCopyScope.optional(),interactions:interactions.nullable(),presentation:presentation.nullable(),icons:z.record(z.string(),z.unknown()),statMeta:z.record(z.string(),z.unknown()),
});
export const outputSchemas={
  search_entities:z.object({datasetRevision:revision,results:z.array(z.object({query:z.string(),status:z.enum(['not-found','ambiguous','exact','candidate']),total:count,topMatches:count,matches:z.array(entity.extend({score:count}))}))}),
  list_entities:z.object({datasetRevision:revision,total:count,offset:count,nextOffset:count.nullable(),results:z.array(entity)}),
  get_entities:z.object({...knowledgeHeader,results:z.array(z.looseObject({id,status,entity:entity.optional(),facts:facts.nullish(),assets:z.array(asset).optional(),cardMechanics:cardMechanics.optional(),legacyReference:legacyReference.optional()})),research:research.optional()}),
  get_assets:z.object({datasetRevision:revision,results:z.array(z.object({id,status:z.enum(['not-found','no-assets','found']),assets:z.array(asset)}))}),
  get_interactions:interactions,
  get_unlocks:z.object({...knowledgeHeader,results:z.array(z.object({id,status:z.enum(['verified','unknown','not-found']),unlock:z.union([z.string(),z.array(z.string())]).nullable(),sources:z.array(z.url())})),research:research.optional()}),
  render_entities:renderResult,
  render_assets:renderResult,
};
