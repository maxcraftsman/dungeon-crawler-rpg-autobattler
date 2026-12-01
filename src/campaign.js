import {ExpeditionManager} from './expedition-manager.js';
import {GAME} from './game-config.js';
import {freshSave} from './save-manager.js';
import {ACTIVE_CREATURES,RARITY_WEIGHTS,creatureTemplate,instantiate,ownedCreatures,selectedPartyIds} from './creatures.js';
import {rng,int,shuffle,newSeed,weighted} from './random.js';
import {destination} from './movement.js';
import {reachable,scrapMultiplier} from './event-placer.js';
import {partyCapacity,normalizeCapacity} from './upgrade-manager.js';

export const SECTORS=Object.freeze([
  {name:'Затопленный архив',boss:'Страж архива',elements:['Water','Earth'],count:1,guards:1},
  {name:'Лес сигнала',boss:'Терновый регент',elements:['Nature','Light'],count:2,guards:2},
  {name:'Кузница эха',boss:'Железный колосс',elements:['Earth','Fire'],count:3,guards:3},
  {name:'Пустошь зеркал',boss:'Владыка отражений',elements:['Light','Darkness'],count:4,guards:4},
  {name:'Нуль-реактор',boss:'Нуль-архонт',elements:['Darkness','Fire'],count:5,guards:5}
]);
export const CAMPAIGN_RULES=Object.freeze({...GAME,movementMs:85,battleActionMs:160,objectDensity:.10,fuelAmount:[20,40],scrapAmount:[15,20]});
export const CAMPAIGN_SCRAP_MAX=20;
export function sectorScrapMultiplier(stage){return scrapMultiplier(stage+1,CAMPAIGN_RULES);}
export function sectorScrapReward(stage){return Math.round(CAMPAIGN_SCRAP_MAX*sectorScrapMultiplier(stage));}
export const CAMPAIGN_MAP=Object.freeze({width:32,height:32,minRooms:4,maxRooms:7,minRoomSize:3,maxRoomSize:8});
export const SUPPLIES=Object.freeze({gifts:{name:'Приманки',cost:65,base:2,max:3},medkits:{name:'Ремкомплекты',cost:80,base:1,max:3},shields:{name:'Защита от ловушек',cost:60,base:1,max:2}});
export function newCampaign(seed=newSeed(),best=null){
  if(!Number.isInteger(seed)||seed<1||seed>4294967295)throw Error('Seed должен быть от 1 до 4294967295');
  const starter=ACTIVE_CREATURES.find(t=>t.tier==='S');
  if(!starter)throw Error('Missing S-tier campaign starter');
  const ids=[starter.template_id];
  const fresh=freshSave();
  return {...fresh,upgrades:{...fresh.upgrades,capacity:0,capacityVersion:2},scrap:40,creatures:ids,selectedCreature:ids[0],selectedParty:[...ids],campaign:{rootSeed:seed,stage:0,xpVersion:2,xp:{},fusion:{},supplies:{gifts:0,medkits:0,shields:0},elapsed:0,steps:0,wins:0,best}};
}
export function validCampaign(c,ids){
  const n=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
  if(!c||!n(c.rootSeed,1,4294967295)||!n(c.stage,0,SECTORS.length)||!n(c.elapsed,0,Number.MAX_SAFE_INTEGER)||!n(c.steps,0,Number.MAX_SAFE_INTEGER)||!n(c.wins,0,Number.MAX_SAFE_INTEGER))return false;
  if(c.xpVersion!==undefined&&c.xpVersion!==2)return false;
  if(!c.xp||!c.fusion||!c.supplies||!Object.entries(c.xp).every(([id,x])=>ids.includes(id)&&n(x,0,c.xpVersion===2?MAX_CAMPAIGN_XP:15)))return false;
  if(!Object.entries(c.fusion).every(([id,x])=>ids.includes(id)&&n(x?.count,1,2)&&creatureTemplate(x.donor)))return false;
  return Object.entries(SUPPLIES).every(([k,s])=>n(c.supplies[k],0,s.max))&&(c.best===null||n(c.best,0,Number.MAX_SAFE_INTEGER));
}
// Total (cumulative) EXP thresholds, indexed by level-1.
export const EXP_THRESHOLDS=Object.freeze([0,6,16,33,57,91,138,198,274,369,483,600,760,981,1281,1681,2202,2862,3682,4683,5883,7140,8520,10080,11880,13980,16440,19320,22680,26580,31080]);
export const MAX_CAMPAIGN_LEVEL=EXP_THRESHOLDS.length;
export const MAX_CAMPAIGN_XP=EXP_THRESHOLDS.at(-1);
export function xpForLevel(level){
  if(!Number.isInteger(level)||level<1||level>MAX_CAMPAIGN_LEVEL)throw Error('Invalid level');
  return EXP_THRESHOLDS[level-1];
}
export function levelFor(xp=0){
  let level=1;while(level<MAX_CAMPAIGN_LEVEL&&xp>=EXP_THRESHOLDS[level])level++;return level;
}
export function xpToNext(xp=0){const level=levelFor(xp);return level===MAX_CAMPAIGN_LEVEL?0:EXP_THRESHOLDS[level]-xp;}
export function victoryXP(enemies){return enemies.reduce((sum,u)=>sum+(u.hp===0?3*u.level:0),0);}
export function migrateCampaignXP(save){
  if(save.campaign.xpVersion===2)return save;
  const c=save.campaign,xp=Object.fromEntries(Object.entries(c.xp).map(([id,old])=>{
    const level=Math.min(6,1+Math.floor(old/3)),base=xpForLevel(level);
    return [id,level===6?base:base+Math.floor((xpForLevel(level+1)-base)*(old%3)/3)];
  }));
  return {...save,campaign:{...c,xpVersion:2,xp}};
}
const clampLevel=n=>Math.max(1,Math.min(MAX_CAMPAIGN_LEVEL,n));
// Snapshot difficulty from the selected party, before generating the location.
// Common encounters are slightly weaker so that attrition and recruitment remain viable.
export function enemyLevelProfile(party,stage){
  if(!party.length||party.some(u=>!Number.isInteger(u.level)||u.level<1||u.level>MAX_CAMPAIGN_LEVEL)||!Number.isInteger(stage)||stage<0||stage>=SECTORS.length)throw Error('Invalid difficulty inputs');
  const partyLevel=Math.round(party.reduce((sum,u)=>sum+u.level,0)/party.length);
  return Object.freeze({partyLevel,normalMin:clampLevel(partyLevel-2),normalMax:clampLevel(partyLevel-1),guardLevel:clampLevel(partyLevel-1),bossLevel:clampLevel(partyLevel+(stage===SECTORS.length-1?1:0))});
}
export function campaignUnit(template,level=1,fusion=null){
  const unit=instantiate(template),growth=level-1,bonus=fusion?.count??0;
  const max_hp=unit.max_hp+growth*4+bonus*5,max_mp=unit.max_mp+growth*3+bonus*2;
  const donor=fusion&&creatureTemplate(fusion.donor);
  return {...unit,level,max_hp,hp:max_hp,max_mp,mp:max_mp,physical_power:unit.physical_power+growth+bonus*2,magic_mp_cost:Math.min(max_mp,6+growth),initiative:unit.initiative+Math.floor(growth/2)+bonus,
    stage:level>=5?'ASCENDED':level>=3?'EVOLVED':'BABY',
    ...(donor?{inheritedSpell:{element:donor.element,ability:donor.magic_ability,base:donor.magic_base_damage}}:{})};
}
export function campaignParty(save){return selectedPartyIds(save).map(id=>campaignUnit(creatureTemplate(id),levelFor(save.campaign.xp[id]),save.campaign.fusion[id]));}
export function supplyOffer(save,key){const spec=SUPPLIES[key];if(!spec)return null;const rank=save.campaign.supplies[key];return {count:spec.base+rank,cost:rank<spec.max?spec.cost*(rank+1):null};}
export function buySupply(save,key,persist){
  const offer=supplyOffer(save,key);if(!offer||offer.cost===null||save.scrap<offer.cost)return null;
  const next={...save,scrap:save.scrap-offer.cost,campaign:{...save.campaign,supplies:{...save.campaign.supplies,[key]:save.campaign.supplies[key]+1}}};persist(next);return next;
}
export function fuse(save,core,donor,persist){
  const c=save.campaign,owned=ownedCreatures(save),count=c.fusion[core]?.count??0,cost=75*(count+1);
  if(core===donor||donor==='aquand'||!owned.includes(core)||!owned.includes(donor)||count>=2||levelFor(c.xp[core])<2||save.scrap<cost)return null;
  const creatures=owned.filter(id=>id!==donor),selectedParty=selectedPartyIds(save).filter(id=>id!==donor);
  if(!selectedParty.length)selectedParty.push(core);
  const xp={...c.xp},fusion={...c.fusion,[core]:{count:count+1,donor}};delete xp[donor];delete fusion[donor];
  const next={...save,scrap:save.scrap-cost,creatures,selectedParty,selectedCreature:selectedParty[0],campaign:{...c,xp,fusion}};persist(next);return next;
}
function sectorSeed(root,stage,attempt){return ((root^Math.imul(stage+1,0x9e3779b9)^Math.imul(attempt+1,0x85ebca6b))>>>0)||1;}
function enemiesFor(r,stage,count,profile,levelRng,boss=false){
  const spec=SECTORS[stage],allowed=ACTIVE_CREATURES.filter(t=>stage===0?['D','C'].includes(t.tier):stage===1?t.tier!=='S':true);
  const weights=Object.fromEntries(Object.entries(RARITY_WEIGHTS).filter(([tier])=>allowed.some(t=>t.tier===tier)));
  return Array.from({length:count},(_,i)=>{
    const tier=weighted(r,weights),pool=allowed.filter(t=>t.tier===tier);
    const themed=pool.filter(t=>spec.elements.includes(t.element)),choices=themed.length&&(boss&&i===0||r()<.65)?themed:pool;
    const template=choices[int(r,0,choices.length-1)];
    const level=boss?(i===0?profile.bossLevel:profile.guardLevel):int(levelRng,profile.normalMin,profile.normalMax);
    const unit=campaignUnit(template,level);
    if(!boss)return unit;
    const bonus=i===0?5+stage*3:stage+1,max_hp=unit.max_hp+bonus;
    return {...unit,name:i===0?spec.boss:unit.name,max_hp,hp:max_hp,physical_power:unit.physical_power+(i===0?stage:0),boss:true};
  });
}
// In the first sector reserve two approachable D-tier Fire encounters.
 // Both use unmodified creature templates and the normal adaptive level profile.
