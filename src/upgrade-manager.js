import {GAME} from './game-config.js';
export const CAPACITY_UPGRADE=Object.freeze({label:'Отсек существ',values:Object.freeze([1,2,3,4,5,6]),costs:Object.freeze([50,70,80,150,230])});
// Legacy EP saves retain enough slots for their already selected formation.
export function capacityRank(save){return save.upgrades.capacityVersion===2?save.upgrades.capacity:(save.upgrades.capacity??Math.max(0,(save.selectedParty?.length??1)-3))+2;}
export function normalizeCapacity(save){return save.campaign?{...save,upgrades:{...save.upgrades,capacity:capacityRank(save),capacityVersion:2}}:save;}
export function partyCapacity(save){return save.campaign?CAPACITY_UPGRADE.values[capacityRank(save)]:6;}
export function stats(save) {
  return {fuelCapacity:GAME.upgrades.fuel.values[save.upgrades.fuel],visionRadius:GAME.upgrades.vision.values[save.upgrades.vision],unitCapacity:save.campaign?partyCapacity(save):null};
}
export function offer(save,key) {
  const branch=key==='capacity'&&save.campaign?CAPACITY_UPGRADE:GAME.upgrades[key];
  if(!branch)return null;
  const level=key==='capacity'?capacityRank(save):save.upgrades[key];
  return {level,value:branch.values[level],next:branch.values[level+1]??null,cost:branch.costs[level]??null};
}
export function purchase(save,key,persist) {
  const item=offer(save,key);
  if(!item||item.cost===null||save.scrap<item.cost)return null;
  const next={...save,scrap:save.scrap-item.cost,upgrades:{...save.upgrades,[key]:item.level+1}};
  persist(next);
  return next;
}
