import test from 'node:test';
import assert from 'node:assert/strict';
import {Battle,forecastBattle} from '../src/battle.js';
import {starter,ACTIVE_CREATURES,selectParty,selectedParty,encounterCreatures} from '../src/creatures.js';
import {freshSave,validSave} from '../src/save-manager.js';
import {ExpeditionManager} from '../src/expedition-manager.js';
import {createFloor} from '../src/event-placer.js';
import {destination} from '../src/movement.js';
const weak=u=>({...u,hp:1,initiative:1});
const strong=()=>({...starter(),physical_power:100,initiative:99,max_hp:1000,hp:1000});
function run(b){while(b.status==='ACTIVE')b.step();return b.finish();}
test('group battle initiative, dead skip, last living determines victory; exact forecast',()=>{
  const players=[{...starter(),hp:0},strong(),starter()],enemies=ACTIVE_CREATURES.slice(0,6).map(weak);
  const b=new Battle(players,enemies,42),p=forecastBattle(players,enemies,42);
  assert.equal(b.step().index,1);assert.equal(b.status,'ACTIVE');const r=run(b);
  assert.equal(r.status,'VICTORY');assert.equal(r.players[0].hp,0);assert.equal(r.enemies.every(u=>u.hp===0),true);
  assert.equal(p.status,r.status);assert.deepEqual(p.players,r.players);assert.equal(b.log.some(x=>x.side==='player'&&x.index===0),false);
  assert.throws(()=>new Battle(Array(7).fill(starter()),enemies,1));
});
test('floor one always singleton; later groups grow to six and stay seeded',()=>{
  let six=false;
  for(let floor=1;floor<=10;floor++)for(let seed=1;seed<=30;seed++){
    const a=encounterCreatures(seed,22,floor);assert.deepEqual(a,encounterCreatures(seed,22,floor));
    assert.ok(a.length>=1&&a.length<=Math.min(6,floor));if(a.length===6)six=true;
  }
  assert.ok(six);
  for(const floor of [1,6])for(const o of createFloor(123,{},[],undefined,floor).objects.filter(o=>o.type==='MONSTER'))assert.ok(o.creatures.length<=Math.min(6,floor));
});
test('camp selection 1–6 owned unique creatures; legacy selection survives',()=>{
  const s=freshSave();s.creatures.push(...ACTIVE_CREATURES.slice(0,7).map(u=>u.template_id));
  const ids=s.creatures.slice(0,6),next=selectParty(s,ids,()=>{});
  assert.ok(validSave(next));assert.deepEqual(selectedParty(next).map(u=>u.template_id),ids);
  for(const invalid of [[],s.creatures,['missing'],['aquand','aquand']])assert.equal(selectParty(s,invalid,()=>{}),null);
  const m=new ExpeditionManager(next,()=>{});assert.equal(m.start(123).party.length,6);
});
test('victory recruits entire unique group atomically, fills free slots, overflow goes to collection',()=>{
  let writes=0;const m=new ExpeditionManager(freshSave(),()=>writes++),e=m.start(123);
  e.party=[strong()];const pos=[0,1,2,3].map(d=>destination(e.map,e.position,d)).find(p=>p!==null);
  const enemies=ACTIVE_CREATURES.slice(0,6).map(weak);
  const o={pos,type:'MONSTER',collected:false,creatures:enemies};e.map.objects=[o];
  assert.ok(m.checkEncounter());while(e.battle.status==='ACTIVE')m.battleStep();
  const r=m.finishBattle();assert.equal(r.capturedIds.length,6);assert.equal(r.joined.length,5);assert.equal(e.party.length,6);assert.equal(m.save.creatures.length,7);
  assert.equal(writes,1);assert.ok(e.party.slice(1).every(u=>u.hp===u.max_hp&&u.mp===u.max_mp));
  assert.equal(m.finishBattle(),null);
});

test('a newly recruited creature acts in the very next encounter without a camp visit',()=>{
  const m=new ExpeditionManager(freshSave(),()=>{}),e=m.start(123);e.party=[strong()];
  const positions=[0,1,2,3].map(d=>destination(e.map,e.position,d)).filter(p=>p!==null);
  const a=ACTIVE_CREATURES.find(u=>u.tier==='D'),b=ACTIVE_CREATURES.find(u=>u.template_id!==a.template_id&&u.tier==='D');
  e.map.objects=[{pos:positions[0],type:'MONSTER',collected:false,creature:weak(a)}];
  assert.ok(m.checkEncounter());while(e.battle.status==='ACTIVE')m.battleStep();
  assert.deepEqual(m.finishBattle().joined,[a.template_id]);
  assert.equal(e.party.length,2);
  e.party[0].initiative=0;
  e.map.objects=[{pos:positions[0],type:'MONSTER',collected:false,creature:weak(b)}];
  assert.ok(m.checkEncounter());
  const action=m.battleStep();assert.equal(action.side,'player');assert.equal(action.index,1);assert.equal(action.attacker,a.name);
});
test('all living units must be defeated; team recovery is per-survivor and idempotent',()=>{
  const a=starter(),b=new Battle([{...a,hp:1,initiative:0},{...a,hp:7,initiative:9,physical_power:100}], [{...a,initiative:99,physical_power:100},{...a,hp:1,initiative:0,physical_power:0,physical_base_damage:0,magic_base_damage:0,mp:0}],123);
  const first=b.step();assert.equal(first.side,'enemy');assert.equal(b.players[0].hp,0);assert.equal(b.status,'ACTIVE');
  const r=run(b);assert.equal(r.status,'VICTORY');assert.equal(r.players[0].hp,0);assert.equal(r.players[1].hp,9);assert.equal(r.players[1].mp,a.max_mp);assert.deepEqual(b.finish(),r);
});
