const red='#ef5350', blue='#50a9ff', orange='#f6b447', purple='#ad83f0', cyan='#48c9e5', green='#60c98b', gold='#f3c557', pale='#d8e6f6';

export const iconDefinitions=Object.freeze({
 damage:{label:'Damage',color:red,aliases:['flatDamage','damageMultiplier','auraDamagePerTick','beamDamageTicks','attack']},
 tears:{label:'Tears / fire rate',color:blue,aliases:['fireRate','fireRateMultiplier','tearRate','tearsMultiplier','tearDelay','maxFireDelay']},
 shotSpeed:{label:'Shot speed',color:orange,aliases:['shotSpd','projectileSpeed','tearSpeed']},
 range:{label:'Range',color:purple,aliases:['shotRange','tearRange']},
 speed:{label:'Movement speed',color:cyan,aliases:['movementSpeed','moveSpeed','playerSpeed','walkSpeed']},
 luck:{label:'Luck',color:green},
 health:{label:'Health',color:red,art:'redHeart',original:'Isaac/Pickups/Hearts/Red Heart.gif',aliases:['hp','maxHp','heal','heartContainers','redHeartContainers']},
 redHeart:{label:'Red heart',color:red,original:'Isaac/Pickups/Hearts/Red Heart.gif',aliases:['redHearts','redHeartHealth']},
 soulHeart:{label:'Soul heart',color:'#91c5ff',original:'Isaac/Pickups/Hearts/Soul Heart.gif',aliases:['soulHearts']},
 eternalHeart:{label:'Eternal Heart',color:'#eae9f5',aliases:['eternalHearts','whiteHeart']},
 blackHeart:{label:'Black heart',color:'#bab1d1',original:'Isaac/Pickups/Hearts/Black Heart.gif',aliases:['blackHearts']},
 bombs:{label:'Bombs',color:pale,original:'Isaac/Pickups/Bombs/Bomb.png',staticOriginal:true,aliases:['bomb']},
 cards:{label:'Cards',color:'#c6acf3',aliases:['card','tarotCard']},
 keys:{label:'Keys',color:pale,original:'Isaac/Pickups/Keys/Key.gif',aliases:['key']},
 coins:{label:'Coins',color:gold,original:'Isaac/Pickups/Coins/Penny.gif',aliases:['coin','penny','pennies','money']},
 quality:{label:'Item quality',color:gold,aliases:['itemQuality','qualityTier','tier']},
 activeCharge:{label:'Active item charge',color:green,aliases:['activeItemCharge','charge','charges','roomCharge','chargeTime']},
 homing:{label:'Homing',color:'#e294f0',aliases:['homingTears','homingShots']},
 piercing:{label:'Piercing',color:orange,aliases:['piercingTears','piercingShots']},
 spectral:{label:'Spectral tears',color:'#c2aaf9',aliases:['spectralTears','spectralShots']},
 flight:{label:'Flight',color:cyan,aliases:['flying']},
 poison:{label:'Poison',color:green,aliases:['poisonTears','poisonShots']},
 burn:{label:'Burn',color:orange,aliases:['fire','burningTears']},
 fear:{label:'Fear',color:purple,aliases:['fearTears','fearShots']},
 slow:{label:'Slow',color:blue,aliases:['slowingTears','slowdown']},
 shield:{label:'Shield',color:cyan,aliases:['holyMantle','protection','invincibility']},
});

const normal=s=>typeof s==='string'?s.toLowerCase().replace(/[^a-z0-9]/g,''):'';
const aliases=new Map(Object.entries(iconDefinitions).flatMap(([id,d])=>[id,d.label,...(d.aliases??[])].map(alias=>[normal(alias),id])));
export const semanticIconId=concept=>aliases.get(normal(concept))??null;
