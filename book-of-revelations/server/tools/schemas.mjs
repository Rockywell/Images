import { z } from 'zod';
import { presentation, style } from './presentation-schema.mjs';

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
export const inputSchemas = {
  search_entities: z.object({ queries:z.array(z.string().min(1).max(128)).min(1).max(32), type:type.optional(), subtype:subtype.optional(), limit:limit.optional() }),
  list_entities: z.object({ type:type.optional(), subtype:subtype.optional(), offset:count.optional(), limit:limit.optional() }),
  get_entities: z.object({ ids, edition, patch:patch.optional() }),
  get_assets: z.object({ ids }),
  get_interactions: z.object({ ids:ids.min(2).max(16), edition }),
  get_unlocks: z.object({ ids, edition }),
  render_entities: z.object({ ids, edition, patch:patch.optional(), layout:z.union([layout,z.literal('auto')]).optional(), includeInteractions:z.boolean().optional(), presentation:presentation.optional() }),
  render_assets: z.strictObject({ ids, edition, patch:patch.optional(), assetId:id.optional().describe('An exact registered asset ID from get_assets; valid only when rendering a single entity. Omit to use each original sprite.'), style:style.optional() }),
};

const source=z.object({name:z.string(),url:z.url(),use:z.string()});
const research=z.object({edition,reason:z.string(),sources:z.array(source),instruction:z.string()});
const entity=z.looseObject({id,name:z.string(),type,subtype:subtype.nullish(),identityStatus:z.string()});
const asset=z.looseObject({id:z.string(),entityId:id,role:z.string(),url:z.url(),encodedPath:z.string(),mediaType:z.string(),motion:z.string()});
const facts=z.looseObject({edition,patch:patch.nullish(),sources:z.array(z.url())});
const status=z.enum(['not-found','indexed-only','edition-only','verified-mechanics']);
const interactionRecord=z.looseObject({ids,editions:z.array(edition),summary:z.string(),sources:z.array(z.url())});
const interactions=z.object({edition,status:z.enum(['partial-documented','not-documented']),complete:z.literal(false),matches:z.array(interactionRecord),research:research.optional()});
const knowledgeHeader={edition,patch:patch.nullable(),datasetRevision:revision,knowledgeRevision:z.string()};
const renderResult=z.object({schemaVersion:z.literal(1),...knowledgeHeader,layout,
  cards:z.array(z.looseObject({id,name:z.string(),status,sprite:asset.nullable(),assets:z.array(asset)})),
  interactions:interactions.nullable(),presentation:presentation.nullable(),icons:z.record(z.string(),z.unknown()),statMeta:z.record(z.string(),z.unknown()),
});
export const outputSchemas={
  search_entities:z.object({datasetRevision:revision,results:z.array(z.object({query:z.string(),status:z.enum(['not-found','ambiguous','exact','candidate']),total:count,topMatches:count,matches:z.array(entity.extend({score:count}))}))}),
  list_entities:z.object({datasetRevision:revision,total:count,offset:count,nextOffset:count.nullable(),results:z.array(entity)}),
  get_entities:z.object({...knowledgeHeader,results:z.array(z.looseObject({id,status,entity:entity.optional(),facts:facts.nullish(),assets:z.array(asset).optional()})),research:research.optional()}),
  get_assets:z.object({datasetRevision:revision,results:z.array(z.object({id,status:z.enum(['not-found','no-assets','found']),assets:z.array(asset)}))}),
  get_interactions:interactions,
  get_unlocks:z.object({...knowledgeHeader,results:z.array(z.object({id,status:z.enum(['verified','unknown','not-found']),unlock:z.union([z.string(),z.array(z.string())]).nullable(),sources:z.array(z.url())})),research:research.optional()}),
  render_entities:renderResult,
  render_assets:renderResult,
};
