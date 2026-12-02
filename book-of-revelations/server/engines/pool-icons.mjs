// Original 16×16 MiniMap frames, from the pinned game's minimap_icons.anm2.
const upstream='https://cdn.jsdelivr.net/gh/Derugon/TBoIR-resources@9927c3ea3502ddd9a01a4eeae24b7938eb8d5f5f/resources/gfx/ui/';
export const poolAtlasUrl=upstream+'minimap_icons.png';
export const cardHudIcon=Object.freeze({url:poolAtlasUrl,width:128,height:176,frameSize:16,frame:[48,64]});
export const pocketCardAtlas=Object.freeze({url:upstream+'ui_cardfronts.png',width:256,height:144,frameWidth:16,frameHeight:24,frameDefinitions:upstream+'ui_cardfronts.anm2'});
export const counterHudAtlas=Object.freeze({url:upstream+'hudpickups.png',width:128,height:128,frameSize:16});
export const counterHudFrames=Object.freeze({coins:[0,0],keys:[16,0],bombs:[0,16],goldenKey:[16,16]});
export const heartHudAtlas=Object.freeze({url:upstream+'ui_hearts.png',width:112,height:64,frameSize:16});
export const heartHudFrames=Object.freeze({
 health:[0,0],redHeart:[0,0],soulHeart:[0,16],blackHeart:[32,16],eternalHeart:[48,0],
 emptyHeartContainer:[32,0],eternalHeartOverlay:[64,0],
});
export const hudAtlasUrls=Object.freeze({classic:upstream+'hudstats.png',color:upstream+'hudstats2.png'});
export const hudFrames=Object.freeze({
 classic:{damage:[0,16],speed:[0,0],tears:[32,0],range:[16,0],shotSpeed:[48,0],luck:[16,16]},
 color:{damage:[0,0],speed:[16,0],tears:[32,0],range:[0,16],shotSpeed:[16,16],luck:[32,16]},
});
const atlas={
 'Shop':[0,0],'Secret Room':[16,0],'Library':[48,0],'Treasure Room':[64,0],
 'Angel Room':[80,0],'Devil Room':[96,0],'Boss Room':[16,16],'Curse Room':[64,16],
 'Greed Treasure Room':[48,32],'Planetarium':[64,32],'Ultra Secret Room':[0,128],
 'Greed Shop':[0,0],'Greed Secret Room':[16,0],'Greed Angel Room':[80,0],
 'Greed Devil Room':[96,0],'Greed Boss Room':[16,16],'Greed Curse Room':[64,16],
 'Beggar':[96,96],'Demon Beggar':[112,96],'Key Master':[96,112],'Battery Bum':[80,112],
 'Bomb Bum':[112,112],'Rotten Beggar':[0,144],'Crane Game':[112,128],
 'Golden Chest':[16,160],'Red Chest':[32,160],'Wooden Chest':[48,160],'Old Chest':[64,160],"Mom's Chest":[80,160],
};
const installed='https://cdn.jsdelivr.net/gh/Rockywell/Images@6600715c6ff508bf372c65315ac4197859e943ee/Isaac/';
const representative={'Shell Game':'Objects/Beggars/Shell Game.png','Baby Shop':'Trinkets/Adoption Papers.png'};
export const poolIconsFor=labels=>Object.fromEntries(labels.flatMap(label=>{
 if(Object.hasOwn(atlas,label))return [[label,{url:poolAtlasUrl,x:atlas[label][0],y:atlas[label][1],provenance:'original-game-minimap'}]];
 if(!Object.hasOwn(representative,label))return [];
 return [[label,{url:installed+representative[label].split('/').map(segment=>encodeURIComponent(segment).replaceAll("'","%27")).join('/'),
  provenance:label==='Baby Shop'?'original-unlock-trigger-sprite':'original-game-entity-sprite'}]];
}));


// The rendered artwork, not the pool's name, identifies equivalent icons.
// Unmapped/text-only pools keep their individual labels.
export function groupPoolIcons(labels,pictureFor){
 const grouped=[],byPicture=new Map();
 for(const label of new Set(labels)){
  const picture=pictureFor(label);
  let entry=picture&&byPicture.get(picture.key);
  if(!entry){
   entry={labels:[],picture};
   grouped.push(entry);
   if(picture)byPicture.set(picture.key,entry);
  }
  entry.labels.push(label);
 }
 return grouped.map(({labels,picture})=>{
  const names=new Set(labels),formatted=[],used=new Set();
  for(const name of labels){
   const regular=name.startsWith('Greed ')?name.slice(6):name;
   if(used.has(name))continue;
   if(names.has(regular)&&names.has('Greed '+regular)){
    formatted.push(regular+' + Greed');used.add(regular);used.add('Greed '+regular);
   }else formatted.push(name);
  }
  const greed=labels.filter(name=>name.startsWith('Greed ')).length;
  const mode=greed===0?'normal':greed===labels.length?'greed':'both';
  return {label:formatted.join(' · '),mode,picture};
 });
}
