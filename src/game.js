import {SaveManager} from './save-manager.js';
import {ExpeditionManager} from './expedition-manager.js';
import {GAME} from './game-config.js';
import {stats,offer,purchase} from './upgrade-manager.js';
import {drawField,drawMinimap} from './game-renderer.js';
const $=id=>document.getElementById(id);
let storage;
try{storage=window.localStorage;}catch(e){storage={getItem(){throw e},setItem(){throw e}};}
const sm=new SaveManager(storage),manager=new ExpeditionManager(sm.load(),s=>sm.write(s));
let screen='camp',busy=false;
function notice(message=''){$('notice').textContent=message;$('notice').hidden=!message;}
function show(name){screen=name;for(const id of ['camp','expedition','results'])$(id).hidden=id!==name;}
function rows(id,data){
  $(id).replaceChildren(...data.map(([label,value])=>{
    const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=label;dd.textContent=value;row.append(dt,dd);return row;
  }));
}
function camp(){
  show('camp');const save=manager.save,st=stats(save);
  $('camp-scrap').textContent=save.scrap;
  rows('van-stats',[['Fuel capacity',st.fuelCapacity],['Vision radius',st.visionRadius],['Unit capacity','—'],['Экспедиций',save.completed]]);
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
function hud(){
  const e=manager.exp;$('fuel-number').textContent=e.fuel+' / '+e.fuelCapacity;$('fuel-bar').max=e.fuelCapacity;$('fuel-bar').value=Math.min(e.fuel,e.fuelCapacity);
  const overflow=e.fuel>e.fuelCapacity;
  $('fuel-number').classList.toggle('overflow',overflow);
  $('fuel-bar').classList.toggle('overflow',overflow);
  $('fuel-bar').setAttribute('aria-valuetext',e.fuel+' / '+e.fuelCapacity+(overflow?' (+'+(e.fuel-e.fuelCapacity)+' сверх номинала)':''));
  $('exp-info').textContent='SEED '+e.map.seed+' · FLOOR '+e.floor+' · '+e.map.width+' × '+e.map.height;
  rows('loot',[['Scrap',e.scrap],['Награда этажа','×'+e.map.rewardMultiplier.toFixed(2)],['Топливо найдено',e.fuelFound],['Артефакты',e.artifacts.length],['Шаги',e.steps],['Исследовано',e.previousExplored+e.fog.reduce((n,v)=>n+(v>0),0)]]);
  $('retry-save').hidden=e.fuel>0||e.status!=='ACTIVE';
}
function render(){drawField($('field'),manager.exp);drawMinimap($('minimap'),manager.exp);hud();}
function results(r){show('results');$('reason').textContent=r.reason;rows('result-stats',[['Scrap собрано','+'+r.scrap],['Топливо найдено',r.fuelFound],['Артефакты',r.artifacts],['Исследовано клеток',r.explored],['Шаги',r.steps],['Достигнутый этаж',r.floor??1],['Баланс Scrap',r.balance],['Seed',r.seed]]);}
$('launch').addEventListener('click',()=>{if(!$('exp-seed').reportValidity())return;try{notice();manager.start(Number($('exp-seed').value));show('expedition');$('message').textContent='';render();}catch(e){notice(e.message);}});
$('continue').addEventListener('click',()=>{manager.exp=null;camp();});
$('retry-save').addEventListener('click',()=>{try{const r=manager.complete();if(r){notice();results(r);}}catch(e){notice(e.message);}});
function move(dir){
  if(screen!=='expedition'||busy)return;
  const e=manager.exp,from=e.position,floor=e.floor;
  try{
    if(!manager.move(dir)){render();$('message').textContent=e.fuel>0?'Проход заблокирован.':'Топливо закончилось.';return;}
    $('message').textContent='';
    if(e.floor!==floor){render();$('message').textContent='Этаж '+e.floor+' · Scrap ×'+e.map.rewardMultiplier.toFixed(2);return;}
    busy=true;const start=performance.now();
    function frame(now){
      const t=Math.min(1,(now-start)/GAME.movementMs);
      drawField($('field'),e,{from,t});
      if(t<1){requestAnimationFrame(frame);return;}
      busy=false;
      if(e.status==='COMPLETED')results(manager.save.lastResult);else render();
    }
    requestAnimationFrame(frame);
  }catch(error){busy=false;notice(error.message);render();}
}
function interact(){
  if(screen!=='expedition'||busy)return;
  $('message').textContent=manager.interact()?'Дверь открыта.':'Нет обнаруженной двери перед машиной.';render();
}
const keys={KeyW:0,ArrowUp:0,KeyD:1,ArrowRight:1,KeyS:2,ArrowDown:2,KeyA:3,ArrowLeft:3};
window.addEventListener('keydown',event=>{if(screen!=='expedition'||event.ctrlKey||event.metaKey||event.altKey)return;const key=event.code;if(Object.hasOwn(keys,key)){event.preventDefault();move(keys[key]);}else if(key==='KeyE'){event.preventDefault();interact();}});
document.querySelectorAll('[data-dir]').forEach(btn=>btn.addEventListener('click',()=>move(Number(btn.dataset.dir))));
$('interact').addEventListener('click',interact);
if(sm.warning)notice(sm.warning+' Повреждённые данные не перезаписываются автоматически.');
camp();
