import active from './data/creatures_level_1.json' with {type:'json'};
import catalog from './data/creature_catalog.json' with {type:'json'};
import {rng,int,weighted} from './random.js';
export const RARITY_WEIGHTS=Object.freeze({...catalog.rarity_weights});
export const ACTIVE_CREATURES=Object.freeze(active.map(c=>Object.freeze({...c})));
export const ELEMENT_ADVANTAGE=Object.freeze({Light:'Darkness',Darkness:'Water',Water:'Fire',Fire:'Nature',Nature:'Earth',Earth:'Light'});
// The catalog leaves Aquand's damage, tier and spell unspecified. These are provisional D-dragon defaults.
export const STARTER=Object.freeze({...catalog.starter,template_id:'aquand',tier:'D',tier_id:1,physical_power:2,physical_base_damage:1,physical_ability:'Удар хвостом',magic_ability:'Водяной импульс',magic_base_damage:6,magic_mp_cost:6});
export function instantiate(template,level=1){
  if(!Number.isSafeInteger(level)||level<1)throw Error('Invalid creature level');
  const growth=(template.tier_id+10)*(level-1),max_hp=template.max_hp+growth,max_mp=template.max_mp+growth;
  return {...template,level,max_hp,hp:max_hp,max_mp,mp:max_mp,physical_power:template.physical_power+growth,magic_mp_cost:Math.ceil(.6*(10+11*(level-1)))};
}
export function starter(){return instantiate(STARTER);}
export function selectCreature(seed,position,level=1){
  const r=rng((seed^Math.imul(position+1,0x9e3779b9))>>>0);
  const tier=weighted(r,RARITY_WEIGHTS),pool=ACTIVE_CREATURES.filter(c=>c.tier===tier);
  if(!pool.length)throw Error('No active creatures for tier '+tier);
  return instantiate(pool[int(r,0,pool.length-1)],level);
}
export function elementMultiplier(attacker,target){
  if(!Object.hasOwn(ELEMENT_ADVANTAGE,attacker)||!Object.hasOwn(ELEMENT_ADVANTAGE,target))throw Error('Unknown element');
  return ELEMENT_ADVANTAGE[attacker]===target?2:ELEMENT_ADVANTAGE[target]===attacker ? .5 : 1;
}

const templates=new Map([STARTER,...ACTIVE_CREATURES].map(u=>[u.template_id,u]));
export function creatureTemplate(id){return templates.get(id)??null;}
export function ownedCreatures(save){return save.creatures??['aquand'];}
export function selectedCreature(save){return instantiate(creatureTemplate(save.selectedCreature??'aquand')??STARTER);}
export function selectOwned(save,id,persist){
  if(!ownedCreatures(save).includes(id)||!creatureTemplate(id))return null;
  if((save.selectedCreature??'aquand')===id)return save;
  const next={...save,creatures:[...ownedCreatures(save)],selectedCreature:id};
  persist(next);return next;
}
export function recruit(save,id,persist){
  if(!creatureTemplate(id)||ownedCreatures(save).includes(id))return null;
  const next={...save,creatures:[...ownedCreatures(save),id],selectedCreature:save.selectedCreature??'aquand'};
  persist(next);return next;
}
