import test from 'node:test';
import assert from 'node:assert/strict';
import {ExpeditionManager} from '../src/expedition-manager.js';
import {freshSave} from '../src/save-manager.js';
import {starter,ACTIVE_CREATURES} from '../src/creatures.js';
import {createFloor} from '../src/event-placer.js';
import {destination} from '../src/movement.js';

function setup(enemy, persist=()=>{}){
  const m=new ExpeditionManager(freshSave(),persist),e=m.start(123);
  const dir=[0,1,2,3].find(d=>destination(e.map,e.position,d)!==null);
  const pos=destination(e.map,e.position,dir);
  e.map.objects=[{id:'enemy',pos,type:'MONSTER',collected:false,creature:enemy}];
  return {m,e,dir};
}
function run(m){while(m.exp.battle?.status==='ACTIVE')m.battleStep();return m.finishBattle();}
test('monster templates attached deterministically to existing room-only objects',()=>{
  const a=createFloor(123),b=createFloor(123);assert.deepEqual(a,b);
  for(const o of a.objects.filter(o=>o.type==='MONSTER')){
    assert.equal(a.tiles[o.pos],2);assert.ok(ACTIVE_CREATURES.some(c=>c.template_id===o.creature.template_id));
  }
});
test('adjacent fight blocks walking, costs no fuel, victory removes monster and heals survivor',()=>{
  const {m,e,dir}=setup({...starter(),name:'weak',element:'Fire',hp:6,initiative:1});
  e.party[0].hp=5;
  assert.equal(m.move(dir),false);assert.ok(e.battle);assert.equal(e.fuel,200);
  assert.equal(m.move(dir),false);assert.equal(m.interact(),false);
  assert.equal(run(m).status,'VICTORY');assert.equal(e.party[0].hp,7);assert.equal(e.party[0].mp,10);
  assert.ok(e.map.objects[0].collected);assert.equal(e.wins,1);assert.equal(m.finishBattle(),null);
  assert.ok(m.move(dir));assert.equal(e.fuel,199);
});
test('closed door and diagonal do not trigger adjacent combat',()=>{
  const {m,e,dir}=setup(starter());const o=e.map.objects[0];
  e.map.doors=[{a:e.position,b:o.pos,open:false,discovered:true,secret:true}];
  assert.equal(m.checkEncounter(),false);
  e.dir=dir;assert.ok(m.interact());assert.ok(e.battle);
});
test('defeat ends expedition once, preserving existing loot; no revival during battle',()=>{
  let writes=0;const {m,e}=setup({...starter(),name:'strong',initiative:99,physical_power:100},()=>writes++);
  e.scrap=34;assert.ok(m.checkEncounter());assert.equal(run(m).status,'DEFEAT');
  assert.equal(e.status,'COMPLETED');assert.equal(e.party[0].hp,0);assert.equal(m.save.scrap,34);
  assert.equal(m.save.lastResult.reason,'Поражение в бою');assert.equal(m.complete(),null);assert.equal(writes,1);
});
test('enter adjacency from two tiles away launches combat after exactly one fuel',()=>{
  const {m,e}=setup(starter());e.map.objects=[];
  let route;
  for(let d=0;d<4&&!route;d++){const p=destination(e.map,e.position,d);if(p===null)continue;for(let dd=0;dd<4;dd++){const q=destination(e.map,p,dd);if(q!==null&&q!==e.position&&q!==e.map.exit){route={d,q};break;}}}
  assert.ok(route);e.map.objects=[{id:'enemy',pos:route.q,type:'MONSTER',collected:false,creature:starter()}];
  assert.equal(m.checkEncounter(),false);assert.ok(m.move(route.d));assert.ok(e.battle);assert.equal(e.fuel,199);
});
