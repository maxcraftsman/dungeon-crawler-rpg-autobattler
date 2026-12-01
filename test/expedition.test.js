import test from 'node:test';
import {GAME} from '../src/game-config.js';
const EXPLORATION_ONLY={...GAME,combatEnabled:false};
import assert from 'node:assert/strict';
import {createFloor,reachable,scrapMultiplier} from '../src/event-placer.js';
import {ExpeditionManager} from '../src/expedition-manager.js';
import {freshSave,SaveManager} from '../src/save-manager.js';
import {purchase,stats} from '../src/upgrade-manager.js';
import {destination} from '../src/movement.js';
import {reveal,VISIBLE,EXPLORED,roomAt} from '../src/vision.js';
import {cameraOrigin} from '../src/game-renderer.js';
test('200 populated seeds reproducible; mandatory routes open',()=>{for(let seed=1;seed<=200;seed++){const a=createFloor(seed);assert.deepEqual(a,createFloor(seed));assert.ok(reachable(a).has(a.exit));assert.equal(new Set(a.objects.map(o=>o.pos)).size,a.objects.length);for(const o of a.objects){assert.equal(a.tiles[o.pos],2);assert.ok(roomAt(a,o.pos));}}});
function expedition(){const m=new ExpeditionManager(freshSave(),()=>{},EXPLORATION_ONLY);const e=m.start(123);const dir=[0,1,2,3].find(d=>destination(e.map,e.position,d)!==null);return {m,e,dir,p:destination(e.map,e.position,dir)};}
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
test('fuel overflow, pickups collected once, monsters inert and artifacts deduplicated',()=>{
  const {m,e,dir,p}=expedition();const artifact={id:'a',name:'A',description:'D',rarity:'rare'};
  e.map.objects=[{pos:p,type:'FUEL',amount:30,collected:false},{pos:p,type:'SCRAP',amount:10,collected:false},{pos:p,type:'ARTIFACT',artifact,collected:false},{pos:p,type:'MONSTER',collected:false}];
  assert.ok(m.move(dir));assert.equal(e.fuel,229);assert.equal(e.scrap,10);assert.equal(e.artifacts.length,1);assert.equal(e.map.objects[3].collected,false);
  assert.ok(m.move((dir+2)%4));assert.ok(m.move(dir));assert.equal(e.scrap,10);assert.equal(e.fuelFound,30);assert.equal(e.fuel,227);
  e.fuel=1;assert.ok(m.move((dir+2)%4));assert.equal(m.save.artifacts.length,1);assert.equal(m.save.artifacts[0].id,'a');
});
function enterExit(m){
  const e=m.exp;
  for(let dir=0;dir<4;dir++){
    const p=destination(e.map,e.map.exit,dir);if(p===null)continue;
    e.position=p;assert.ok(m.move((dir+2)%4));return;
  }
  assert.fail('Exit has no neighbor');
}
test('unlimited exits preserve loot, fuel, artifacts and cumulative stats',()=>{
  const m=new ExpeditionManager(freshSave(),()=>{},EXPLORATION_ONLY),e=m.start(123);
  const artifact={id:'a',name:'A',description:'D',rarity:'rare'};
  e.scrap=30;e.fuelFound=44;e.artifacts=[artifact];
  const seeds=new Set([e.map.seed]);
  for(let floor=2;floor<=35;floor++){
    enterExit(m);assert.equal(e.floor,floor);assert.equal(e.position,e.map.start);
    assert.equal(e.fuel,201-floor);assert.equal(e.scrap,30);assert.equal(e.fuelFound,44);
    assert.deepEqual(e.artifacts,[artifact]);assert.equal(e.status,'ACTIVE');assert.equal(e.steps,floor-1);
    assert.equal(e.map.rewardMultiplier,1+(floor-1)*.25);assert.ok(e.previousExplored>0);
    assert.ok(!seeds.has(e.map.seed));seeds.add(e.map.seed);
  }
  assert.equal(m.save.scrap,0);
});
test('fuel depletion on exit completes expedition instead of advancing',()=>{
  const m=new ExpeditionManager(freshSave(),()=>{},EXPLORATION_ONLY),e=m.start(123);e.fuel=1;e.scrap=12;
  enterExit(m);assert.equal(e.floor,1);assert.equal(e.status,'COMPLETED');assert.equal(m.save.scrap,12);assert.equal(m.save.lastResult.floor,1);
});
test('scrap grows with depth, fuel quantities and object placement remain the same for same seed',()=>{
  const a=createFloor(123),b=createFloor(123,{},[],GAME,5);
  assert.equal(scrapMultiplier(5),2);assert.ok(a.objects.some(o=>o.type==='SCRAP'));
  assert.deepEqual(b.objects.map(({creatures,...o})=>o),a.objects.map(({creatures,...o})=>o.type==='SCRAP'?{...o,amount:o.amount*2}:o));
});
test('room fully visible on entry, explored on departure, camera fits room',()=>{
  const map={width:24,height:24,tiles:new Uint8Array(576),doors:[],rooms:[{x:3,y:3,w:11,h:11}]};
  const r=map.rooms[0];
  for(let y=3;y<14;y++)for(let x=3;x<14;x++)map.tiles[y*24+x]=2;
  const fog=new Uint8Array(576),start=3*24+3;map.tiles[start-1]=1;map.tiles[3*24+1]=1;
  reveal(map,fog,start-1,1);assert.equal(fog[13*24+13],0);
  reveal(map,fog,start,1);
  for(let y=3;y<14;y++)for(let x=3;x<14;x++)assert.equal(fog[y*24+x],VISIBLE);
  for(const p of [start,13*24+13,3*24+13,13*24+3]){
    const c=cameraOrigin(map,p);assert.ok(c.x<=r.x&&c.y<=r.y&&c.x+16>=r.x+r.w&&c.y+16>=r.y+r.h);
  }
  reveal(map,fog,3*24+1,1);assert.equal(fog[13*24+13],EXPLORED);
});

