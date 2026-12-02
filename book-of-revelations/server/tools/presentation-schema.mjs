import {z} from 'zod';
const color=z.string().regex(/^#[\da-f]{6}$/i).describe('Six-digit hex color, such as #F17676. No CSS expressions.');
export const statKey=z.string().regex(/^[a-z][a-zA-Z0-9]{0,63}$/);
const px=(min,max)=>z.number().int().min(min).max(max);
export const style=z.strictObject({
 align:z.enum(['start','center','end']).optional(), fontSize:px(10,64).optional(), fontWeight:px(400,800).optional(),
 color:color.optional(), background:color.optional(), borderColor:color.optional(), borderWidth:px(0,8).optional(),
 radius:px(0,40).optional(), padding:px(0,48).optional(), gap:px(0,40).optional(),
 columns:px(1,6).optional(), spriteSize:px(16,256).optional(), width:px(32,1000).optional(),
}).describe('Optional bounded styling. Numeric sizes are CSS pixels except fontWeight and columns.');
export const component=z.strictObject({
 type:z.enum(['sprite','heading','quote','description','synergies','quality','entity-type','stats','effects','pools','details','edition','related','sources','alternate-art','notes','interactions','title']),
 visible:z.boolean().optional(), style:style.optional(), expanded:z.boolean().optional(),
 statistics:z.array(statKey).max(24).optional().describe('Only these actual data keys, in this order, e.g. damageMultiplier, tears, shotSpeed. Unknown or absent stats are not invented.'),
 icons:z.strictObject({visible:z.boolean().optional(),position:z.enum(['label','value']).optional(),size:px(10,40).optional()}).optional(),
});
export const presentation=z.strictObject({
 mode:z.enum(['automatic','customized','composable']),
 preserveDefaultOrder:z.boolean().optional().describe('Customized mode only: apply component overrides within the original grouped layout without reordering.'),
 components:z.array(component).max(24).optional().describe('Ordered list. Customized appends unlisted defaults; visible:false hides a component. Composable renders only this list.'),
 style:style.optional(),
 statColors:z.record(statKey,color).optional().describe('Overrides category colors by raw stat key or semantic icon concept. Does not change the beneficial/detrimental indicator.'),
 title:z.string().trim().min(1).max(120).optional(),
}).superRefine((p,ctx)=>{
 if(p.mode==='composable'&&!p.components?.some(s=>s.visible!==false)){
  ctx.addIssue({code:'custom',path:['components'],message:'Composable mode requires at least one visible component.'});
 }
 if(p.preserveDefaultOrder&&p.mode!=='customized')ctx.addIssue({code:'custom',path:['preserveDefaultOrder'],message:'Only used in customized mode.'});
 const seen=new Set();
 for(const [i,c] of (p.components??[]).entries()){
  if(seen.has(c.type))ctx.addIssue({code:'custom',path:['components',i,'type'],message:'A component type may appear only once per entity template.'});
  seen.add(c.type);
 }
 if(Object.keys(p.statColors??{}).length>24)ctx.addIssue({code:'custom',path:['statColors'],message:'At most 24 category overrides.'});
});
