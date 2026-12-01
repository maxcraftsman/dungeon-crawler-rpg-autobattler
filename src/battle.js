import {elementMultiplier} from './creatures.js';
import {rng} from './random.js';
export function physicalDamage(unit,itemBonus=0){
  return Math.max(0,Math.ceil(unit.physical_power+unit.physical_base_damage+itemBonus));
}
export function magicDamage(unit,target,itemBonus=0){
  return Math.max(0,Math.ceil((unit.level/2*unit.magic_base_damage+itemBonus)*elementMultiplier(unit.element,target.element)));
}
export function chooseAction(unit,target){
  const physical=physicalDamage(unit),magic=magicDamage(unit,target);
  return unit.mp>=unit.magic_mp_cost&&magic>physical
    ? {kind:'MAGIC',ability:unit.magic_ability,damage:magic,cost:unit.magic_mp_cost}
    : {kind:'PHYSICAL',ability:unit.physical_ability,damage:physical,cost:0};
}
export function recoverSurvivor(unit){
  if(unit.hp>0){
    unit.hp=Math.min(unit.max_hp,unit.hp+Math.ceil(unit.max_hp*.2));
    unit.mp=unit.max_mp;
  }
  return unit;
}
export class Battle {
  constructor(player,enemy,seed){
    this.player={...player};this.enemy={...enemy};this.seed=seed;
    this.random=rng(seed);this.round=0;this.order=[];this.status='ACTIVE';this.log=[];
    if(this.player.hp<=0||this.enemy.hp<=0)throw Error('Battle requires living creatures');
  }
  step(){
    if(this.status!=='ACTIVE')return null;
    if(!this.order.length){
      this.round++;
      const delta=this.player.initiative-this.enemy.initiative;
      const playerFirst=delta>0||(delta===0&&this.random()<.5);
      this.order=playerFirst?['player','enemy']:['enemy','player'];
    }
    const side=this.order.shift(),other=side==='player'?'enemy':'player',attacker=this[side],target=this[other];
    const action=chooseAction(attacker,target);attacker.mp-=action.cost;
    const damage=Math.min(target.hp,action.damage);target.hp-=damage;
    const event={round:this.round,side,attacker:attacker.name,target:target.name,ability:action.ability,kind:action.kind,damage,mpCost:action.cost,hp:target.hp,mp:attacker.mp};
    this.log.push(event);
    if(target.hp===0){this.status=side==='player'?'VICTORY':'DEFEAT';this.order=[];}
    return event;
  }
  finish(){
    // Return a terminal battle only once; recovery never revives a defeated creature.
    if(this.status==='ACTIVE')return null;
    if(!this.finished){recoverSurvivor(this.player);recoverSurvivor(this.enemy);this.finished=true;}
    return {status:this.status,player:{...this.player},enemy:{...this.enemy}};
  }
}

export function encounterSeed(mapSeed,position){return (mapSeed^Math.imul(position+1,0x85ebca6b))>>>0;}
export function forecastBattle(player,enemy,seed){
  const b=new Battle(player,enemy,seed);
  for(let i=0;i<10000&&b.status==='ACTIVE';i++)b.step();
  if(b.status==='ACTIVE')return null;
  const finalHP=b.player.hp,enemyHP=b.enemy.hp,rounds=b.round;
  const result=b.finish();
  return {status:result.status,rounds,finalHP,enemyHP,recoveredHP:result.player.hp,recoveredMP:result.player.mp};
}