test('fuel pickups can exceed capacity repeatedly and overflow carries to next floor',()=>{
  const {m,e,dir,p}=expedition();e.fuel=191;
  e.map.objects=[{pos:p,type:'FUEL',amount:30,collected:false},{pos:e.position,type:'FUEL',amount:30,collected:false}];
  assert.ok(m.move(dir));assert.equal(e.fuel,220);assert.equal(e.fuelCapacity,200);
  assert.ok(m.move((dir+2)%4));assert.equal(e.fuel,249);
  enterExit(m);assert.equal(e.fuel,248);assert.equal(e.fuelCapacity,200);assert.equal(e.floor,2);
});

test('populated two-wide corridors remain empty and mandatory routes reachable',()=>{
  for(let seed=1;seed<=30;seed++){
    const map=createFloor(seed,{corridorWidth:2});assert.ok(reachable(map).has(map.exit));
    assert.deepEqual(map,createFloor(seed,{corridorWidth:2}));
    for(const o of map.objects)assert.equal(map.tiles[o.pos],2);
  }
});
test('boss room exists only on configured floors and does not add combat',()=>{
  const rules={...GAME,bossFloors:[3]};
  assert.equal(createFloor(123,{},[],rules,2).rooms.filter(r=>r.type==='BOSS').length,0);
  assert.equal(createFloor(123,{},[],rules,3).rooms.filter(r=>r.type==='BOSS').length,1);
});
test('full camp expedition loop through actual movement, persistent loot and upgrade',()=>{
  const kv=new Map(),storage={getItem:k=>kv.get(k)??null,setItem:(k,v)=>kv.set(k,v)};
  const sm=new SaveManager(storage),initial=sm.load();initial.scrap=100;sm.write(initial);
  const m=new ExpeditionManager(sm.load(),s=>sm.write(s),EXPLORATION_ONLY),e=m.start(123);
  const queue=[e.position],prev=new Map([[e.position,null]]);
  let target=null;
  for(let i=0;i<queue.length;i++){
    const p=queue[i];
    if(e.map.objects.some(o=>o.pos===p&&o.type==='SCRAP')){target=p;break;}
    for(let d=0;d<4;d++){
      const q=destination(e.map,p,d);
      if(q!==null&&q!==e.map.exit&&!prev.has(q)){prev.set(q,{p,d});queue.push(q);}
    }
  }
  assert.notEqual(target,null);
  const steps=[];for(let p=target;prev.get(p);p=prev.get(p).p)steps.unshift(prev.get(p).d);
  for(const dir of steps)assert.ok(m.move(dir));
  assert.ok(e.scrap>0);assert.equal(sm.load().scrap,100);
  const dir=[0,1,2,3].find(d=>{const q=destination(e.map,e.position,d);return q!==null&&q!==e.map.exit;});
  assert.notEqual(dir,undefined);
  for(let i=0;i<1000&&e.status==='ACTIVE';i++)assert.ok(m.move(i%2?(dir+2)%4:dir));
  assert.equal(e.status,'COMPLETED');
  const saved=sm.load();assert.ok(saved.scrap>100);assert.equal(saved.completed,1);assert.equal(m.complete(),null);
  const upgraded=purchase(saved,'fuel',s=>sm.write(s));assert.ok(upgraded);
  const reload=new ExpeditionManager(new SaveManager(storage).load(),s=>sm.write(s),EXPLORATION_ONLY);
  assert.equal(reload.start(124).fuel,250);
});
