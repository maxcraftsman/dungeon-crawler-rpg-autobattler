import test from 'node:test';
import assert from 'node:assert/strict';
import {CampaignManager,newCampaign,validCampaign,campaignParty,campaignUnit,levelFor,xpForLevel,xpToNext,victoryXP,EXP_THRESHOLDS,MAX_CAMPAIGN_LEVEL,MAX_CAMPAIGN_XP,migrateCampaignXP,enemyLevelProfile,sectorScrapReward,sectorScrapMultiplier,SECTORS,routeHint,fuse,buySupply} from '../src/campaign.js';
import {ACTIVE_CREATURES,creatureTemplate,ownedCreatures} from '../src/creatures.js';
import {SaveManager,validSave} from '../src/save-manager.js';
import {Battle,forecastBattle} from '../src/battle.js';
import {destination} from '../src/movement.js';
import {purchase,partyCapacity,offer} from '../src/upgrade-manager.js';

function setup(seed=42){let saved;const m=new CampaignManager(newCampaign(seed),s=>{assert.ok(validSave(s));assert.ok(validCampaign(s.campaign,ownedCreatures(s)));saved=structuredClone(s);});return {m,saved:()=>saved};}
function resolve(m,skip=true){for(let i=0;m.exp.battle?.status==='ACTIVE'&&i<1000;i++)m.battleStep();if(m.exp.battle){const result=m.finishBattle();if(skip)while(m.exp.pendingRecruits.length)m.resolveRecruit(m.exp.pendingRecruits[0]);return result;}}
test('EP deterministic starter, isolated and validated save',()=>{
  const a=newCampaign(42);assert.deepEqual(a,newCampaign(42));assert.equal(a.selectedParty.length,1);assert.deepEqual(a.creatures,a.selectedParty);assert.equal(creatureTemplate(a.selectedParty[0]).tier,'S');assert.equal(campaignParty(a)[0].max_hp,15);assert.equal(partyCapacity(a),1);assert.ok(validSave(a));assert.ok(validCampaign(a.campaign,a.creatures));assert.ok(!validCampaign({...a.campaign,stage:9},a.creatures));
  const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
  const sm=new SaveManager(storage,'ep',s=>validCampaign(s.campaign,s.creatures));sm.write(a);assert.deepEqual(sm.load(),a);assert.equal(new SaveManager(storage).load().scrap,0);
});
test('sectors always generate a reachable boss, seeded encounters and single foes in stage one',()=>{
  for(let seed=1;seed<=25;seed++){
    const {m}=setup(seed),e=m.start();
    assert.ok(routeHint(e.map,e.position));assert.equal(e.map.objects.filter(o=>o.boss).length,1);assert.equal(e.map.objects.find(o=>o.boss).pos,e.map.exit);
    assert.ok(e.map.objects.filter(o=>o.type==='MONSTER').every(o=>o.creatures.length===1));
    const {m:n}=setup(seed);assert.deepEqual(n.start().map,e.map);
  }
});
test('fusion consumes donor, retains inherited spell and upgrades persist',()=>{
  const a=newCampaign(12),core=a.selectedParty[0],donor=ACTIVE_CREATURES.find(t=>t.tier==='D').template_id;a.creatures.push(donor,'aquand');a.upgrades.capacity=1;a.selectedParty.push(donor);a.scrap=500;a.campaign.xp[core]=xpForLevel(2);
  const s=fuse(a,core,donor,()=>{});assert.ok(s);assert.ok(!s.creatures.includes(donor));assert.ok(!s.selectedParty.includes(donor));
  const unit=campaignParty(s).find(u=>u.template_id===core);assert.equal(unit.level,2);assert.ok(unit.inheritedSpell);assert.equal(unit.max_hp,creatureTemplate(core).max_hp+9);
  assert.equal(fuse(a,core,'aquand',()=>{}),null);assert.equal(buySupply(s,'gifts',()=>{}).campaign.supplies.gifts,1);
});
test('evacuation and fuel loss do not advance a sector',()=>{
  const {m,saved}=setup();m.start();m.exp.scrap=30;m.retreat();assert.equal(saved().campaign.stage,0);assert.equal(saved().scrap,70);assert.equal(m.complete(),null);
});
test('boss victory advances one sector; final victory blocks launch and records best',()=>{
  const {m,saved}=setup();
  for(let stage=0;stage<SECTORS.length;stage++){
    const e=m.start();const boss=e.map.objects.find(o=>o.boss);
    // Isolate progression contract from combat balance.
    e.encounter=boss;e.battle=new Battle(e.party,boss.creatures.map(u=>({...u,hp:1,initiative:0,physical_power:0,physical_base_damage:0,magic_base_damage:0})),1);
    resolve(m);assert.equal(e.status,'COMPLETED');assert.equal(saved().campaign.stage,stage+1);assert.equal(m.complete(),null);
  }
  assert.equal(saved().lastResult.won,true);assert.ok(Number.isInteger(saved().campaign.best));assert.throws(()=>m.start(),/завершена/);
});
test('repair revives, rare recruitment needs gift and forecast stays deterministic',()=>{
  const {m}=setup(),e=m.start(),rare=e.map.objects.find(o=>o.boss).creatures[0];e.party[0].hp=0;assert.ok(m.repair());assert.ok(e.party[0].hp>0);assert.equal(e.medkits,0);
  const enemy={...rare,tier:'S',hp:1,initiative:0,boss:false};e.encounter={boss:false,collected:false};e.battle=new Battle(e.party,[enemy],5);assert.ok(m.gift());assert.ok(!m.gift());resolve(m);assert.ok(m.save.creatures.includes(enemy.template_id));
  const p=campaignParty(m.save),q=[campaignUnit(creatureTemplate('aquand'))];assert.deepEqual(forecastBattle(p,q,5),forecastBattle(p,q,5));
});
test('real campaign bots navigate seeded maps, fight unmodified bosses and can win',t=>{
 for(const seed of [1,42,99,123,20261202]){
  const {m}=setup(seed);
  for(let attempt=0;attempt<30&&m.save.campaign.stage<SECTORS.length;attempt++){
    // The bot chooses the strongest owned creatures, no teleportation or stat changes.
    // Spend earned scrap on the same upgrades available to a human player.
    const capacity=purchase(m.save,'capacity',m.persist);if(capacity)m.save=capacity;
    for(const key of ['medkits','gifts','shields']){const next=buySupply(m.save,key,m.persist);if(next)m.save=next;}
    for(const key of ['fuel','vision']){const next=purchase(m.save,key,m.persist);if(next)m.save=next;}
    const save=m.save,ids=[...save.creatures].sort((a,b)=>{
      const strength=id=>{const u=campaignUnit(creatureTemplate(id),levelFor(save.campaign.xp[id]),save.campaign.fusion[id]);return u.max_hp+u.physical_power*2+u.magic_base_damage*u.level+u.initiative;};return strength(b)-strength(a);
    }).slice(0,partyCapacity(save));m.save={...save,selectedParty:ids,selectedCreature:ids[0]};
    for(const core of ids){
      if(m.save.creatures.length<=6)break;
      const donor=m.save.creatures.find(id=>id!=='aquand'&&!ids.includes(id));
      if(donor){const next=fuse(m.save,core,donor,m.persist);if(next)m.save=next;}
    }
    const e=m.start();
    for(let i=0;i<500&&e.status==='ACTIVE';i++){
      if(e.battle){if(e.gifts>0&&!e.encounter.boss)m.gift();if(e.encounter.boss)e.battle.policy='focus';resolve(m);continue;}
      if(e.medkits&&e.party.some(u=>u.hp===0||u.hp<u.max_hp*.5))m.repair();
      const others=e.map.objects.filter(o=>o.type==='MONSTER'&&!o.boss&&!o.collected).map(o=>({o,h:routeHint(e.map,e.position,o.pos)})).filter(x=>x.h).sort((a,b)=>a.h.steps-b.h.steps);
      const target=m.trainingTarget()?.pos??(e.wins<3&&others[0]&&e.fuel>65?others[0].o.pos:e.map.exit);
      const h=routeHint(e.map,e.position,target);if(!h||h.direction===null){m.retreat();break;}m.move(h.direction);
    }
    if(e.status==='ACTIVE')m.retreat();
  }
  assert.equal(m.save.campaign.stage,SECTORS.length,'seed '+seed+' should be completable with retries');
  t.diagnostic('seed='+seed+' expeditions='+m.save.completed+' steps='+m.save.campaign.steps+' wins='+m.save.campaign.wins+' species='+m.save.creatures.length);
 }
});

