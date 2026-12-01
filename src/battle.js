import {elementMultiplier} from './creatures.js';
import {rng} from './random.js';
export function physicalDamage(unit,itemBonus=0){
  return Math.max(0,Math.ceil(unit.physical_power+unit.physical_base_damage+itemBonus));
}
export function magicDamage(unit,target,itemBonus=0){
  return Math.max(0,Math.ceil((unit.level/2*unit.magic_base_damage+itemBonus)*elementMultiplier(unit.element,target.element)));
}
export function chooseAction(unit,target,policy='auto'){
  const physical={kind:'PHYSICAL',ability:unit.physical_ability,damage:physicalDamage(unit),cost:0};
  let magic={kind:'MAGIC',ability:unit.magic_ability,damage:magicDamage(unit,target),cost:unit.magic_mp_cost};
  if(unit.inheritedSpell){const s=unit.inheritedSpell,damage=Math.ceil(unit.level/2*s.base*elementMultiplier(s.element,target.element));if(damage>magic.damage)magic={...magic,ability:s.ability,damage};}
  if(policy==='guard')return {...physical,damage:Math.max(1,Math.ceil(physical.damage*.65))};
  return policy!=='physical'&&unit.mp>=magic.cost&&(policy==='magic'||magic.damage>physical.damage)?magic:physical;
}
export function recoverSurvivor(unit){
  if(unit.hp>0){
    unit.hp=Math.min(unit.max_hp,unit.hp+Math.ceil(unit.max_hp*.2));
    unit.mp=unit.max_mp;
  }
  return unit;
}
export const MAX_PARTY=6;
const alive=team=>team.filter(u=>u.hp>0);
export class Battle {
  constructor(player,enemy,seed){
    this.players=(Array.isArray(player)?player:[player]).map(u=>({...u}));
    this.enemies=(Array.isArray(enemy)?enemy:[enemy]).map(u=>({...u}));
    this.player=this.players[0];this.enemy=this.enemies[0];this.seed=seed;
    this.random=rng(seed);this.round=0;this.order=[];this.status='ACTIVE';this.log=[];
    if(this.players.length>MAX_PARTY||this.enemies.length>MAX_PARTY||!alive(this.players).length||!alive(this.enemies).length)throw Error('Battle requires 1–6 creatures per side and living combatants');
  }
  step(){
    if(this.status!=='ACTIVE')return null;
    while(true){
      if(!this.order.length){
        this.round++;
        const entries=[...this.players.map((u,index)=>({side:'player',index,u})),...this.enemies.map((u,index)=>({side:'enemy',index,u}))].filter(x=>x.u.hp>0);
        // Keep the original seeded tie rule for 1v1; shuffle equal-initiative groups in larger fights.
        if(entries.length===2&&this.players.length===1&&this.enemies.length===1){
          const delta=this.player.initiative-this.enemy.initiative;
          this.order=delta>0||(delta===0&&this.random()<.5)?entries:entries.reverse();
        }else{
          const groups=new Map();
          for(const entry of entries){const key=entry.u.initiative;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(entry);}
          this.order=[];
          for(const key of [...groups.keys()].sort((a,b)=>b-a)){
            const group=groups.get(key);
            for(let i=group.length-1;i>0;i--){const j=Math.floor(this.random()*(i+1));[group[i],group[j]]=[group[j],group[i]];}
            this.order.push(...group);
          }
        }
      }
      const {side,index,u:attacker}=this.order.shift();
      if(attacker.hp<=0)continue;
      const opponents=side==='player'?this.enemies:this.players;
      // Target the first living opponent in formation; no attacks on defeated units.
      const policy=side==='player'?(this.policy??'auto'):'auto';
      let targetIndex=opponents.findIndex(u=>u.hp>0);
      if(policy==='focus')for(let i=0;i<opponents.length;i++)if(opponents[i].hp>0&&opponents[i].hp<opponents[targetIndex].hp)targetIndex=i;
      const target=opponents[targetIndex],action=chooseAction(attacker,target,policy);attacker.mp-=action.cost;
      const reduction=side==='enemy'&&this.policy==='guard'?.6:1;
      const damage=Math.min(target.hp,Math.ceil(action.damage*reduction));target.hp-=damage;
      const event={round:this.round,side,index,targetIndex,attacker:attacker.name,target:target.name,ability:action.ability,kind:action.kind,damage,mpCost:action.cost,hp:target.hp,mp:attacker.mp};
      this.log.push(event);
      if(!alive(opponents).length){this.status=side==='player'?'VICTORY':'DEFEAT';this.order=[];}
      return event;
    }
  }
  finish(){
    if(this.status==='ACTIVE')return null;
    if(!this.finished){[...this.players,...this.enemies].forEach(recoverSurvivor);this.finished=true;}
    const players=this.players.map(u=>({...u})),enemies=this.enemies.map(u=>({...u}));
    return {status:this.status,players,enemies,player:players[0],enemy:enemies[0]};
  }
}
export function encounterSeed(mapSeed,position){return (mapSeed^Math.imul(position+1,0x85ebca6b))>>>0;}
export function forecastBattle(player,enemy,seed){
  const b=new Battle(player,enemy,seed);
  for(let i=0;i<10000&&b.status==='ACTIVE';i++)b.step();
  if(b.status==='ACTIVE')return null;
  const finalHP=b.players.reduce((n,u)=>n+u.hp,0),enemyHP=b.enemies.reduce((n,u)=>n+u.hp,0),rounds=b.round;
  const finalPlayers=b.players.map(u=>({...u})),finalEnemies=b.enemies.map(u=>({...u}));
  const result=b.finish();
  return {status:result.status,rounds,finalHP,enemyHP,recoveredHP:result.players.reduce((n,u)=>n+u.hp,0),recoveredMP:result.players.reduce((n,u)=>n+u.mp,0),players:result.players,enemies:result.enemies,finalPlayers,finalEnemies};
}
