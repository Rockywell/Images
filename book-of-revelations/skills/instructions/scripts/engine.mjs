function normalize(s){return String(s).normalize("NFKD").toLowerCase().replace(/\p{M}/gu,"").replace(/['’]/g,"").replace(/[^a-z0-9]+/g," ").trim()}

function bucket(s){let c=normalize(s)[0]??"";return c>="a"&&c<="f"?"a-f":c>="g"&&c<="l"?"g-l":c>="m"&&c<="r"?"m-r":c>="s"&&c<="z"?"s-z":"other"}

function distance(a,b){let d=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const n=[i];for(let j=1;j<=b.length;j++)n[j]=Math.min(d[j]+1,n[j-1]+1,d[j-1]+Number(a[i-1]!==b[j-1]));d=n}return d[b.length]}

function search(c,queries,{type,limit=5}={}){
 if(!Array.isArray(queries)||!queries.length||queries.length>32||!Number.isInteger(limit)||limit<1||limit>50)throw Error("Invalid search");
 return queries.map(query=>{if(typeof query!=="string"||!query.trim()||query.length>128)throw Error("Invalid query");const raw=query.trim().toLowerCase(),q=normalize(query),hits=[];
 for(const e of c.entities){if(type&&e.type!==type)continue;let score=e.id.toLowerCase()===raw?0:Infinity;for(const n of [e.name,...e.aliases]){const x=normalize(n);if(n.trim().toLowerCase()===raw)score=0;else if(q&&q===x)score=Math.min(score,1);else if(q.length>=3&&x.startsWith(q))score=Math.min(score,10+x.length-q.length);else if(q.length>=3&&x.includes(q))score=Math.min(score,25+x.length-q.length);else if(q.length>=4&&x){const d=distance(q,x);if(d<=Math.min(3,Math.floor(q.length*.3)))score=Math.min(score,40+d)}}if(Number.isFinite(score))hits.push({id:e.id,name:e.name,type:e.type,subtype:e.subtype,score})}
 hits.sort((a,b)=>a.score-b.score||a.id.localeCompare(b.id,"en"));const tied=hits.filter(h=>h.score===hits[0]?.score).length;return {query,status:!hits.length?"not-found":tied>1?"ambiguous":hits[0].score===0?"exact":"candidate",total:hits.length,topMatches:tied,matches:hits.slice(0,Math.min(50,Math.max(limit,tied)))}});
}

function editionCheck(edition){if(!["repentance","repentance-plus"].includes(edition))throw Error("Explicit edition required")}

function get(c,k,ids,{edition,includeUnlocks=false}={}){
 editionCheck(edition);if(!Array.isArray(ids)||!ids.length||ids.length>32)throw Error("Invalid IDs");const entities=new Map(c.entities.map(e=>[e.id,e])),assets=new Map(c.assets.map(a=>[a.id,a]));
 return {edition,datasetRevision:c.sourceRevision,knowledgeRevision:k.revision,results:ids.map(id=>{const e=entities.get(id);if(!e)return {id,status:"not-found"};const raw=k.entities[id]?.[edition],facts=raw?{...raw}:null;if(facts&&!includeUnlocks)delete facts.unlock;return {id,status:facts?"verified-mechanics":"indexed-only",entity:e,facts,assets:e.assetRefs.map(id=>assets.get(id)).filter(Boolean).map(a=>({...a,url:c.assetBase+a.encodedPath}))}})};
}

function interactions(k,ids,edition){editionCheck(edition);if(!Array.isArray(ids)||ids.length<2||ids.length>16)throw Error("Provide 2–16 IDs");const set=new Set(ids),matches=k.interactions.filter(x=>x.editions.includes(edition)&&x.ids.every(id=>set.has(id)));return {edition,status:matches.length?"partial-documented":"not-documented",complete:false,matches}}

function unlocks(c,k,ids,edition){const d=get(c,k,ids,{edition,includeUnlocks:true});return {...d,results:d.results.map(r=>({id:r.id,status:r.facts?.unlock?"verified":r.status==="not-found"?"not-found":"unknown",unlock:r.facts?.unlock??null,sources:r.facts?.sources??[]}))}}

function project(d){return {edition:d.edition,datasetRevision:d.datasetRevision,layout:d.results.length===1?"detail":"comparison",cards:d.results.map(r=>({id:r.id,name:r.entity?.name??r.id,type:r.entity?.type??null,status:r.status,quality:r.facts?.quality??null,quote:r.facts?.quote??null,stats:r.facts?.stats??{},effects:r.facts?.effects??[],pools:r.facts?.pools??[],sources:r.facts?.sources??[],sprite:r.assets?.find(a=>a.role==="sprite")??null}))}}
export {normalize,bucket,search,get,interactions,unlocks,project};
