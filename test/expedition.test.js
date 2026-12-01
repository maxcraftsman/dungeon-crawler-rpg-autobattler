import test from 'node:test';
import {GAME} from '../src/game-config.js';
import assert from 'node:assert/strict';
import {createFloor,reachable} from '../src/event-placer.js';
import {ExpeditionManager} from '../src/expedition-manager.js';
import {freshSave,SaveManager} from '../src/save-manager.js';
import {purchase,stats} from '../src/upgrade-manager.js';
import {destination} from '../src/movement.js';
import {reveal,VISIBLE,EXPLORED} from '../src/vision.js';
test('200 populated seeds reproducible; mandatory routes open',()=>{for(let seed=1;seed<=200;seed++){const a=createFloor(seed);assert.deepEqual(a,createFloor(seed));assert.ok(reachable(a).has(a.exit));assert.equal(new Set(a.objects.map(o=>o.pos)).size,a.objects.length);}});
function expedition(){const m=new ExpeditionManager(freshSave(),()=>{});const e=m.start(123);const dir=[0,1,2,3].find(d=>destination(e.map,e.position,d)!==null);return {m,e,dir,p:destination(e.map,e.position,dir)};}
test('blocked move free; successful step costs 1; last-step pickup rescues',()=>{const {m,e,dir,p}=expedition();assert.equal(m.move(-1),false);assert.equal(e.fuel,200);e.map.objects=[];m.move(dir);assert.equal(e.fuel,199);e.fuel=1;const back=(dir+2)%4,q=destination(e.map,p,back);e.map.objects=[{pos:q,type:'FUEL',amount:20,collected:false}];assert.ok(m.move(back));assert.equal(e.fuel,20);assert.equal(e.status,'ACTIVE');assert.ok(e.map.objects[0].collected);});
test('depletion saves loot once; failure retains loot for retry',()=>{const {m,e,dir,p}=expedition();let writes=0;m.persist=()=>{writes++;if(writes===1)throw Error('disk');};e.map.objects=[{pos:p,type:'SCRAP',amount:25,collected:false}];e.fuel=1;assert.throws(()=>m.move(dir));assert.equal(e.scrap,25);assert.equal(m.save.scrap,0);assert.equal(m.move(dir),false);assert.equal(m.complete().scrap,25);assert.equal(m.save.scrap,25);assert.equal(m.complete(),null);assert.equal(writes,2);});
test('fog Manhattan and wall occlusion; explored remains',()=>{const map={width:5,height:5,tiles:new Uint8Array(25).fill(1),doors:[]};map.tiles[13]=0;const fog=new Uint8Array(25);reveal(map,fog,12,2);assert.equal(fog[13],VISIBLE);assert.equal(fog[14],0);assert.equal(fog[0],0);reveal(map,fog,0,1);assert.equal(fog[12],EXPLORED);});
test('upgrade purchase and storage; corrupt save protected',()=>{const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};const sm=new SaveManager(storage),s=sm.load();s.scrap=100;const next=purchase(s,'fuel',v=>sm.write(v));assert.equal(stats(next).fuelCapacity,250);assert.equal(sm.load().scrap,0);assert.equal(purchase(next,'fuel',()=>{}),null);storage.setItem('digital-ruins.save.v1','bad');assert.equal(sm.load().scrap,0);assert.ok(sm.blocked);assert.throws(()=>sm.write(next));});

test('closed doors block movement and sight, opening costs no fuel',()=>{
  const {m,e,dir,p}=expedition();
  e.map.doors=[{a:e.position,b:p,open:false,discovered:true,secret:true}];
  const from=e.position;assert.equal(m.move(dir),false);assert.equal(e.position,from);assert.equal(e.fuel,200);
  assert.ok(m.interact());assert.equal(e.fuel,200);assert.ok(m.move(dir));assert.equal(e.fuel,199);
});
test('fuel capped, pickups collected once, monsters inert and artifacts deduplicated',()=>{
  const {m,e,dir,p}=expedition();const artifact={id:'a',name:'A',description:'D',rarity:'rare'};
  e.map.objects=[{pos:p,type:'FUEL',amount:30,collected:false},{pos:p,type:'SCRAP',amount:10,collected:false},{pos:p,type:'ARTIFACT',artifact,collected:false},{pos:p,type:'MONSTER',collected:false}];
  assert.ok(m.move(dir));assert.equal(e.fuel,200);assert.equal(e.scrap,10);assert.equal(e.artifacts.length,1);assert.equal(e.map.objects[3].collected,false);
  assert.ok(m.move((dir+2)%4));assert.ok(m.move(dir));assert.equal(e.scrap,10);assert.equal(e.fuelFound,30);
  e.fuel=1;assert.ok(m.move((dir+2)%4));assert.equal(m.save.artifacts.length,1);assert.equal(m.save.artifacts[0].id,'a');
});
test('two configured floors: exit transitions without manual extraction',()=>{
  const m=new ExpeditionManager(freshSave(),()=>{}, {...GAME,floorCount:2});
  const e=m.start(123);const from=e.map.seed;
  const exit=e.map.exit;for(let dir=0;dir<4;dir++){
    const p=destination(e.map,exit,dir);if(p===null)continue;e.position=p;
    assert.ok(m.move((dir+2)%4));assert.equal(e.floor,2);assert.notEqual(e.map.seed,from);assert.equal(e.position,e.map.start);assert.equal(e.status,'ACTIVE');return;
  }assert.fail('Exit has no neighbor');
});
