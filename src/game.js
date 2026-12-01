import {SaveManager} from './save-manager.js';
import {ExpeditionManager} from './expedition-manager.js';
import {GAME} from './game-config.js';
import {selectedCreature,ownedCreatures,creatureTemplate,selectOwned,ACTIVE_CREATURES} from './creatures.js';
import {stats,offer,purchase} from './upgrade-manager.js';
import {drawField,drawMinimap,visibleMonsterAt} from './game-renderer.js';
import {physicalDamage,magicDamage} from './battle.js';
import {elementMultiplier} from './creatures.js';
const $=id=>document.getElementById(id);
let storage;
try{storage=window.localStorage;}catch(e){storage={getItem(){throw e},setItem(){throw e}};}
const sm=new SaveManager(storage),manager=new ExpeditionManager(sm.load(),s=>sm.write(s));
let screen='camp',busy=false;
function notice(message=''){$('notice').textContent=message;$('notice').hidden=!message;}
function hideTooltip(){$('monster-tooltip').hidden=true;hoveredMonster=null;}
let hoveredMonster=null;
function show(name){hideTooltip();screen=name;for(const id of ['camp','expedition','battle','results'])$(id).hidden=id!==name;}
function rows(id,data){
  $(id).replaceChildren(...data.map(([label,value])=>{
    const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=label;dd.textContent=value;row.append(dt,dd);return row;
  }));
}
function camp(){
  show('camp');const save=manager.save,st=stats(save);
  $('camp-scrap').textContent=save.scrap;
  const ids=ownedCreatures(save),u=selectedCreature(save);
  $('owned-count').textContent='В коллекции: '+ids.length+' / '+(ACTIVE_CREATURES.length+1);
  $('active-creature').replaceChildren(...ids.map(id=>{
    const t=creatureTemplate(id),option=document.createElement('option');option.value=id;option.textContent=t.name+' · '+t.tier+' · '+t.element;return option;
  }));
  $('active-creature').value=u.template_id;$('active-creature').disabled=sm.blocked;
  $('starter-unit').textContent=u.name+' · '+u.creature_type+' · Lv.'+u.level+' · HP '+u.max_hp+' · MP '+u.max_mp+' · Инициатива '+u.initiative;
  $('owned-creatures').replaceChildren(...ids.map(id=>{
    const t=creatureTemplate(id),btn=document.createElement('button');
    btn.type='button';btn.className='owned-unit';btn.setAttribute('aria-pressed',String(id===u.template_id));btn.disabled=sm.blocked;
    const name=document.createElement('strong'),meta=document.createElement('small');
    name.textContent=t.name;meta.textContent=t.tier+' · '+t.element+' · HP '+t.max_hp+' · MP '+t.max_mp;
    btn.append(name,meta);btn.addEventListener('click',()=>chooseCreature(id));return btn;
  }));
  $('creature-list').replaceChildren(...ACTIVE_CREATURES.map(u=>{const el=document.createElement('div');el.textContent=u.name+' · '+u.tier+' · '+u.element+' · HP '+u.max_hp+' · MP '+u.max_mp+' · '+u.magic_ability;return el;}));
  rows('van-stats',[['Fuel capacity',st.fuelCapacity],['Vision radius',st.visionRadius],['Активное существо',u.name],['Экспедиций',save.completed]]);
  $('launch').disabled=sm.blocked;
  $('upgrades').replaceChildren(...Object.entries(GAME.upgrades).map(([key,branch])=>{
    const item=offer(save,key),row=document.createElement('div'),info=document.createElement('div'),name=document.createElement('strong'),detail=document.createElement('p'),btn=document.createElement('button');
    row.className='upgrade';name.textContent=branch.label+' · L'+item.level;detail.className='muted';detail.textContent=item.next===null?'Максимальный уровень':item.value+' → '+item.next;
    btn.textContent=item.cost===null?'MAX':item.cost+' Scrap';btn.disabled=sm.blocked||item.cost===null||save.scrap<item.cost;
    btn.addEventListener('click',()=>{try{const next=purchase(manager.save,key,s=>sm.write(s));if(next){manager.save=next;camp();}}catch(e){notice(e.message);}});
    info.append(name,detail);row.append(info,btn);return row;
  }));
  $('collection').replaceChildren(...save.artifacts.map(a=>{const box=document.createElement('div'),name=document.createElement('strong'),rarity=document.createElement('small'),description=document.createElement('p');box.className='artifact';name.textContent=a.name;rarity.textContent=a.rarity;description.textContent=a.description;box.append(name,rarity,description);return box;}));
  if(!save.artifacts.length)$('collection').textContent='Пока нет найденных артефактов.';
}
function chooseCreature(id){
  try{const next=selectOwned(manager.save,id,s=>sm.write(s));if(next){manager.save=next;notice();camp();}}catch(e){notice(e.message);camp();}
}
$('active-creature').addEventListener('change',()=>chooseCreature($('active-creature').value));
function hud(){
  const e=manager.exp;$('fuel-number').textContent=e.fuel+' / '+e.fuelCapacity;$('fuel-bar').max=e.fuelCapacity;$('fuel-bar').value=Math.min(e.fuel,e.fuelCapacity);
  const overflow=e.fuel>e.fuelCapacity;
  $('fuel-number').classList.toggle('overflow',overflow);
  $('fuel-bar').classList.toggle('overflow',overflow);
  $('fuel-bar').setAttribute('aria-valuetext',e.fuel+' / '+e.fuelCapacity+(overflow?' (+'+(e.fuel-e.fuelCapacity)+' сверх номинала)':''));
  $('exp-info').textContent='SEED '+e.map.seed+' · FLOOR '+e.floor+' · '+e.map.width+' × '+e.map.height;
  rows('loot',[[e.party[0].name+' HP',e.party[0].hp+' / '+e.party[0].max_hp],['Победы',e.wins],['Новые существа',e.recruited],['Scrap',e.scrap],['Награда этажа','×'+e.map.rewardMultiplier.toFixed(2)],['Топливо найдено',e.fuelFound],['Артефакты',e.artifacts.length],['Шаги',e.steps],['Исследовано',e.previousExplored+e.fog.reduce((n,v)=>n+(v>0),0)]]);
  $('retry-save').hidden=(e.fuel>0&&!e.endReason)||e.status!=='ACTIVE';
}
function render(){hideTooltip();drawField($('field'),manager.exp);drawMinimap($('minimap'),manager.exp);hud();}
function results(r){show('results');$('reason').textContent=r.reason;rows('result-stats',[['Scrap собрано','+'+r.scrap],['Топливо найдено',r.fuelFound],['Артефакты',r.artifacts],['Исследовано клеток',r.explored],['Шаги',r.steps],['Достигнутый этаж',r.floor??1],['Победы',r.wins??0],['Новые существа',r.recruited??0],['Баланс Scrap',r.balance],['Seed',r.seed]]);}
$('launch').addEventListener('click',()=>{if(!$('exp-seed').reportValidity())return;try{notice();manager.start(Number($('exp-seed').value));show('expedition');$('message').textContent='';render();if(manager.exp.battle)showBattle();}catch(e){notice(e.message);}});
$('continue').addEventListener('click',()=>{manager.exp=null;camp();});
$('retry-save').addEventListener('click',()=>{try{const r=manager.complete();if(r){notice();results(r);}}catch(e){notice(e.message);}});
function move(dir){
  if(screen!=='expedition'||busy)return;
  hideTooltip();
  const e=manager.exp,from=e.position,floor=e.floor;
  try{
    if(!manager.move(dir)){if(e.battle){showBattle();return;}render();$('message').textContent=e.fuel>0?'Проход заблокирован.':'Топливо закончилось.';return;}
    $('message').textContent='';
    if(e.floor!==floor){render();$('message').textContent='Этаж '+e.floor+' · Scrap ×'+e.map.rewardMultiplier.toFixed(2);if(e.battle)showBattle();return;}
    busy=true;const start=performance.now();
    function frame(now){
      const t=Math.min(1,(now-start)/GAME.movementMs);
      drawField($('field'),e,{from,t});
      if(t<1){requestAnimationFrame(frame);return;}
      busy=false;
      if(e.status==='COMPLETED')results(manager.save.lastResult);else if(e.battle)showBattle();else render();
    }
    requestAnimationFrame(frame);
  }catch(error){busy=false;notice(error.message);render();}
}
function interact(){
  if(screen!=='expedition'||busy)return;
  hideTooltip();
  $('message').textContent=manager.interact()?'Дверь открыта.':'Нет обнаруженной двери перед машиной.';render();if(manager.exp.battle)showBattle();
}
function showTooltip(event){
  const e=manager.exp,canvas=$('field'),tip=$('monster-tooltip');
  if(screen!=='expedition'||busy||!e||e.battle||e.endReason){hideTooltip();return;}
  const rect=canvas.getBoundingClientRect(),width=canvas.clientWidth,height=canvas.clientHeight;
  const scale=Math.min(width/canvas.width,height/canvas.height);
  if(!(scale>0)){hideTooltip();return;}
  const px=(event.clientX-rect.left-canvas.clientLeft-(width-canvas.width*scale)/2)/scale;
  const py=(event.clientY-rect.top-canvas.clientTop-(height-canvas.height*scale)/2)/scale;
  const monster=visibleMonsterAt(e,px,py);
  if(!monster){hideTooltip();return;}
  if(hoveredMonster!==monster){
    const forecast=manager.forecast(monster);
    if(!forecast){hideTooltip();return;}
    const {enemy,player,prediction}=forecast;
    const title=document.createElement('strong'),meta=document.createElement('p'),outcome=document.createElement('div'),detail=document.createElement('div');
    title.textContent=enemy.name;meta.className='muted';meta.textContent=enemy.tier+' · '+enemy.creature_type+' · '+enemy.element+' · Lv.'+enemy.level;
    const win=prediction?.status==='VICTORY';
    outcome.className='forecast-result '+(prediction?(win?'win':'loss'):'');
    outcome.textContent=prediction?(win?'Прогноз: победа':'Прогноз: поражение'):'Исход не определён';
    detail.className='forecast-details';
    const stats=[
      ['HP / MP противника',enemy.hp+' / '+enemy.max_hp+' · '+enemy.mp+' / '+enemy.max_mp],
      ['Инициатива',enemy.initiative+' (у вас '+player.initiative+')'],
      ['Физ. урон противника',physicalDamage(enemy)],
      ['Маг. урон противника',magicDamage(enemy,player)+' (×'+elementMultiplier(enemy.element,player.element)+')'],
      ['Ваш физ. / маг. урон',physicalDamage(player)+' / '+magicDamage(player,enemy)],
      ['Ваши текущие HP / MP',player.hp+' / '+player.max_hp+' · '+player.mp+' / '+player.max_mp],
      ...(prediction?[['Раундов',prediction.rounds],['Ваш HP в конце боя',prediction.finalHP+' / '+player.max_hp],['HP после восстановления',prediction.recoveredHP+' / '+player.max_hp],['HP противника в конце',prediction.enemyHP+' / '+enemy.max_hp]]:[]),
      ['Коллекция',ownedCreatures(manager.save).includes(enemy.template_id)?'Уже есть':'Новый вид']
    ];
    for(const [k,v] of stats){const row=document.createElement('div'),label=document.createElement('span'),value=document.createElement('b');label.textContent=k;value.textContent=v;row.append(label,value);detail.append(row);}
    const note=document.createElement('p');note.className='muted';note.textContent='При текущих HP/MP и прямой встрече. Другой бой может изменить прогноз.';
    tip.replaceChildren(title,meta,outcome,detail,note);hoveredMonster=monster;
  }
  tip.hidden=false;
  const x=event.clientX+16,y=event.clientY+16;
  tip.style.left=Math.max(8,Math.min(x,window.innerWidth-tip.offsetWidth-8))+'px';
  tip.style.top=Math.max(8,Math.min(y,window.innerHeight-tip.offsetHeight-8))+'px';
}
$('field').addEventListener('pointermove',showTooltip);
$('field').addEventListener('pointerleave',hideTooltip);
window.addEventListener('scroll',hideTooltip,{passive:true});
window.addEventListener('resize',hideTooltip);
let battleTimer=null;
function fighter(id,u){
  const el=$(id),badge=document.createElement('div'),name=document.createElement('h3'),type=document.createElement('p');
  badge.className='unit-badge';badge.textContent=u.creature_type.slice(0,2).toUpperCase();
  name.textContent=u.name;type.className='unit-type';type.textContent=u.creature_type+' · '+u.element+' · '+u.tier+' · Lv.'+u.level;
  el.replaceChildren(badge,name,type);
  for(const [label,value,max,css] of [['HP',u.hp,u.max_hp,'hp-meter'],['MP',u.mp,u.max_mp,'mp-meter']]){
    const row=document.createElement('div'),k=document.createElement('span'),v=document.createElement('strong'),bar=document.createElement('progress');
    row.className='bar-label';k.textContent=label;v.textContent=value+' / '+max;row.append(k,v);
    bar.className=css;bar.max=max;bar.value=value;bar.setAttribute('aria-label',label);
    el.append(row,bar);
  }
  const details=document.createElement('p');details.className='muted';details.textContent='Инициатива '+u.initiative+' · '+u.physical_ability+' / '+u.magic_ability+' ('+u.magic_mp_cost+' MP)';el.append(details);
}
function showBattle(){
  const battle=manager.exp.battle;if(!battle)return;
  clearTimeout(battleTimer);show('battle');
  $('battle-log').replaceChildren();$('battle-summary').textContent='';$('battle-next').hidden=true;
  $('battle-state').textContent='ACTIVE';$('battle-round').textContent='Раунд 1';
  fighter('battle-player',battle.player);fighter('battle-enemy',battle.enemy);
  function tick(){
    if(screen!=='battle'||manager.exp?.battle!==battle)return;
    const event=manager.battleStep();
    if(event){
      const li=document.createElement('li');li.dataset.side=event.side;
      li.textContent='Раунд '+event.round+': '+event.attacker+' — '+event.ability+' → '+event.target+' (−'+event.damage+' HP'+(event.mpCost?', −'+event.mpCost+' MP':'')+')';
      $('battle-log').append(li);$('battle-log').scrollTop=$('battle-log').scrollHeight;
      $('battle-round').textContent='Раунд '+event.round;
      fighter('battle-player',battle.player);fighter('battle-enemy',battle.enemy);
    }
    if(battle.status==='ACTIVE'){battleTimer=setTimeout(tick,GAME.battleActionMs);return;}
    $('battle-state').textContent=battle.status;
    $('battle-summary').textContent=battle.status==='VICTORY'?'Победа. '+(ownedCreatures(manager.save).includes(battle.enemy.template_id)?'Это существо уже в коллекции.':'Новое существо будет добавлено в коллекцию.')+' Выживший восстановит 20% MaxHP и 100% MP.':'Поражение. Экспедиция завершится, собранная добыча сохранится.';
    $('battle-next').hidden=false;
  }
  battleTimer=setTimeout(tick,GAME.battleActionMs);
}
$('battle-next').addEventListener('click',()=>{
  try{
    const result=manager.finishBattle();if(!result)return;
    const e=manager.exp;
    if(e.status==='COMPLETED'){results(manager.save.lastResult);return;}
    if(e.battle){showBattle();return;}
    show('expedition');$('message').textContent=(result.captured?'В коллекцию добавлен '+result.enemy.name+'. ':'')+'Победа: HP '+e.party[0].hp+' / '+e.party[0].max_hp+', MP восстановлено.';render();
  }catch(error){notice(error.message);if(manager.exp.battle){$('battle-summary').textContent='Не удалось сохранить существо. Повторите сохранение.';$('battle-next').hidden=false;}else{show('expedition');render();}}
});
const keys={KeyW:0,ArrowUp:0,KeyD:1,ArrowRight:1,KeyS:2,ArrowDown:2,KeyA:3,ArrowLeft:3};
window.addEventListener('keydown',event=>{if(screen!=='expedition'||event.ctrlKey||event.metaKey||event.altKey)return;const key=event.code;if(Object.hasOwn(keys,key)){event.preventDefault();move(keys[key]);}else if(key==='KeyE'){event.preventDefault();interact();}});
document.querySelectorAll('[data-dir]').forEach(btn=>btn.addEventListener('click',()=>move(Number(btn.dataset.dir))));
$('interact').addEventListener('click',interact);
if(sm.warning)notice(sm.warning+' Повреждённые данные не перезаписываются автоматически.');
camp();
