import {GAME} from './game-config.js';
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
    const exp={id:this.save.completed+1,status:'ACTIVE',seed:map.seed,config,map,floor:1,position:map.start,dir:0,fuelCapacity:st.fuelCapacity,fuel:st.fuelCapacity,visionRadius:st.visionRadius,scrap:0,fuelFound:0,artifacts:[],steps:0,previousExplored:0,fog:new Uint8Array(map.tiles.length)};
    this.exp=exp;this.refresh();return exp;
  }
  refresh(){const e=this.exp;discoverDoors(e.map,e.position);reveal(e.map,e.fog,e.position,e.visionRadius);}
  move(dir){
    const e=this.exp;
    if(!e||e.status!=='ACTIVE'||e.fuel<=0||!Number.isInteger(dir)||dir<0||dir>3)return false;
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
    return true;
  }
  interact(){const e=this.exp;if(!e||e.status!=='ACTIVE'||e.fuel<=0)return false;if(!openFacingDoor(e.map,e.position,e.dir))return false;this.refresh();return true;}
  complete(){
    const e=this.exp;
    if(!e||e.status!=='ACTIVE'||e.fuel>0)return null;
    if(this.save.completed>=e.id){e.status='COMPLETED';return this.save.lastResult;}
    const result={id:e.id,reason:'Топливо закончилось',scrap:e.scrap,fuelFound:e.fuelFound,artifacts:e.artifacts.length,explored:e.previousExplored+e.fog.reduce((n,v)=>n+(v>0),0),steps:e.steps,seed:e.seed,floor:e.floor,balance:this.save.scrap+e.scrap};
    const artifacts=[...new Map([...this.save.artifacts,...e.artifacts].map(a=>[a.id,a])).values()];
    const next={...this.save,scrap:result.balance,artifacts,completed:e.id,lastResult:result};
    // Atomic single storage write; if it fails, keep pending loot and allow retry.
    this.persist(next);this.save=next;e.status='COMPLETED';e.scrap=0;e.artifacts=[];return result;
  }
}
