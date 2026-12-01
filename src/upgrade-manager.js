import {GAME} from './game-config.js';
export function stats(save) {
  return {fuelCapacity:GAME.upgrades.fuel.values[save.upgrades.fuel],visionRadius:GAME.upgrades.vision.values[save.upgrades.vision],unitCapacity:null};
}
export function offer(save,key) {
  const branch=GAME.upgrades[key];
  if(!branch)return null;
  const level=save.upgrades[key];
  return {level,value:branch.values[level],next:branch.values[level+1]??null,cost:branch.costs[level]??null};
}
export function purchase(save,key,persist) {
  const item=offer(save,key);
  if(!item||item.cost===null||save.scrap<item.cost)return null;
  const next={...save,scrap:save.scrap-item.cost,upgrades:{...save.upgrades,[key]:item.level+1}};
  persist(next);
  return next;
}
