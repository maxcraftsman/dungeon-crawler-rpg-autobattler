import {GAME} from './game-config.js';
import {selectedParty,selectCreature,creatureTemplate,instantiate,ownedCreatures} from './creatures.js';
import {Battle,encounterSeed,forecastBattle} from './battle.js';
import {stats} from './upgrade-manager.js';
import {createFloor} from './event-placer.js';
import {newSeed,rng} from './random.js';
import {destination,discoverDoors,openFacingDoor} from './movement.js';
import {reveal} from './vision.js';
import {collect} from './resource-manager.js';
import {consumeStep,checkFuel,DEPLETED} from './fuel-system.js';
export class ExpeditionManager {
  constructor(save,persist,rules=GAME){this.save=save;this.persist=persist;this.rules=rules;this.exp=null;}
  start(seed=newSeed(),config={}){
    if(this.exp?.status==='ACTIVE')throw Error('Expedition already active');
    if(!seed)seed=newSeed();
    const st=stats(this.save),map=createFloor(seed,config,this.save.artifacts,this.rules);
    const exp={id:this.save.completed+1,status:'ACTIVE',seed:map.seed,config,map,floor:1,position:map.start,dir:0,fuelCapacity:st.fuelCapacity,fuel:st.fuelCapacity,visionRadius:st.visionRadius,scrap:0,fuelFound:0,artifacts:[],steps:0,previousExplored:0,fog:new Uint8Array(map.tiles.length),party:selectedParty(this.save),battle:null,encounter:null,wins:0,recruited:0,endReason:null};
    this.exp=exp;this.refresh();this.checkEncounter();return exp;
  }
  refresh(){const e=this.exp;discoverDoors(e.map,e.position);reveal(e.map,e.fog,e.position,e.visionRadius);}
  checkEncounter(){
    const e=this.exp;
    if(!this.rules.combatEnabled||!e||e.status!=='ACTIVE'||e.battle||e.endReason||e.fuel<=0)return false;
    const adjacent=new Set([0,1,2,3].map(d=>destination(e.map,e.position,d)).filter(p=>p!==null));
    const monster=e.map.objects.find(o=>o.type==='MONSTER'&&!o.collected&&adjacent.has(o.pos));
    if(!monster)return false;
    e.encounter=monster;
    e.battle=new Battle(e.party,monster.creatures??[monster.creature??selectCreature(e.map.attemptSeed,monster.pos)], encounterSeed(e.map.seed,monster.pos));
    return true;
  }
  forecast(monster){
    const e=this.exp;
    if(!e||e.status!=='ACTIVE'||e.battle||e.endReason||!monster||monster.type!=='MONSTER'||monster.collected||e.fog[monster.pos]!==2||!e.map.objects.includes(monster))return null;
    const enemies=monster.creatures??[monster.creature??selectCreature(e.map.attemptSeed,monster.pos)];
    return {enemies,players:e.party,enemy:enemies[0],player:e.party[0],prediction:forecastBattle(e.party,enemies,encounterSeed(e.map.seed,monster.pos))};
  }
  battleStep(){return this.exp?.battle?.step()??null;}
  finishBattle(){
    const e=this.exp,b=e?.battle;
    if(!b||b.status==='ACTIVE')return null;
    const result=b.finish();
    const capturedIds=[],joined=[];
    const party=result.players;
    if(result.status==='VICTORY'){
      const owned=new Set(ownedCreatures(this.save));
      for(const enemy of result.enemies){
        const id=enemy.template_id,template=creatureTemplate(id);
        if(!template||owned.has(id))continue;
        owned.add(id);capturedIds.push(id);
        if(party.length<6&&!party.some(u=>u.template_id===id)){
          party.push(instantiate(template));joined.push(id);
        }
      }
      // A single atomic collection write before any expedition mutations.
      if(capturedIds.length){
        const next={...this.save,creatures:[...owned],selectedCreature:this.save.selectedCreature??'aquand'};
        this.persist(next);this.save=next;e.recruited+=capturedIds.length;
      }
      e.encounter.collected=true;e.wins++;
    }else e.endReason='Поражение в бою';
    e.party=party;
    e.battle=null;e.encounter=null;
    if(e.endReason)this.complete();
    else this.checkEncounter();
    return {...result,captured:capturedIds.length>0,capturedIds,joined};
  }
  move(dir){
    const e=this.exp;
    if(!e||e.status!=='ACTIVE'||e.fuel<=0||e.battle||e.endReason||!Number.isInteger(dir)||dir<0||dir>3)return false;
    if(this.checkEncounter())return false;
    e.dir=dir;
    const next=destination(e.map,e.position,dir);
    if(next===null)return false;
    // Prepare the next floor before committing the step, so generation failure cannot strand the van on E.
    let nextMap=null;
    if(next===e.map.exit&&e.fuel>1){
      const nextFloor=e.floor+1,source=rng((e.seed^Math.imul(nextFloor,0x9e3779b9))>>>0);
      const seed=Math.floor(source()*4294967295)+1;
      nextMap=createFloor(seed,e.config,[...this.save.artifacts,...e.artifacts],this.rules,nextFloor);
    }
    e.position=next;consumeStep(e);e.steps++;collect(e);this.refresh();
    // Resolve pickups before depletion, so fuel found on the last step can rescue the expedition.
    checkFuel(e,event=>{if(event===DEPLETED)this.complete();});
    if(e.status==='ACTIVE'&&nextMap){
      e.previousExplored+=e.fog.reduce((n,v)=>n+(v>0),0);
      e.map=nextMap;e.floor++;e.position=nextMap.start;e.fog=new Uint8Array(nextMap.tiles.length);this.refresh();
    }
    this.checkEncounter();
    return true;
  }
  interact(){const e=this.exp;if(!e||e.status!=='ACTIVE'||e.fuel<=0||e.battle||e.endReason)return false;if(!openFacingDoor(e.map,e.position,e.dir))return false;this.refresh();this.checkEncounter();return true;}
  complete(){
    const e=this.exp;
    if(!e||e.status!=='ACTIVE'||e.battle||(e.fuel>0&&!e.endReason))return null;
    if(this.save.completed>=e.id){e.status='COMPLETED';return this.save.lastResult;}
    const result={id:e.id,reason:e.endReason??'Топливо закончилось',scrap:e.scrap,fuelFound:e.fuelFound,artifacts:e.artifacts.length,explored:e.previousExplored+e.fog.reduce((n,v)=>n+(v>0),0),steps:e.steps,seed:e.seed,floor:e.floor,wins:e.wins,recruited:e.recruited,balance:this.save.scrap+e.scrap};
    const artifacts=[...new Map([...this.save.artifacts,...e.artifacts].map(a=>[a.id,a])).values()];
    const next={...this.save,scrap:result.balance,artifacts,completed:e.id,lastResult:result};
    // Atomic single storage write; if it fails, keep pending loot and allow retry.
    this.persist(next);this.save=next;e.status='COMPLETED';e.scrap=0;e.artifacts=[];return result;
  }
}