function trainingEncounters(map,profile,r,levelRng,seen,occupied){
  const pool=shuffle(ACTIVE_CREATURES.filter(t=>t.tier==='D'&&t.element==='Fire'&&t.physical_power+t.physical_base_damage<=2),r);
  const startRoom=map.rooms.find(room=>room.type==='START');
  const cells=[...seen].filter(p=>p!==map.start&&p!==map.exit&&map.tiles[p]===2&&!occupied.has(p))
    .map(p=>({p,h:routeHint(map,map.start,p)})).filter(x=>x.h&&x.h.steps>=2)
    .sort((a,b)=>a.h.steps-b.h.steps||a.p-b.p);
  const inside=p=>startRoom&&p%map.width>=startRoom.x&&p%map.width<startRoom.x+startRoom.w&&Math.floor(p/map.width)>=startRoom.y&&Math.floor(p/map.width)<startRoom.y+startRoom.h;
  const first=cells.find(x=>inside(x.p)&&x.h.steps===2)??cells[0];
  if(!first||!pool.length)return [];
  // Prefer a second encounter at distance 3–6, away from the first approach.
  const second=cells.find(x=>x.p!==first.p&&x.h.steps>=Math.max(3,first.h.steps+1)&&routeHint(map,first.p,x.p)?.steps>=2)
    ??cells.find(x=>x.p!==first.p&&routeHint(map,first.p,x.p)?.steps>=2);
  return [first,second].filter(Boolean).map(({p},i)=>{
    const creature=campaignUnit(pool[i%pool.length],int(levelRng,profile.normalMin,profile.normalMax));
    return {id:map.seed+':'+p,pos:p,type:'MONSTER',collected:false,training:true,trainingOrder:i,creatures:[creature],creature};
  });
}
export function prepareSector(map,stage,profile){
  const spec=SECTORS[stage],r=rng(map.attemptSeed^0xe91721d5),levelRng=rng(map.attemptSeed^0x4ea83e17),seen=reachable(map);
  const objects=map.objects.filter(o=>o.type!=='MONSTER'),occupied=new Set(objects.map(o=>o.pos));
  // The shared generator starts at floor 1; EP sectors supply their own difficulty.
  const multiplier=sectorScrapMultiplier(stage),previous=map.rewardMultiplier;
  for(const o of objects)if(o.type==='SCRAP')o.amount=Math.min(sectorScrapReward(stage),Math.round(o.amount/previous*multiplier));
  map.rewardMultiplier=multiplier;
  const training=stage===0?trainingEncounters(map,profile,rng(map.attemptSeed^0x3e1172a1),levelRng,seen,occupied):[];
  // Keep the immediate approach clear of unrelated fights and traps.
  for(const o of training){objects.push(o);occupied.add(o.pos);}
  const safeRadius=training.length?Math.max(4,...training.map(o=>routeHint(map,map.start,o.pos).steps+1)):1;
  const candidates=shuffle([...seen].filter(p=>map.tiles[p]===2&&p!==map.start&&p!==map.exit&&!occupied.has(p)&&[0,1,2,3].every(d=>destination(map,map.start,d)!==p)&&(!training.length||routeHint(map,map.start,p).steps>safeRadius)),r);
  const monsterCount=Math.min(candidates.length,5+stage-training.length);
  for(let i=0;i<monsterCount;i++){
    const p=candidates.pop(),count=stage===0?1:int(r,Math.max(1,spec.count-1),spec.count),creatures=enemiesFor(r,stage,count,profile,levelRng);
    objects.push({id:map.seed+':'+p,pos:p,type:'MONSTER',collected:false,creatures,creature:creatures[0]});
  }
  const trapCount=Math.min(candidates.length,2+stage);
  for(let i=0;i<trapCount;i++){
    const p=candidates.pop();objects.push({id:map.seed+':'+p,pos:p,type:'TRAP',collected:false,amount:12+stage*3});
  }
  const boss=enemiesFor(r,stage,spec.guards,profile,levelRng,true);map.campaignStage=stage;map.enemyLevels=profile;
  objects.push({id:map.seed+':boss',pos:map.exit,type:'MONSTER',collected:false,boss:true,creatures:boss,creature:boss[0]});
  map.objects=objects;return map;
}
export function routeHint(map,start,target=map.exit){
  if(start===target)return {direction:null,steps:0};
  const seen=new Set([start]),queue=[{pos:start,direction:null,steps:0}];
  for(let i=0;i<queue.length;i++)for(let d=0;d<4;d++){
    const q=queue[i],pos=destination(map,q.pos,d);if(pos===null||seen.has(pos))continue;
    const entry={pos,direction:q.direction??d,steps:q.steps+1};if(pos===target)return entry;seen.add(pos);queue.push(entry);
  }return null;
}
export class CampaignManager extends ExpeditionManager{
  constructor(save,persist){super(migrateCampaignXP(normalizeCapacity(save)),persist,CAMPAIGN_RULES);}
  start(_ignored,config=CAMPAIGN_MAP){
    const c=this.save.campaign;if(c.stage>=SECTORS.length)throw Error('Кампания завершена. Начните новый забег.');
    const party=campaignParty(this.save),capacity=partyCapacity(this.save);if(party.length>capacity)throw Error('Отряд превышает вместимость машины.');
    const profile=enemyLevelProfile(party,c.stage);
    const e=super.start(sectorSeed(c.rootSeed,c.stage,this.save.completed),config);
    e.campaignStage=c.stage;e.party=party;e.unitCapacity=capacity;e.pendingRecruits=[];e.enemyLevels=profile;e.startedAt=Date.now();e.gifted=false;e.bossCleared=false;
    for(const k of Object.keys(SUPPLIES))e[k]=supplyOffer(this.save,k).count;
    prepareSector(e.map,c.stage,profile);this.checkEncounter();return e;
  }
  trainingTarget(){
    const e=this.exp;if(!e||e.campaignStage!==0||ownedCreatures(this.save).length>=3)return null;
    return e.map.objects.find(o=>o.training&&!o.collected&&!ownedCreatures(this.save).includes(o.creature.template_id))??null;
  }
  checkEncounter(){const e=this.exp;if(e?.campaignStage===undefined||e.pendingRecruits.length)return false;const found=super.checkEncounter();if(found)e.gifted=false;return found;}
  move(dir){return this.exp?.pendingRecruits.length?false:super.move(dir);}
  interact(){return this.exp?.pendingRecruits.length?false:super.interact();}
  // Process only the next newly captured creature; the others remain queued.
  resolveRecruit(id,replaceId=null){
    const e=this.exp;if(!e||e.status!=='ACTIVE'||e.battle||e.pendingRecruits[0]!==id)return false;
    if(replaceId!==null){
      const index=e.party.findIndex(u=>u.template_id===replaceId);
      if(index<0||e.party.some(u=>u.template_id===id)||!ownedCreatures(this.save).includes(id))return false;
      const party=[...e.party],c=this.save.campaign;
      party[index]=campaignUnit(creatureTemplate(id),levelFor(c.xp[id]),c.fusion[id]);
      const selectedParty=party.map(u=>u.template_id),next={...this.save,selectedParty,selectedCreature:selectedParty[0]};
      this.persist(next);this.save=next;e.party=party;
    }
    e.pendingRecruits.shift();
    if(!e.pendingRecruits.length)this.checkEncounter();
    return true;
  }
  gift(){
    const e=this.exp;if(!e?.battle||e.battle.status!=='ACTIVE'||e.gifted||e.gifts<=0||e.encounter.boss)return false;
    e.gifts--;e.gifted=true;return true;
  }
  repair(){
    const e=this.exp;if(!e||e.status!=='ACTIVE'||e.battle||e.endReason||e.pendingRecruits.length||e.medkits<=0||!e.party.some(u=>u.hp<u.max_hp))return false;
    e.medkits--;for(const u of e.party)u.hp=u.hp===0?Math.ceil(u.max_hp*.35):Math.min(u.max_hp,u.hp+Math.ceil(u.max_hp*.5));return true;
  }
  retreat(){const e=this.exp;if(!e||e.status!=='ACTIVE'||e.battle||e.pendingRecruits.length)return null;e.endReason??='Возвращение в лагерь';return this.complete();}
  finishBattle(){
    const e=this.exp,b=e?.battle;if(!b||b.status==='ACTIVE')return null;
    const result=b.finish(),party=result.players,capturedIds=[],joined=[],overflow=[],earnedXP=result.status==='VICTORY'?victoryXP(result.enemies):0,levelUps=[];
    if(result.status==='VICTORY'){
      const c=this.save.campaign,owned=new Set(ownedCreatures(this.save)),xp={...c.xp},boss=e.encounter.boss;
      for(const u of party)if(u.hp>0){
        const previousLevel=u.level;
        xp[u.template_id]=Math.min(MAX_CAMPAIGN_XP,(xp[u.template_id]??0)+earnedXP);
        const grown=campaignUnit(creatureTemplate(u.template_id),levelFor(xp[u.template_id]),c.fusion[u.template_id]);
        const missing=u.max_hp-u.hp;Object.assign(u,grown);u.hp=Math.max(1,u.max_hp-missing);
        if(u.level>previousLevel)levelUps.push({id:u.template_id,name:u.name,from:previousLevel,to:u.level});
      }
      if(!boss)for(const enemy of result.enemies){
        const id=enemy.template_id;if(owned.has(id)||(!e.gifted&&['A','S'].includes(enemy.tier)))continue;
        owned.add(id);capturedIds.push(id);
        // Keep the captured creature's generated level even when sent directly to the collection.
        const level=clampLevel(enemy.level);xp[id]=xpForLevel(level);
        if(party.length<e.unitCapacity){party.push(campaignUnit(creatureTemplate(id),level));joined.push(id);}else overflow.push(id);
      }
      const selectedParty=party.map(u=>u.template_id);
      const next={...this.save,creatures:[...owned],selectedParty,selectedCreature:selectedParty[0],campaign:{...c,xp}};
      this.persist(next);this.save=next;
      e.encounter.collected=true;e.wins++;e.recruited+=capturedIds.length;e.scrap+=sectorScrapReward(e.campaignStage);
      if(boss){e.bossCleared=true;e.endReason=e.campaignStage===SECTORS.length-1?'Победа! Нуль-реактор отключён.':'Сектор очищен: '+SECTORS[e.campaignStage].name;}
    }else e.endReason='Поражение в бою — эвакуация';
    e.party=party;e.pendingRecruits=overflow;e.battle=null;e.encounter=null;
    if(e.endReason)this.complete();else this.checkEncounter();
    return {...result,players:party,captured:capturedIds.length>0,capturedIds,joined,overflow,earnedXP,levelUps};
  }
  complete(){
    const e=this.exp;if(!e||e.status!=='ACTIVE'||e.battle||e.pendingRecruits.length||(e.fuel>0&&!e.endReason))return null;
    if(this.save.completed>=e.id){e.status='COMPLETED';return this.save.lastResult;}
    const c=this.save.campaign,stage=c.stage+(e.bossCleared?1:0),elapsed=c.elapsed+Math.max(0,Date.now()-e.startedAt);
    const campaign={...c,stage,elapsed,steps:c.steps+e.steps,wins:c.wins+e.wins,best:stage===SECTORS.length?Math.min(c.best??Infinity,elapsed):c.best};
    const result={id:e.id,reason:e.endReason??'Топливо закончилось — эвакуация',scrap:e.scrap,fuelFound:e.fuelFound,artifacts:e.artifacts.length,explored:e.previousExplored+e.fog.reduce((n,v)=>n+(v>0),0),steps:e.steps,seed:e.seed,floor:e.floor,wins:e.wins,recruited:e.recruited,balance:this.save.scrap+e.scrap,stage,won:stage===SECTORS.length};
    const artifacts=[...new Map([...this.save.artifacts,...e.artifacts].map(a=>[a.id,a])).values()];
    const next={...this.save,scrap:result.balance,artifacts,completed:e.id,lastResult:result,campaign};
    this.persist(next);this.save=next;e.status='COMPLETED';e.scrap=0;e.artifacts=[];return result;
  }
}