test('adaptive level profile uses only selected units, bounds and final guardian bonus',()=>{
  const units=levels=>levels.map(level=>({level}));
  assert.deepEqual(enemyLevelProfile(units([1,1,1]),0),{partyLevel:1,normalMin:1,normalMax:1,guardLevel:1,bossLevel:1});
  assert.deepEqual(enemyLevelProfile(units([2,4,6]),2),{partyLevel:4,normalMin:2,normalMax:3,guardLevel:3,bossLevel:4});
  assert.deepEqual(enemyLevelProfile(units([30,31,31]),4),{partyLevel:31,normalMin:29,normalMax:30,guardLevel:30,bossLevel:31});
  assert.equal(enemyLevelProfile(units([3]),4).bossLevel,4);
  assert.throws(()=>enemyLevelProfile([],0));
});
test('same location seed scales enemies from starting formation and freezes levels for expedition',()=>{
  const {m:a}=setup(42),{m:b}=setup(42),{m:c}=setup(42);
  const ids=b.save.creatures;
  for(const id of ids)b.save.campaign.xp[id]=xpForLevel(6);
  const extra=ACTIVE_CREATURES.slice(0,2).map(u=>u.template_id);c.save.creatures.push(...extra);for(const id of extra)c.save.campaign.xp[id]=xpForLevel(6);c.save.selectedParty=[ids[0]];
  const low=a.start(),high=b.start(),reserve=c.start();
  assert.equal(low.map.seed,high.map.seed);assert.deepEqual(low.map.tiles,high.map.tiles);
  const groups=e=>e.map.objects.filter(o=>o.type==='MONSTER');
  assert.deepEqual(groups(low).map(o=>[o.pos,o.creatures.map(u=>u.template_id)]),groups(high).map(o=>[o.pos,o.creatures.map(u=>u.template_id)]));
  assert.ok(groups(low).every(o=>o.creatures.every(u=>u.level===1)));
  assert.ok(groups(reserve).every(o=>o.creatures.every(u=>u.level===1)));
  assert.ok(groups(high).filter(o=>!o.boss).every(o=>o.creatures.every(u=>u.level>=4&&u.level<=5)));
  assert.equal(groups(high).find(o=>o.boss).creatures[0].level,6);
  assert.equal(high.enemyLevels.partyLevel,6);
  const before=structuredClone(high.map.objects);
  for(const u of high.party)u.level=1;
  assert.deepEqual(high.map.objects,before);assert.ok(Object.isFrozen(high.enemyLevels));
  assert.ok(b.retreat());
  for(const id of ids)b.save.campaign.xp[id]=xpForLevel(2);
  const next=b.start();assert.equal(next.enemyLevels.partyLevel,2);assert.equal(next.enemyLevels.bossLevel,2);
});
test('recruit level persists both in active formation and full-party reserve',()=>{
  for(const full of [false,true]){
    const {m}=setup(42);
    if(!full)m.save.upgrades.capacity=1;
    if(full){m.save.upgrades.capacity=5;const extra=ACTIVE_CREATURES.filter(u=>!m.save.creatures.includes(u.template_id)).slice(0,5).map(u=>u.template_id);m.save.creatures=[...m.save.creatures,...extra];m.save.selectedParty=[...m.save.selectedParty,...extra];}
    const e=m.start(),template=ACTIVE_CREATURES.find(t=>!m.save.creatures.includes(t.template_id)&&t.tier==='D');
    const enemy={...campaignUnit(template,4),hp:1,initiative:0,physical_power:0,magic_base_damage:0};
    e.encounter={boss:false,collected:false};e.battle=new Battle(e.party,[enemy],42);
    const result=resolve(m);assert.equal(result.status,'VICTORY');
    assert.equal(levelFor(m.save.campaign.xp[template.template_id]),4);
    assert.equal(e.party.some(u=>u.template_id===template.template_id&&u.level===4),!full);
  }
});

