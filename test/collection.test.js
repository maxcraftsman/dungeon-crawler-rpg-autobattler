import test from 'node:test';
import assert from 'node:assert/strict';
import {freshSave,SaveManager,SAVE_KEY} from '../src/save-manager.js';
import {ACTIVE_CREATURES,starter,selectOwned,selectedCreature,recruit} from '../src/creatures.js';
import {forecastBattle,Battle,encounterSeed} from '../src/battle.js';
import {ExpeditionManager} from '../src/expedition-manager.js';
import {destination} from '../src/movement.js';
function setup(){
  const kv=new Map(),storage={getItem:k=>kv.get(k)??null,setItem:(k,v)=>kv.set(k,v)};
  const sm=new SaveManager(storage),m=new ExpeditionManager(sm.load(),s=>sm.write(s)),e=m.start(123);
  const target=ACTIVE_CREATURES.find(u=>u.element==='Fire'&&u.tier==='D');
  const dir=[0,1,2,3].find(d=>destination(e.map,e.position,d)!==null);
  const pos=destination(e.map,e.position,dir);
  const monster={id:'capture',pos,type:'MONSTER',collected:false,creature:{...target,hp:1,initiative:1}};
  e.map.objects=[monster];e.fog[pos]=2;
  return {m,e,sm,storage,target,monster,dir};
}
test('legacy saves migrate without losing existing data; collection selection persists',()=>{
  const {sm,storage,target}=setup();
  const old=freshSave();delete old.creatures;delete old.selectedCreature;old.scrap=123;
  storage.setItem(SAVE_KEY,JSON.stringify(old));
  let save=sm.load();assert.equal(save.scrap,123);assert.deepEqual(save.creatures,['aquand']);
  assert.equal(selectOwned(save,target.template_id,()=>{}),null);
  save=recruit(save,target.template_id,s=>sm.write(s));assert.ok(save);
  assert.equal(recruit(save,target.template_id,()=>{throw Error('duplicate');}),null);
  save=selectOwned(save,target.template_id,s=>sm.write(s));assert.equal(sm.load().selectedCreature,target.template_id);
  assert.equal(selectedCreature(sm.load()).name,target.name);
});
test('forecast matches real seeded battle without changing HP, MP, fog or encounter',()=>{
  const {m,e,monster}=setup();const before=structuredClone(e.party[0]);
  e.fog[monster.pos]=1;assert.equal(m.forecast(monster),null);e.fog[monster.pos]=2;
  const p=m.forecast(monster);assert.equal(p.prediction.status,'VICTORY');
  assert.deepEqual(e.party[0],before);assert.equal(e.battle,null);assert.equal(monster.collected,false);
  assert.ok(m.checkEncounter());while(e.battle.status==='ACTIVE')m.battleStep();
  assert.equal(e.battle.status,p.prediction.status);assert.equal(e.battle.player.hp,p.prediction.finalHP);
  assert.equal(m.finishBattle().player.hp,p.prediction.recoveredHP);
});
test('capture persists immediately on victory and duplicate victory does not duplicate species',()=>{
  const {m,e,sm,target,monster}=setup();
  assert.ok(m.checkEncounter());while(e.battle.status==='ACTIVE')m.battleStep();
  assert.equal(m.finishBattle().captured,true);assert.ok(sm.load().creatures.includes(target.template_id));
  assert.equal(e.recruited,1);monster.collected=false;assert.ok(m.checkEncounter());
  while(e.battle.status==='ACTIVE')m.battleStep();assert.equal(m.finishBattle().captured,false);
  assert.equal(sm.load().creatures.length,2);assert.equal(e.recruited,1);
  e.fuel=0;m.complete();const next=selectOwned(sm.load(),target.template_id,s=>sm.write(s));
  const reload=new ExpeditionManager(next,s=>sm.write(s));const exp=reload.start(456);
  assert.equal(exp.party[0].template_id,target.template_id);assert.equal(exp.party[0].hp,target.max_hp);
  assert.equal(exp.party[0].mp,target.max_mp);
});
test('failed capture write is retryable without duplicate wins or recovery',()=>{
  const {m,e,sm,monster,target}=setup();assert.ok(m.checkEncounter());
  while(e.battle.status==='ACTIVE')m.battleStep();const original=m.persist;
  m.persist=()=>{throw Error('disk');};assert.throws(()=>m.finishBattle(),/disk/);
  assert.equal(e.wins,0);assert.equal(monster.collected,false);assert.ok(e.battle);
  m.persist=original;assert.equal(m.finishBattle().captured,true);assert.equal(e.wins,1);
  assert.ok(sm.load().creatures.includes(target.template_id));
});
test('forecast matches all 50 seeded encounters for a wounded starter',()=>{
  for(const enemy of ACTIVE_CREATURES){const player={...starter(),hp:7,mp:6},seed=encounterSeed(123,44);
    const p=forecastBattle(player,enemy,seed),b=new Battle(player,enemy,seed);
    while(b.status==='ACTIVE')b.step();
    assert.equal(p.status,b.status);assert.equal(p.finalHP,b.player.hp);assert.equal(p.enemyHP,b.enemy.hp);assert.equal(p.recoveredHP,b.finish().player.hp);
  }
});

test('hover hit testing accounts for room camera and never reveals fogged or defeated monsters',async()=>{
  const {visibleMonsterAt,cameraOrigin,TILE}=await import('../src/game-renderer.js');
  const {e,monster}=setup();
  const origin=cameraOrigin(e.map,e.position),x=(monster.pos%e.map.width-origin.x+.5)*TILE,y=(Math.floor(monster.pos/e.map.width)-origin.y+.5)*TILE;
  assert.equal(visibleMonsterAt(e,x,y),monster);
  e.fog[monster.pos]=1;assert.equal(visibleMonsterAt(e,x,y),null);
  e.fog[monster.pos]=0;assert.equal(visibleMonsterAt(e,x,y),null);
  e.fog[monster.pos]=2;monster.collected=true;assert.equal(visibleMonsterAt(e,x,y),null);
  assert.equal(visibleMonsterAt(e,-1,y),null);
});
