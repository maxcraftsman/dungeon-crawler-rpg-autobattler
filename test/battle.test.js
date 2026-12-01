import test from 'node:test';
import assert from 'node:assert/strict';
import {ACTIVE_CREATURES,RARITY_WEIGHTS,STARTER,starter,instantiate,selectCreature,elementMultiplier} from '../src/creatures.js';
import {Battle,physicalDamage,magicDamage,chooseAction,recoverSurvivor} from '../src/battle.js';
test('catalog: 50 active creatures, exact budget and tier HP, rarity weights',()=>{
  assert.equal(ACTIVE_CREATURES.length,50);assert.equal(new Set(ACTIVE_CREATURES.map(x=>x.template_id)).size,50);
  assert.equal(Object.values(RARITY_WEIGHTS).reduce((a,b)=>a+b),100);
  const values={D:100,C:120,B:130,A:140,S:150};
  for(const u of ACTIVE_CREATURES){
    assert.equal(u.max_hp,u.tier==='S'?15:10);assert.equal(u.value,values[u.tier]);
    assert.equal(2*u.max_hp+2*u.max_mp+5*physicalDamage(u)+5*u.magic_base_damage/2+5*u.initiative,u.value);
    const high=instantiate(u,3);assert.equal(high.max_hp,u.max_hp+2*(u.tier_id+10));assert.equal(high.initiative,u.initiative);
  }
  assert.equal(STARTER.max_hp,10);assert.equal(STARTER.max_mp,10);assert.equal(STARTER.initiative,6);
  assert.deepEqual(selectCreature(123,44),selectCreature(123,44));
});
test('element cycle, magic formula, MP fallback',()=>{
  const a=starter(),target={element:'Fire'};
  assert.equal(elementMultiplier('Water','Fire'),2);assert.equal(elementMultiplier('Fire','Water'),.5);assert.equal(elementMultiplier('Water','Water'),1);
  assert.equal(magicDamage(a,target,1),8);assert.equal(magicDamage({...a,level:3,magic_base_damage:5},{element:'Darkness'}),4);
  assert.equal(chooseAction(a,target).kind,'MAGIC');a.mp=5;assert.equal(chooseAction(a,target).kind,'PHYSICAL');
});
test('initiative, deterministic tie break, dead do not act, recovery exactly once',()=>{
  const a={...starter(),initiative:20},b={...starter(),name:'Enemy',element:'Fire',hp:6,initiative:1};
  const duel=new Battle(a,b,1);const first=duel.step();assert.equal(first.side,'player');assert.equal(first.kind,'MAGIC');assert.equal(duel.status,'VICTORY');assert.equal(duel.step(),null);
  duel.player.hp=5;const done=duel.finish();assert.equal(done.player.hp,7);assert.equal(done.player.mp,10);assert.equal(done.enemy.hp,0);assert.deepEqual(duel.finish(),done);
  const dead={...starter(),hp:0,mp:0};recoverSurvivor(dead);assert.equal(dead.hp,0);assert.equal(dead.mp,0);
  const run=()=>{const battle=new Battle(starter(),starter(),42);while(battle.status==='ACTIVE')battle.step();return battle.log;};
  assert.deepEqual(run(),run());
});
test('all catalog pairings terminate, MP and HP never negative',()=>{
  for(const a of ACTIVE_CREATURES)for(const b of ACTIVE_CREATURES){
    const battle=new Battle(a,b,123);let steps=0;
    while(battle.status==='ACTIVE'&&steps++<100)battle.step();
    assert.notEqual(battle.status,'ACTIVE');assert.ok(battle.player.hp>=0&&battle.enemy.hp>=0&&battle.player.mp>=0&&battle.enemy.mp>=0);
  }
});