test('solo S starter captures two reserve allies through real movement and combat on 100 seeds',()=>{
  for(let seed=1;seed<=100;seed++){
    const {m}=setup(seed),e=m.start();
    assert.equal(e.party.length,1);assert.equal(e.party[0].tier,'S');assert.equal(e.party[0].hp,15);assert.equal(e.unitCapacity,1);
    const training=e.map.objects.filter(o=>o.training);
    assert.equal(training.length,2,'training encounters seed '+seed);
    assert.equal(new Set(training.map(o=>o.creature.template_id)).size,2);
    for(const o of training){assert.equal(o.creature.tier,'D');assert.equal(o.creature.element,'Fire');assert.equal(o.creature.level,1);}
    for(let i=0;i<60&&e.status==='ACTIVE'&&m.save.creatures.length<3;i++){
      if(e.battle){const result=resolve(m);assert.equal(result.status,'VICTORY','training defeat seed '+seed);continue;}
      if(e.medkits&&e.party.some(u=>u.hp<u.max_hp*.6))m.repair();
      const target=m.trainingTarget();assert.ok(target,'missing training target seed '+seed);
      const h=routeHint(e.map,e.position,target.pos);assert.ok(h&&h.direction!==null,'unreachable training seed '+seed);m.move(h.direction);
    }
    assert.equal(e.party.length,1,'capacity seed '+seed);assert.equal(m.save.creatures.length,3);
  }
});

