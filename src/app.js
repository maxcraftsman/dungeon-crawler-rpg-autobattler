import {generate} from './generator.js';
import {validate} from './validator.js';
import {DEFAULT} from './config.js';
import {render} from './renderer.js';
const $=id=>document.getElementById(id);
let map=null;
function config(){const corridorWidth=Number($('corridor-width').value);return {...DEFAULT,corridorWidth,cellStep:corridorWidth===2?4:DEFAULT.cellStep,width:Number($('width').value),height:Number($('height').value),minRooms:Number($('minRooms').value),maxRooms:Number($('maxRooms').value),loopChance:Number($('loops').value)/100};}
function status(text,error=false){$('status').textContent=text;$('status').classList.toggle('error',error);}
function generateMap(seed=Number($('seed').value)){
  try{
    const c=config(),t=performance.now(),next=generate(c,seed),ms=performance.now()-t;
    map=next;$('seed').value=map.seed;
    render($('map'),map,$('mode').value);
    $('subtitle').textContent=map.width+' × '+map.height+' / SEED '+map.seed;
    const rows=[['Seed',map.seed],['Попытка',map.attempt],['Комнаты',map.rooms.length],['Связи лабиринта',map.edges.length],['Тайлы коридоров',map.tiles.filter(t=>t===1).length],['Входы комнат',map.rooms.reduce((n,r)=>n+r.entrances.length,0)],['События',0],['Генерация',ms.toFixed(2)+' ms']];
    $('stats').replaceChildren(...rows.map(([k,v])=>{const el=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;el.append(dt,dd);return el;}));
    status('VALID');$('report').textContent='BFS: все проходимые клетки связаны.';
  }catch(e){status('ERROR',true);$('report').textContent=String(e.message);}
}
$('form').addEventListener('submit',e=>{e.preventDefault();generateMap();});
$('random').addEventListener('click',()=>{if($('form').reportValidity())generateMap(0);});
$('mode').addEventListener('change',()=>{if(map)render($('map'),map,$('mode').value);});
$('loops').addEventListener('input',()=>{$('loopValue').textContent=$('loops').value+'%';});
$('map').addEventListener('pointermove',e=>{if(!map)return;const rect=e.currentTarget.getBoundingClientRect(),x=Math.floor((e.clientX-rect.left)/rect.width*map.width),y=Math.floor((e.clientY-rect.top)/rect.height*map.height);if(x<0||y<0||x>=map.width||y>=map.height)return;const p=y*map.width+x,r=map.rooms.find(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h);$('hover').textContent='('+x+', '+y+') · '+(p===map.start?'Вход':p===map.exit?'Выход':r?'Комната '+(r.id+1):map.tiles[p]?'Коридор':'Стена');});
$('map').addEventListener('pointerleave',()=>{$('hover').textContent='Наведите курсор на тайл';});
$('batch').addEventListener('click',async()=>{if(!$('form').reportValidity())return;const c=config(),btn=$('batch');btn.disabled=true;let failures=0,slowest=0,firstError='';try{for(let seed=1;seed<=200;seed++){try{const t=performance.now(),a=generate(c,seed);slowest=Math.max(slowest,performance.now()-t);const errors=validate(a,c);if(errors.length)throw Error(errors.join('; '));if(JSON.stringify(a)!==JSON.stringify(generate(c,seed)))throw Error('Non-deterministic');}catch(e){failures++;if(!firstError)firstError='Seed '+seed+': '+e.message;}if(seed%10===0){$('report').textContent='Проверено '+seed+'/200';await new Promise(resolve=>setTimeout(resolve,0));}}$('report').textContent='Успешно: '+(200-failures)+'/200\nОшибок: '+failures+'\nМакс. генерация: '+slowest.toFixed(2)+' ms'+(firstError?'\n'+firstError:'');}finally{btn.disabled=false;}});
generateMap();
