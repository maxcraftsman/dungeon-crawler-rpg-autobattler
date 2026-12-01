import active from './data/creatures_level_1.json' with {type:'json'};
import catalog from './data/creature_catalog.json' with {type:'json'};
import {rng,int,weighted} from './random.js';
import {partyCapacity} from './upgrade-manager.js';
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
export function selectedPartyIds(save){return save.selectedParty??[save.selectedCreature??'aquand'];}
export function selectedParty(save){return selectedPartyIds(save).map(id=>instantiate(creatureTemplate(id)??STARTER));}
export function selectedCreature(save){return selectedParty(save)[0];}
export function selectParty(save,ids,persist){
  if(!Array.isArray(ids)||ids.length<1||ids.length>partyCapacity(save)||new Set(ids).size!==ids.length||ids.some(id=>!ownedCreatures(save).includes(id)||!creatureTemplate(id)))return null;
  const next={...save,creatures:[...ownedCreatures(save)],selectedCreature:ids[0],selectedParty:[...ids]};
  persist(next);return next;
}
export function selectOwned(save,id,persist){return selectParty(save,[id],persist);}
export function recruit(save,id,persist){
  if(!creatureTemplate(id)||ownedCreatures(save).includes(id))return null;
  const next={...save,creatures:[...ownedCreatures(save),id],selectedCreature:save.selectedCreature??'aquand'};
  persist(next);return next;
}

export function encounterCreatures(seed,position,floor){
  const first=selectCreature(seed,position);
  const r=rng((seed^Math.imul(position+1,0x27d4eb2d))>>>0);
  const count=floor===1?1:int(r,1,Math.min(6,floor));
  return [first,...Array.from({length:count-1},(_,i)=>selectCreature((seed^Math.imul(i+1,0x85ebca6b))>>>0,position))];
}