test('vehicle capacity upgrades and legacy migration keep valid selected parties',()=>{
 const a=newCampaign(42);assert.equal(partyCapacity(a),1);a.scrap=1000;
 let s=a;for(const [slots,cost] of [[2,50],[3,70],[4,80],[5,150],[6,230]]){assert.equal(offer(s,'capacity').cost,cost);s=purchase(s,'capacity',()=>{});assert.equal(partyCapacity(s),slots);assert.ok(validSave(s));}
 assert.equal(purchase(s,'capacity',()=>{}),null);
 const extra=ACTIVE_CREATURES.slice(0,5).map(u=>u.template_id);a.creatures.push(...extra);a.selectedParty.push(...extra);
 assert.equal(validSave(a),false);delete a.upgrades.capacity;delete a.upgrades.capacityVersion;assert.ok(validSave(a));assert.equal(partyCapacity(a),6);
 const storage={getItem:()=>JSON.stringify(a),setItem:()=>{}};
 assert.equal(new SaveManager(storage,'ep').load().upgrades.capacity,5);
 const legacy=newCampaign(42);delete legacy.upgrades.capacityVersion;legacy.upgrades.capacity=0;assert.equal(partyCapacity(legacy),3);assert.equal(partyCapacity(new CampaignManager(legacy,()=>{}).save),3);
});
test('full vehicle queues new recruits, blocks travel, supports replace and skip without losing collection',()=>{
 const {m,saved}=setup();const extra=ACTIVE_CREATURES.filter(u=>u.tier==='D').slice(0,2).map(u=>u.template_id);
 m.save.creatures.push(...extra);m.save.selectedParty.push(...extra);m.save.upgrades.capacity=2;
 const e=m.start();assert.equal(e.unitCapacity,3);
 const enemies=ACTIVE_CREATURES.filter(u=>u.tier==='D'&&!m.save.creatures.includes(u.template_id)).slice(0,2).map(t=>({...campaignUnit(t,2),hp:1,initiative:0,physical_power:0,magic_base_damage:0}));
 e.encounter={boss:false,collected:false};e.battle=new Battle(e.party,enemies,42);
 const result=resolve(m,false);assert.equal(result.status,'VICTORY');assert.equal(e.pendingRecruits.length,2);assert.equal(e.party.length,3);assert.equal(m.move(0),false);assert.equal(m.retreat(),null);
 const [first,second]=e.pendingRecruits,old=e.party[0].template_id;
 assert.equal(m.resolveRecruit(second,old),false);assert.equal(m.resolveRecruit(first,'invalid'),false);
 assert.ok(m.resolveRecruit(first,old));assert.equal(e.party[0].template_id,first);assert.equal(e.party[0].level,2);assert.equal(saved().selectedParty[0],first);assert.ok(saved().creatures.includes(old));
 assert.ok(m.resolveRecruit(second));assert.equal(e.pendingRecruits.length,0);assert.ok(saved().creatures.includes(second));assert.equal(e.party.length,3);assert.ok(!e.party.some(u=>u.template_id===second));assert.equal(m.resolveRecruit(second),false);
});

