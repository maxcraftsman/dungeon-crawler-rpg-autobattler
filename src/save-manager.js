import {creatureTemplate} from './creatures.js';
import {partyCapacity,normalizeCapacity} from './upgrade-manager.js';
export const SAVE_KEY = 'digital-ruins.save.v1';
export function freshSave() {
  return {version:1,scrap:0,artifacts:[],upgrades:{fuel:0,vision:0},completed:0,lastResult:null,creatures:['aquand'],selectedCreature:'aquand'};
}
export function validSave(s) {
  return s?.version===1 && Number.isSafeInteger(s.scrap) && s.scrap>=0 &&
    Array.isArray(s.artifacts) && s.artifacts.every(a=>typeof a?.id==='string' && typeof a.name==='string' && typeof a.description==='string' && typeof a.rarity==='string') &&
    new Set(s.artifacts.map(a=>a.id)).size===s.artifacts.length &&
    ['fuel','vision'].every(k=>Number.isInteger(s.upgrades?.[k])&&s.upgrades[k]>=0&&s.upgrades[k]<=4) &&
    (s.upgrades.capacityVersion===undefined||s.upgrades.capacityVersion===2) &&
    (s.upgrades.capacityVersion===2?(Number.isInteger(s.upgrades.capacity)&&s.upgrades.capacity>=0&&s.upgrades.capacity<=5):(s.upgrades.capacity===undefined||(Number.isInteger(s.upgrades.capacity)&&s.upgrades.capacity>=0&&s.upgrades.capacity<=3))) &&
    Number.isSafeInteger(s.completed)&&s.completed>=0 &&
    ((s.creatures===undefined&&s.selectedCreature===undefined)||
      (Array.isArray(s.creatures)&&s.creatures.length>0&&(s.campaign||s.creatures.includes('aquand'))&&new Set(s.creatures).size===s.creatures.length&&
       s.creatures.every(id=>typeof id==='string'&&creatureTemplate(id))&&s.creatures.includes(s.selectedCreature))) &&
    (s.selectedParty===undefined||(Array.isArray(s.selectedParty)&&s.selectedParty.length>=1&&s.selectedParty.length<=partyCapacity(s)&&new Set(s.selectedParty).size===s.selectedParty.length&&s.selectedParty.every(id=>s.creatures?.includes(id))&&s.selectedParty[0]===s.selectedCreature)) &&
    (s.lastResult===null || (typeof s.lastResult==='object' && s.lastResult.id===s.completed));
}
export class SaveManager {
  constructor(storage,key=SAVE_KEY,extraValid=()=>true) { this.storage=storage; this.key=key; this.extraValid=extraValid; this.warning=''; this.blocked=false; }
  load() {
    try {
      const raw=this.storage.getItem(this.key);
      if(raw===null)return freshSave();
      const saved=JSON.parse(raw);
      if(!validSave(saved)||!this.extraValid(saved))throw Error('Invalid save format');
      return {...normalizeCapacity(saved),creatures:saved.creatures??['aquand'],selectedCreature:saved.selectedCreature??'aquand',selectedParty:saved.selectedParty??[saved.selectedCreature??'aquand']};
    } catch(e) {
      this.warning='Сохранение недоступно или повреждено: '+e.message;
      this.blocked=true;
      return freshSave();
    }
  }
  write(save) {
    if(this.blocked)throw Error('Сохранение заблокировано: '+this.warning);
    if(!validSave(save)||!this.extraValid(save))throw Error('Invalid save');
    this.storage.setItem(this.key,JSON.stringify(save));
  }
}
