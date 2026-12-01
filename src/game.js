import {SaveManager} from './save-manager.js';
import {ExpeditionManager} from './expedition-manager.js';
import {CampaignManager,newCampaign,validCampaign,campaignParty,campaignUnit,levelFor,xpToNext,victoryXP,sectorScrapReward,sectorScrapMultiplier,enemyLevelProfile,SECTORS,SUPPLIES,supplyOffer,buySupply,fuse,routeHint,CAMPAIGN_RULES} from './campaign.js';
import {GAME} from './game-config.js';
import {selectedParty,selectedPartyIds,ownedCreatures,creatureTemplate,selectParty,ACTIVE_CREATURES} from './creatures.js';
import {stats,offer,purchase,partyCapacity,CAPACITY_UPGRADE} from './upgrade-manager.js';
import {drawField,drawMinimap,visibleMonsterAt} from './game-renderer.js';
import {physicalDamage,magicDamage} from './battle.js';
const $=id=>document.getElementById(id);
let storage;
try{storage=window.localStorage;}catch(e){storage={getItem(){throw e},setItem(){throw e}};}
const classic=new URLSearchParams(location.search).has('classic'),rules=classic?GAME:CAMPAIGN_RULES;
const sm=classic?new SaveManager(storage):new SaveManager(storage,'digital-ruins.ep.v1',s=>validCampaign(s.campaign,ownedCreatures(s)));
const loaded=sm.load(),manager=classic?new ExpeditionManager(loaded,s=>sm.write(s)):new CampaignManager(loaded.campaign?loaded:newCampaign(),s=>sm.write(s));
const levelRange=p=>p.normalMin===p.normalMax?String(p.normalMin):p.normalMin+'–'+p.normalMax;
const xpLabel=id=>{const xp=manager.save.campaign.xp[id]??0,next=xpToNext(xp);return 'EXP '+xp+(next?' · до ↑ '+next:' · MAX');};
const duration=ms=>Math.floor(ms/60000)+' мин '+Math.floor(ms/1000)%60+' сек';
const campaignOnly=['campaign-panel','campaign-supplies','fusion-panel','field-tools','battle-controls'];
for(const id of campaignOnly)$(id).hidden=classic;
if(!classic){$('seed-label').textContent='Seed новой кампании (0 — случайный)';$('campaign-mode').textContent='EP / CAMPAIGN';}
else $('campaign-mode').textContent='CLASSIC / SANDBOX';
let screen='camp',busy=false;
let appScale=1;
// Use the full available viewport. On smaller windows scale the entire layout,
// rather than hiding controls or letting the document become scrollable.
function fitViewport(){
  appScale=Math.min(1,window.innerWidth/1200,window.innerHeight/760);
  document.body.style.setProperty('--app-scale',String(appScale));
  document.body.style.setProperty('--app-width',window.innerWidth/appScale+'px');
  document.body.style.setProperty('--app-height',window.innerHeight/appScale+'px');
}
fitViewport();window.addEventListener('resize',fitViewport);
const pages={owned:0,artifacts:0,catalog:0,log:0};
const pageSizes={owned:8,artifacts:3,catalog:8,log:4};
const pageLists={owned:'owned-creatures',artifacts:'collection',catalog:'creature-list',log:'battle-log'};
function pageList(key,follow=false){
  const children=[...$(pageLists[key]).children],size=pageSizes[key],count=Math.max(1,Math.ceil(children.length/size));
  pages[key]=follow?count-1:Math.max(0,Math.min(pages[key],count-1));
  children.forEach((el,i)=>el.hidden=i<pages[key]*size||i>=(pages[key]+1)*size);
  $(key+'-page').textContent=(pages[key]+1)+' / '+count;
  $(key+'-prev').disabled=pages[key]===0;
  $(key+'-next').disabled=pages[key]===count-1;
  $(key+'-pager').hidden=count<=1;
}
for(const key of Object.keys(pages)){
  $(key+'-prev').onclick=()=>{pages[key]--;pageList(key);};
  $(key+'-next').onclick=()=>{pages[key]++;pageList(key);};
}
let campTab='workshop-panel';
function showCampTab(id){
  const buttons=[...document.querySelectorAll('[data-camp-tab]')];
  if(!buttons.some(b=>b.dataset.campTab===id&&!b.hidden))return;
  campTab=id;
  for(const btn of buttons){const active=btn.dataset.campTab===id;btn.setAttribute('aria-pressed',String(active));$(btn.dataset.campTab).hidden=!active;}
}
for(const btn of document.querySelectorAll('[data-camp-tab]')){
  btn.hidden=classic&&['campaign-supplies','fusion-panel'].includes(btn.dataset.campTab);
  btn.onclick=()=>showCampTab(btn.dataset.campTab);
}
showCampTab(campTab);
function notice(message=''){$('notice').textContent=message;$('notice').hidden=!message;}
function hideTooltip(){$('monster-tooltip').hidden=true;hoveredMonster=null;}
let hoveredMonster=null;
function show(name){hideTooltip();screen=name;for(const id of ['camp','expedition','battle','recruitment','results'])$(id).hidden=id!==name;}
function rows(id,data){
  $(id).replaceChildren(...data.map(([label,value])=>{
    const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=label;dd.textContent=value;row.append(dt,dd);return row;
  }));
}
function camp(){
  show('camp');const save=manager.save,st=stats(save);
  $('camp-scrap').textContent=save.scrap;
  const ids=ownedCreatures(save),party=classic?selectedParty(save):campaignParty(save),selected=selectedPartyIds(save),capacity=partyCapacity(save);
  $('classic-capacity').hidden=!classic;$('party-capacity-help').textContent='Выберите до '+capacity+' существ. Порядок определяет порядок целей.';
  $('owned-count').textContent='В коллекции: '+ids.length+' / '+(ACTIVE_CREATURES.length+1);
  $('active-creature').replaceChildren(...ids.map(id=>{
    const t=classic?creatureTemplate(id):campaignUnit(creatureTemplate(id),levelFor(save.campaign.xp[id]),save.campaign.fusion[id]),option=document.createElement('option');option.value=id;option.textContent=t.name+' · '+t.tier+' · '+t.element+(classic?'':' · Lv.'+t.level);option.selected=selected.includes(id);return option;
  }));
  $('active-creature').disabled=sm.blocked;
  $('starter-unit').textContent='Отряд '+party.length+' / '+capacity+': '+party.map((u,i)=>(i+1)+'. '+u.name).join(' · ');
  $('owned-creatures').replaceChildren(...ids.map(id=>{
    const t=classic?creatureTemplate(id):campaignUnit(creatureTemplate(id),levelFor(save.campaign.xp[id]),save.campaign.fusion[id]),btn=document.createElement('button');
    btn.type='button';btn.className='owned-unit';btn.setAttribute('aria-pressed',String(selected.includes(id)));btn.disabled=sm.blocked||(!selected.includes(id)&&selected.length>=capacity)||(selected.includes(id)&&selected.length===1);
    const name=document.createElement('strong'),meta=document.createElement('small');
    name.textContent=t.name;meta.textContent=t.tier+' · '+t.element+' · HP '+t.max_hp+' · MP '+t.max_mp+(classic?'':' · Lv.'+t.level+' · '+xpLabel(id));
    btn.append(name,meta);btn.addEventListener('click',()=>chooseCreature(id));return btn;
  }));
  $('creature-list').replaceChildren(...ACTIVE_CREATURES.map(u=>{const el=document.createElement('div');el.textContent=u.name+' · '+u.tier+' · '+u.element+' · HP '+u.max_hp+' · MP '+u.max_mp+' · '+u.magic_ability;return el;}));
  rows('van-stats',[['Fuel capacity',st.fuelCapacity],['Vision radius',st.visionRadius],['Состав отряда',party.length+' / '+capacity],['Экспедиций',save.completed]]);
  $('launch').disabled=sm.blocked||(!classic&&save.campaign.stage===SECTORS.length);
  if(!classic)campaignCamp();
  $('upgrades').replaceChildren(...Object.entries(classic?GAME.upgrades:{capacity:CAPACITY_UPGRADE,...GAME.upgrades}).map(([key,branch])=>{
    const item=offer(save,key),row=document.createElement('div'),info=document.createElement('div'),name=document.createElement('strong'),detail=document.createElement('p'),btn=document.createElement('button');
    row.className='upgrade';name.textContent=branch.label+' · L'+item.level;detail.className='muted';detail.textContent=item.next===null?'Максимальный уровень':item.value+' → '+item.next;
    btn.dataset.upgrade=key;btn.textContent=item.cost===null?'MAX':item.cost+' Scrap';btn.disabled=sm.blocked||item.cost===null||save.scrap<item.cost;
    btn.addEventListener('click',()=>{try{const next=purchase(manager.save,key,s=>sm.write(s));if(next){manager.save=next;camp();}}catch(e){notice(e.message);}});
    info.append(name,detail);row.append(info,btn);return row;
  }));
  $('collection').replaceChildren(...save.artifacts.map(a=>{const box=document.createElement('div'),name=document.createElement('strong'),rarity=document.createElement('small'),description=document.createElement('p');box.className='artifact';name.textContent=a.name;rarity.textContent=a.rarity;description.textContent=a.description;box.append(name,rarity,description);return box;}));
  if(!save.artifacts.length)$('collection').textContent='Пока нет найденных артефактов.';
  pageList('owned');pageList('artifacts');pageList('catalog');showCampTab(campTab);
}
function campaignCamp(){
  const save=manager.save,c=save.campaign,done=c.stage===SECTORS.length;
  $('campaign-title').textContent=done?'Кампания пройдена':(c.stage+1)+' / '+SECTORS.length+' · '+SECTORS[c.stage].name;
  $('campaign-progress').value=c.stage;$('campaign-objective').textContent=done?'Все пять стражей побеждены. Начните новый забег с другим seed или повторите этот.':'Найдите выход E, победите стража и вернитесь в лагерь. При эвакуации добыча и опыт сохраняются, сектор можно повторить.';
  if(!done){const p=enemyLevelProfile(campaignParty(save),c.stage);$('campaign-objective').textContent='Отряд Lv.'+p.partyLevel+' · Враги Lv.'+levelRange(p)+' · Страж Lv.'+p.bossLevel+' · Scrap до '+sectorScrapReward(c.stage)+' (×'+sectorScrapMultiplier(c.stage).toFixed(2)+')'+(c.stage===0&&save.creatures.length===1?'. Приручите первых союзников: следуйте к бирюзовым монстрам.':'. Найдите выход E и победите стража.');}
  $('campaign-record').textContent='Seed '+c.rootSeed+' · Экспедиции: '+save.completed+' · Время в экспедициях: '+duration(c.elapsed)+(c.best===null?'':' · Рекорд: '+duration(c.best));
  $('launch').textContent=done?'Кампания завершена':'Войти в сектор '+(c.stage+1);
  $('reset-campaign').disabled=sm.blocked;
  $('campaign-supply-items').replaceChildren(...Object.entries(SUPPLIES).map(([k,s])=>{
    const row=document.createElement('div'),label=document.createElement('span'),btn=document.createElement('button'),offer=supplyOffer(save,k);
    row.className='upgrade';label.textContent=s.name+' · '+offer.count+' / экспедицию';btn.textContent=offer.cost===null?'MAX':offer.cost+' Scrap';btn.disabled=sm.blocked||offer.cost===null||save.scrap<offer.cost;
    btn.onclick=()=>{try{const next=buySupply(manager.save,k,s=>sm.write(s));if(next){manager.save=next;camp();}}catch(e){notice(e.message);}};row.append(label,btn);return row;
  }));
  for(const id of ['fusion-core','fusion-donor']){
    const select=$(id),old=select.value;
    select.replaceChildren(...ownedCreatures(save).filter(x=>id!=='fusion-donor'||x!=='aquand').map(x=>{
      const o=document.createElement('option');o.value=x;o.textContent=creatureTemplate(x).name+' · Lv.'+levelFor(c.xp[x])+(c.fusion[x]?' · Fusion '+c.fusion[x].count:'');return o;
    }));if([...select.options].some(o=>o.value===old))select.value=old;
  }
  $('fusion-submit').disabled=sm.blocked;
}
$('reset-campaign').onclick=()=>{
  if(classic||sm.blocked||!$('exp-seed').reportValidity())return;
  if(!confirm('Начать новую кампанию? Текущий прогресс EP будет заменён.'))return;
  try{const seed=Number($('exp-seed').value),next=newCampaign(seed||undefined,manager.save.campaign.best);sm.write(next);manager.save=next;manager.exp=null;notice();camp();}catch(e){notice(e.message);}
};
$('fusion-submit').onclick=()=>{
  if(classic)return;const core=$('fusion-core').value,donor=$('fusion-donor').value;
  if(!core||!donor||core===donor){notice('Выберите два разных существа.');return;}
  if(!confirm('Поглотить '+creatureTemplate(donor).name+'? Донор исчезнет из коллекции.'))return;
  try{const next=fuse(manager.save,core,donor,s=>sm.write(s));if(!next){notice('Нужны Lv.2 ядра, свободный слот слияния и 75/150 Scrap. Aquand не может быть донором.');return;}manager.save=next;notice('Слияние завершено.');camp();}catch(e){notice(e.message);}
};
function applyParty(ids){
  try{
    const next=selectParty(manager.save,ids,s=>sm.write(s));
    if(next){manager.save=next;notice();}else notice('Выберите от 1 до '+partyCapacity(manager.save)+' разных существ из коллекции.');
    camp();
  }catch(e){notice(e.message);camp();}
}
function chooseCreature(id){
  const ids=selectedPartyIds(manager.save);
  applyParty(ids.includes(id)?ids.filter(x=>x!==id):[...ids,id]);
}
$('active-creature').addEventListener('change',()=>{
  const selected=[...$('active-creature').selectedOptions].map(o=>o.value);
  const old=selectedPartyIds(manager.save);
  applyParty([...old.filter(id=>selected.includes(id)),...selected.filter(id=>!old.includes(id))]);
});
function renderPartyHud(party){
  $('exp-party').replaceChildren(...party.map(u=>{
    const row=document.createElement('div'),name=document.createElement('strong'),meta=document.createElement('small'),hp=document.createElement('progress');
    row.className='party-hud-unit'+(u.hp===0?' defeated':'');name.textContent=u.name+' · '+u.tier+' · '+u.element+(classic?'':' · Lv.'+u.level);meta.textContent='HP '+u.hp+'/'+u.max_hp+' · MP '+u.mp+'/'+u.max_mp+(classic?'':' · '+xpLabel(u.template_id));
    hp.className='hp-meter';hp.max=u.max_hp;hp.value=u.hp;hp.setAttribute('aria-label','HP '+u.name);row.append(name,meta,hp);return row;
  }));
}
function hud(){
  const e=manager.exp;$('fuel-number').textContent=e.fuel+' / '+e.fuelCapacity;$('fuel-bar').max=e.fuelCapacity;$('fuel-bar').value=Math.min(e.fuel,e.fuelCapacity);
  const overflow=e.fuel>e.fuelCapacity;
  $('fuel-number').classList.toggle('overflow',overflow);
  $('fuel-bar').classList.toggle('overflow',overflow);
  $('fuel-bar').setAttribute('aria-valuetext',e.fuel+' / '+e.fuelCapacity+(overflow?' (+'+(e.fuel-e.fuelCapacity)+' сверх номинала)':''));
  $('exp-info').textContent='SEED '+e.map.seed+(classic?' · FLOOR '+e.floor:' · Враги Lv.'+levelRange(e.enemyLevels)+' · Страж Lv.'+e.enemyLevels.bossLevel)+' · '+e.map.width+' × '+e.map.height;
  renderPartyHud(e.party);
  rows('loot',[['Отряд',e.party.filter(u=>u.hp>0).length+' живых / '+e.party.length+' · макс. '+(e.unitCapacity??6)],['Победы',e.wins],['Новые существа',e.recruited],['Scrap',e.scrap],['Награда этажа','×'+e.map.rewardMultiplier.toFixed(2)],['Топливо найдено',e.fuelFound],['Артефакты',e.artifacts.length],['Шаги',e.steps],['Исследовано',e.previousExplored+e.fog.reduce((n,v)=>n+(v>0),0)]]);
  $('retry-save').hidden=(e.fuel>0&&!e.endReason)||e.status!=='ACTIVE';
  if(!classic){const target=manager.trainingTarget(),hint=routeHint(e.map,e.position,target?.pos??e.map.exit);$('field-tools-info').textContent='Сектор '+(e.campaignStage+1)+' / '+SECTORS.length+' · '+SECTORS[e.campaignStage].name+(target?' · Союзник: ':' · Выход: ')+(hint?(['↑','→','↓','←'][hint.direction]??'здесь')+' / '+hint.steps+' шагов':'нет маршрута')+' · Защита: '+e.shields+' · Приманки: '+e.gifts;$('repair').textContent='Ремонт ('+e.medkits+')';$('repair').disabled=e.medkits<=0||!e.party.some(u=>u.hp<u.max_hp)||!!e.endReason;$('retreat').disabled=!!e.endReason;}
}
function render(){hideTooltip();drawField($('field'),manager.exp);drawMinimap($('minimap'),manager.exp);hud();}
function results(r){
  show('results');$('reason').textContent=r.reason;$('results-title').textContent=r.won?'Кампания завершена — победа':(!classic&&r.stage>manager.exp.campaignStage?'Сектор очищен':'Экспедиция завершена');
  const data=[['Scrap собрано','+'+r.scrap],['Топливо найдено',r.fuelFound],['Артефакты',r.artifacts],['Исследовано клеток',r.explored],['Шаги',r.steps],['Победы',r.wins??0],['Новые существа',r.recruited??0],['Баланс Scrap',r.balance],['Seed сектора',r.seed]];
  if(classic)data.splice(5,0,['Достигнутый этаж',r.floor??1]);
  else {const c=manager.save.campaign;data.push(['Кампания',c.stage+' / '+SECTORS.length],['Общее время экспедиций',duration(c.elapsed)],['Всего боёв выиграно',c.wins],['Всего шагов',c.steps],['Коллекция',manager.save.creatures.length+' / '+(ACTIVE_CREATURES.length+1)],['Seed кампании',c.rootSeed]);if(r.won)data.push(['Лучшее время',duration(c.best)]);}
  $('continue').textContent=r.won?'В лагерь / новая игра':'Продолжить в лагерь';rows('result-stats',data);
}
$('launch').addEventListener('click',()=>{if(!$('exp-seed').reportValidity())return;try{notice();if(classic)manager.start(Number($('exp-seed').value));else{sm.write(manager.save);manager.start();}show('expedition');$('message').textContent='';render();if(manager.exp.battle)showBattle();}catch(e){notice(e.message);}});
$('continue').addEventListener('click',()=>{manager.exp=null;camp();});
$('retry-save').addEventListener('click',()=>{try{const r=manager.complete();if(r){notice();results(r);}}catch(e){notice(e.message);}});
$('repair').onclick=()=>{if(!classic&&screen==='expedition'&&!busy&&manager.repair()){ $('message').textContent='Отряд восстановлен.';render();}};
$('retreat').onclick=()=>{if(classic||screen!=='expedition'||busy)return;if(!confirm('Вернуться в лагерь с добычей? Сектор не будет очищен.'))return;try{const result=manager.retreat();if(result)results(result);}catch(e){notice(e.message);render();}};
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
      const t=Math.min(1,(now-start)/rules.movementMs);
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
  const px=((event.clientX-rect.left)/appScale-canvas.clientLeft-(width-canvas.width*scale)/2)/scale;
  const py=((event.clientY-rect.top)/appScale-canvas.clientTop-(height-canvas.height*scale)/2)/scale;
  const monster=visibleMonsterAt(e,px,py);
  if(!monster){hideTooltip();return;}
  if(hoveredMonster!==monster){
    const forecast=manager.forecast(monster);
    if(!forecast){hideTooltip();return;}
    const {enemies,players,prediction}=forecast;
    const title=document.createElement('strong'),meta=document.createElement('p'),outcome=document.createElement('div'),detail=document.createElement('div');
    title.textContent=monster.boss?'Страж сектора · '+enemies[0].name:monster.training?'Кандидат в отряд · '+enemies[0].name:enemies.length===1?enemies[0].name:'Группа противников · '+enemies.length;
    meta.className='muted';meta.textContent='Ваш отряд: '+players.filter(u=>u.hp>0).length+' / '+players.length+' · Противники: '+enemies.length;
    const win=prediction?.status==='VICTORY';
    outcome.className='forecast-result '+(prediction?(win?'win':'loss'):'');
    outcome.textContent=prediction?(win?'Прогноз: победа':'Прогноз: поражение'):'Исход не определён';
    detail.className='forecast-details';
    const stats=[];
    for(const enemy of enemies){
      const target=players.find(u=>u.hp>0);
      stats.push([enemy.name+' · Lv.'+enemy.level+' · '+enemy.tier+' · '+enemy.element,'HP '+enemy.hp+'/'+enemy.max_hp+' · MP '+enemy.mp+'/'+enemy.max_mp+' · INIT '+enemy.initiative+(target?' · ATK '+physicalDamage(enemy)+'/'+magicDamage(enemy,target):'')]);
    }
    if(prediction){
      stats.push(['Раундов',prediction.rounds],['Выжившие',prediction.players.filter(u=>u.hp>0).length+' / '+players.length]);
      for(let i=0;i<players.length;i++){
        const u=players[i],after=prediction.players[i],end=prediction.finalPlayers[i];
        stats.push([u.name+' HP: сейчас → конец → реген.',u.hp+' → '+end.hp+' → '+after.hp+' / '+u.max_hp]);
      }
    }
    const newIds=[...new Set(enemies.map(u=>u.template_id))].filter(id=>!ownedCreatures(manager.save).includes(id));
    stats.push([classic?'Новых видов при победе':'Новых видов (A/S требуют приманку)',monster.boss?0:newIds.length],['Свободных мест в отряде',(e.unitCapacity??6)-players.length]);
    for(const [k,v] of stats){const row=document.createElement('div'),label=document.createElement('span'),value=document.createElement('b');label.textContent=k;value.textContent=v;row.append(label,value);detail.append(row);}
    const note=document.createElement('p');note.className='muted';note.textContent='При текущих HP/MP и автоматической тактике. Ручные команды или другой бой изменят прогноз.';
    tip.replaceChildren(title,meta,outcome,detail,note);hoveredMonster=monster;
  }
  tip.hidden=false;
  const x=event.clientX/appScale+16,y=event.clientY/appScale+16;
  tip.style.left=Math.max(8,Math.min(x,window.innerWidth/appScale-tip.offsetWidth-8))+'px';
  tip.style.top=Math.max(8,Math.min(y,window.innerHeight/appScale-tip.offsetHeight-8))+'px';
}
$('field').addEventListener('pointermove',showTooltip);
$('field').addEventListener('pointerleave',hideTooltip);
window.addEventListener('scroll',hideTooltip,{passive:true});
window.addEventListener('resize',hideTooltip);
let battleTimer=null,battleTick=null,paused=false,fast=false;
$('battle-tactic').onchange=()=>{if(manager.exp?.battle)manager.exp.battle.policy=$('battle-tactic').value;};
$('battle-pause').onclick=()=>{paused=!paused;$('battle-pause').textContent=paused?'Автобой':'Пауза';$('battle-step').disabled=!paused;clearTimeout(battleTimer);if(!paused&&battleTick)battleTick();};
$('battle-step').onclick=()=>{if(paused&&battleTick)battleTick();};
$('battle-speed').onclick=()=>{fast=!fast;$('battle-speed').textContent=fast?'Скорость ×4':'Скорость ×1';};
$('battle-gift').onclick=()=>{if(!classic&&manager.gift()){$('battle-gift').textContent='Приманка использована';$('battle-gift').disabled=true;}};
function fighter(u){
  const el=document.createElement('article');el.className='fighter-unit'+(u.hp===0?' defeated':'');
  const badge=document.createElement('div'),name=document.createElement('h3'),type=document.createElement('p');
  badge.className='unit-badge';badge.textContent=u.creature_type.slice(0,2).toUpperCase();
  name.textContent=u.name;type.className='unit-type';type.textContent=u.creature_type+' · '+u.element+' · '+u.tier+' · Lv.'+u.level;
  el.replaceChildren(badge,name,type);
  for(const [label,value,max,css] of [['HP',u.hp,u.max_hp,'hp-meter'],['MP',u.mp,u.max_mp,'mp-meter']]){
    const row=document.createElement('div'),k=document.createElement('span'),v=document.createElement('strong'),bar=document.createElement('progress');
    row.className='bar-label';k.textContent=label;v.textContent=value+' / '+max;row.append(k,v);
    bar.className=css;bar.max=max;bar.value=value;bar.setAttribute('aria-label',label);
    el.append(row,bar);
  }
  const details=document.createElement('p');details.className='muted';details.textContent='Инициатива '+u.initiative+' · '+u.physical_ability+' / '+u.magic_ability+' ('+u.magic_mp_cost+' MP)'+(u.inheritedSpell?' · Наследие: '+u.inheritedSpell.ability:'');el.append(details);return el;
}
function renderBattleTeams(battle){
  for(const [id,team] of [['battle-player',battle.players],['battle-enemy',battle.enemies]]){
    const title=document.createElement('h2');title.textContent=(id==='battle-player'?'Ваш отряд':'Противники')+' · '+team.filter(u=>u.hp>0).length+'/'+team.length;
    $(id).replaceChildren(title,...team.map(fighter));
  }
}
function showBattle(){
  const battle=manager.exp.battle;if(!battle)return;
  clearTimeout(battleTimer);show('battle');paused=false;$('battle-pause').textContent='Пауза';$('battle-step').disabled=true;$('battle-tactic').value='auto';$('battle-gift').disabled=classic||manager.exp.gifts<=0||manager.exp.encounter.boss;$('battle-gift').textContent='Приманка ('+(manager.exp.gifts??0)+')';
  $('battle-log').replaceChildren();pages.log=0;pageList('log');$('battle-summary').textContent='';$('battle-next').hidden=true;
  $('battle-state').textContent='ACTIVE';$('battle-round').textContent='Раунд 1';
  renderBattleTeams(battle);
  function tick(){
    if(screen!=='battle'||manager.exp?.battle!==battle)return;
    const event=manager.battleStep();
    if(event){
      const li=document.createElement('li');li.dataset.side=event.side;
      li.textContent='Раунд '+event.round+': '+event.attacker+' — '+event.ability+' → '+event.target+' (−'+event.damage+' HP'+(event.mpCost?', −'+event.mpCost+' MP':'')+')';
      const wasLatest=pages.log===Math.max(0,Math.ceil($('battle-log').children.length/pageSizes.log)-1);
      $('battle-log').append(li);pageList('log',wasLatest);
      $('battle-round').textContent='Раунд '+event.round;
      renderBattleTeams(battle);
    }
    if(battle.status==='ACTIVE'){if(!paused)battleTimer=setTimeout(tick,fast?40:rules.battleActionMs);return;}
    battleTick=null;$('battle-gift').disabled=true;$('battle-step').disabled=true;
    $('battle-state').textContent=battle.status;
    $('battle-summary').textContent=battle.status==='VICTORY'?(classic?'Победа. Новые виды пополнят коллекцию и свободные места отряда.':(manager.exp.encounter.boss?'Страж повержен. ':'Победа. ')+'+'+victoryXP(battle.enemies)+' EXP каждому выжившему · +'+sectorScrapReward(manager.exp.campaignStage)+' Scrap.')+' Выжившие восстановят 20% MaxHP и 100% MP.':'Поражение. Экспедиция завершится, собранная добыча сохранится.';
    $('battle-next').hidden=false;
  }
  battleTick=tick;
  const rare=!classic&&!manager.exp.encounter.boss&&manager.exp.gifts>0&&battle.enemies.some(u=>['A','S'].includes(u.tier)&&!ownedCreatures(manager.save).includes(u.template_id));
  if(rare){paused=true;$('battle-pause').textContent='Автобой';$('battle-step').disabled=false;$('battle-summary').textContent='Редкий вид! Используйте приманку до победы, затем возобновите бой.';}
  else battleTimer=setTimeout(tick,classic?rules.battleActionMs:450);
}
function resumeAfterRecruit(message){
  const e=manager.exp;
  if(e.pendingRecruits?.length){showRecruitment();return;}
  if(e.battle){showBattle();return;}
  show('expedition');$('message').textContent=message;render();
}
function showRecruitment(){
  const e=manager.exp,id=e.pendingRecruits[0],c=manager.save.campaign,unit=campaignUnit(creatureTemplate(id),levelFor(c.xp[id]),c.fusion[id]);
  show('recruitment');
  $('recruit-info').textContent='Вместимость машины: '+e.party.length+' / '+e.unitCapacity+' · Кандидатов: '+e.pendingRecruits.length;
  const describe=u=>u.tier+' · '+u.element+' · Lv.'+u.level+' · HP '+u.hp+'/'+u.max_hp+' · MP '+u.mp+'/'+u.max_mp+' · INIT '+u.initiative+' · ATK '+physicalDamage(u);
  $('recruit-candidate').replaceChildren();
  const name=document.createElement('strong'),meta=document.createElement('p');name.textContent=unit.name;meta.textContent=describe(unit);$('recruit-candidate').append(name,meta);
  const choose=replaceId=>{try{if(manager.resolveRecruit(id,replaceId)){notice();resumeAfterRecruit(replaceId?'В отряд принят '+unit.name+'.':'Существо сохранено в коллекции.');}}catch(error){notice(error.message);}};
  $('recruit-slots').replaceChildren(...e.party.map((u,i)=>{
    const btn=document.createElement('button'),title=document.createElement('strong'),detail=document.createElement('small');
    btn.className='recruit-slot';title.textContent=(i+1)+'. '+u.name;detail.textContent=describe(u);btn.append(title,detail);btn.onclick=()=>choose(u.template_id);return btn;
  }));
  $('recruit-skip').onclick=()=>choose(null);$('recruit-skip').focus({preventScroll:true});
}
$('battle-next').addEventListener('click',()=>{
  try{
    const result=manager.finishBattle();if(!result)return;
    const e=manager.exp;
    if(e.status==='COMPLETED'){results(manager.save.lastResult);return;}
    resumeAfterRecruit('Победа. '+(!classic?'+'+result.earnedXP+' EXP. '+result.levelUps.map(u=>u.name+' Lv.'+u.from+'→'+u.to+'.').join(' ')+' ':'')+(result.capturedIds.length?'Новых видов: '+result.capturedIds.length+'. ':'')+(result.joined.length?'В отряд: '+result.joined.map(id=>creatureTemplate(id).name).join(', ')+'. ':'')+'HP/MP выживших восстановлены.');
  }catch(error){notice(error.message);if(manager.exp.battle){$('battle-summary').textContent='Не удалось сохранить существо. Повторите сохранение.';$('battle-next').hidden=false;}else{show('expedition');render();}}
});
const keys={KeyW:0,ArrowUp:0,KeyD:1,ArrowRight:1,KeyS:2,ArrowDown:2,KeyA:3,ArrowLeft:3};
window.addEventListener('keydown',event=>{if(screen!=='expedition'||event.ctrlKey||event.metaKey||event.altKey)return;const key=event.code;if(Object.hasOwn(keys,key)){event.preventDefault();move(keys[key]);}else if(key==='KeyE'){event.preventDefault();interact();}});
document.querySelectorAll('[data-dir]').forEach(btn=>btn.addEventListener('click',()=>move(Number(btn.dataset.dir))));
$('interact').addEventListener('click',interact);
if(sm.warning)notice(sm.warning+' Повреждённые данные не перезаписываются автоматически.');
else if(!classic&&(!loaded.campaign||loaded.campaign.xpVersion!==2)){try{sm.write(manager.save);}catch(e){notice(e.message);}}
camp();