test('EXP table exact thresholds and every level boundary through 31',()=>{
 const expected=[0,6,16,33,57,91,138,198,274,369,483,600,760,981,1281,1681,2202,2862,3682,4683,5883,7140,8520,10080,11880,13980,16440,19320,22680,26580,31080];
 assert.deepEqual(EXP_THRESHOLDS,expected);assert.equal(MAX_CAMPAIGN_LEVEL,31);assert.equal(MAX_CAMPAIGN_XP,31080);
 for(let i=0;i<expected.length;i++){assert.equal(xpForLevel(i+1),expected[i]);assert.equal(levelFor(expected[i]),i+1);if(i)assert.equal(levelFor(expected[i]-1),i);assert.equal(xpToNext(expected[i]),i===30?0:expected[i+1]-expected[i]);}
 assert.equal(levelFor(999999),31);assert.equal(victoryXP([{level:1,hp:0},{level:4,hp:0},{level:3,hp:1}]),15);
});
test('victory grants 3 EXP per defeated level to each survivor, not reserves, fallen or new recruits',()=>{
 const {m}=setup(),extra=ACTIVE_CREATURES.filter(t=>t.tier==='D').slice(0,3).map(t=>t.template_id);
 m.save.creatures.push(...extra);m.save.selectedParty.push(...extra.slice(0,2));m.save.upgrades.capacity=2;const core=m.save.selectedParty[0];m.save.campaign.xp[core]=3;
 const e=m.start();e.party[2].hp=0;
 const enemies=ACTIVE_CREATURES.filter(t=>t.tier==='D'&&!m.save.creatures.includes(t.template_id)).slice(0,2).map((t,i)=>({...campaignUnit(t,i+1),hp:1,initiative:0,physical_power:0,magic_base_damage:0}));
 e.encounter={boss:false,collected:false};e.battle=new Battle(e.party,enemies,42);
 const result=resolve(m);assert.equal(result.status,'VICTORY');assert.equal(result.earnedXP,9);
 assert.equal(m.save.campaign.xp[core],12);assert.equal(m.save.campaign.xp[extra[0]],9);assert.equal(m.save.campaign.xp[extra[1]],undefined);assert.equal(m.save.campaign.xp[extra[2]],undefined);
 assert.equal(m.save.campaign.xp[enemies[0].template_id],0);assert.equal(m.save.campaign.xp[enemies[1].template_id],6);
 assert.equal(result.levelUps.length,2);assert.equal(result.levelUps[0].to,2);
});
test('legacy EXP migration preserves level and fractional progress, never runs twice',()=>{
 const a=newCampaign(42);delete a.campaign.xpVersion;const id=a.selectedParty[0];a.campaign.xp[id]=5;
 assert.ok(validCampaign(a.campaign,a.creatures));const b=migrateCampaignXP(a);assert.equal(b.campaign.xpVersion,2);assert.equal(b.campaign.xp[id],12);assert.equal(levelFor(b.campaign.xp[id]),2);assert.equal(migrateCampaignXP(b),b);
 const c=newCampaign(42);delete c.campaign.xpVersion;c.campaign.xp[id]=15;
 assert.equal(new CampaignManager(c,()=>{}).save.campaign.xp[id],91);assert.equal(levelFor(91),6);
});

test('sector scrap rewards use the existing difficulty coefficient and cap each source',()=>{
  assert.deepEqual(SECTORS.map((_,stage)=>sectorScrapMultiplier(stage)),[1,1.25,1.5,1.75,2]);
  assert.deepEqual(SECTORS.map((_,stage)=>sectorScrapReward(stage)),[20,25,30,35,40]);
  let pickups=0;
  for(let stage=0;stage<SECTORS.length;stage++){
    for(let seed=1;seed<=20;seed++){
      const {m}=setup(seed);m.save.campaign.stage=stage;
      const e=m.start();assert.equal(e.map.rewardMultiplier,sectorScrapMultiplier(stage));
      for(const o of e.map.objects.filter(o=>o.type==='SCRAP')){
        pickups++;assert.ok(o.amount>=Math.round(15*sectorScrapMultiplier(stage)));assert.ok(o.amount<=sectorScrapReward(stage));
      }
    }
    for(const boss of [false,true]){
      const {m}=setup(42);m.save.campaign.stage=stage;const e=m.start();
      const enemy={...e.map.objects.find(o=>o.boss).creatures[0],hp:1,initiative:0,physical_power:0,magic_base_damage:0};
      e.encounter={boss,collected:false};e.battle=new Battle(e.party,[enemy],42);
      assert.equal(resolve(m).status,'VICTORY');
      if(boss)assert.equal(m.save.lastResult.scrap,sectorScrapReward(stage));
      else assert.equal(e.scrap,sectorScrapReward(stage));
    }
  }
  assert.ok(pickups>0);
});
