import assert from 'node:assert/strict';
import {spawn,spawnSync} from 'node:child_process';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from 'node:net';
import {once} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';

const candidates=[process.env.CHROME_BIN,'google-chrome','chromium','chromium-browser'].filter(Boolean);
const chrome=candidates.find(bin=>spawnSync(bin,['--version'],{stdio:'ignore'}).status===0);
assert.ok(chrome,'Chrome or Chromium is required; set CHROME_BIN');
const probe=createServer();probe.listen(0,'127.0.0.1');await once(probe,'listening');
const port=probe.address().port;await new Promise(r=>probe.close(r));
const base='http://127.0.0.1:'+port,dir=await mkdtemp(join(tmpdir(),'ruins-smoke-'));
const server=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:String(port)},stdio:'ignore'});
let browser,socket;let chromeLog='';
async function until(fn,label,ms=12000){
  const deadline=Date.now()+ms;let last;
  while(Date.now()<deadline){try{if(await fn())return;}catch(e){last=e;}await delay(60);}
  throw Error('Timed out: '+label+(last?' / '+last.message:''));
}
try{
  await until(async()=> (await fetch(base)).ok,'HTTP startup');
  browser=spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:['ignore','ignore','pipe']});
  browser.stderr.on('data',chunk=>{chromeLog=(chromeLog+chunk.toString()).slice(-4000);});
  let id=0,pending=new Map(),exceptions=[],endpoint;
  await until(async()=>{
    if(browser.exitCode!==null)throw Error('Chrome exited: '+browser.exitCode+' '+chromeLog);
    const [port,path]=(await readFile(join(dir,'DevToolsActivePort'),'utf8')).trim().split(/\r?\n/);
    if(!port||!path)return false;
    endpoint='ws://127.0.0.1:'+port+path;return true;
  },'Chrome DevTools startup',30000);
  socket=new WebSocket(endpoint);
  await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('WebSocket startup timeout: '+chromeLog)),20000);
    socket.addEventListener('open',()=>{clearTimeout(timer);resolve();},{once:true});
    socket.addEventListener('error',()=>{clearTimeout(timer);reject(Error('Chrome DevTools connection failed: '+chromeLog));},{once:true});
  });
  socket.addEventListener('message',event=>{
    const msg=JSON.parse(event.data);
    if(msg.method==='Runtime.exceptionThrown')exceptions.push(msg.params.exceptionDetails.text);
    const waiter=pending.get(msg.id);
    if(waiter){pending.delete(msg.id);clearTimeout(waiter.timer);msg.error?waiter.reject(Error(msg.error.message)):waiter.resolve(msg.result);}
  });
  const send=(method,params={},sessionId)=>new Promise((resolve,reject)=>{
    const n=++id,timer=setTimeout(()=>{pending.delete(n);reject(Error('CDP timeout: '+method+' '+chromeLog));},20000);
    pending.set(n,{resolve,reject,timer});
    socket.send(JSON.stringify({id:n,method,params,...(sessionId?{sessionId}:{})}));
  });
  const {targetId}=await send('Target.createTarget',{url:'about:blank'});
  const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
  await send('Runtime.enable',{},sessionId);
  async function evaluate(expression){
    const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true},sessionId);
    if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);
    return r.result.value;
  }
  await send('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false},sessionId);
  async function fitCheck(label){
    const failure=await evaluate(`(()=>{const root=document.documentElement,w=innerWidth,h=innerHeight;
      if(root.scrollWidth>w+2||root.scrollHeight>h+2||scrollX||scrollY)return 'document overflow '+root.scrollWidth+'x'+root.scrollHeight+' / '+w+'x'+h;
      const targets=document.querySelectorAll('body>header,body>footer,.screen,.panel,.camp-tab-panel,.stage,#field,#minimap,button,input,select,.fighter-unit,.party-hud-unit,.owned-unit,#battle-summary,#battle-log li');
      for(const el of targets){if(!el.getClientRects().length)continue;const r=el.getBoundingClientRect();
        if(r.left<-2||r.top<-2||r.right>w+2||r.bottom>h+2)return (el.id||el.className||el.tagName)+' out of viewport '+JSON.stringify({x:r.x,y:r.y,right:r.right,bottom:r.bottom,w,h});
      }return null;})()`);
    assert.equal(failure,null,label+': '+failure);
  }
  async function fitSizes(label){
    for(const [width,height] of [[1366,768],[1280,720],[1024,600],[1920,1080],[390,844]]){
      await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false},sessionId);
      await delay(80);await fitCheck(label+' '+width+'x'+height);
    }
    await send('Emulation.setDeviceMetricsOverride',{width:1366,height:768,deviceScaleFactor:1,mobile:false},sessionId);await delay(80);
  }
  await send('Page.navigate',{url:base+'/?classic=1'},sessionId);
  await until(()=>evaluate("document.querySelector('#camp-scrap')?.textContent==='0' && document.querySelectorAll('#upgrades button').length===2"),'camp');
  await evaluate("document.querySelector('#exp-seed').value='123';document.querySelector('#launch').click();true");
  await until(()=>evaluate("!document.querySelector('#expedition').hidden && document.querySelector('#fuel-number').textContent==='200 / 200'"),'expedition');
  assert.ok(await evaluate("new Set(document.querySelector('#field').getContext('2d').getImageData(0,0,768,768).data).size>10"));
  assert.ok(await evaluate("new Set(document.querySelector('#minimap').getContext('2d').getImageData(0,0,200,200).data).size>4"));
  const key=await evaluate("(async()=>{const {createFloor}=await import('/src/event-placer.js');const {destination}=await import('/src/movement.js');const m=createFloor(123);return ['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].find((k,i)=>destination(m,m.start,i)!==null);})()");
  await evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{code:"+JSON.stringify(key)+",bubbles:true}));true");
  await until(()=>evaluate("document.querySelector('#fuel-number').textContent==='199 / 200'"),'first movement');
  assert.equal(await evaluate("document.querySelector('#notice').hidden"),true);
  // Walk a real route on the generated map until the first adjacent monster.
  const path=await evaluate(`(async()=>{
    const {createFloor}=await import('/src/event-placer.js');
    const {destination}=await import('/src/movement.js');
    const m=createFloor(123),keys=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'];
    const first=keys.indexOf(${JSON.stringify(key)});
    const start=destination(m,m.start,first),monsters=new Set(m.objects.filter(o=>o.type==='MONSTER').map(o=>o.pos));
    const q=[start],prev=new Map([[start,null]]);
    let target=null;
    for(let i=0;i<q.length;i++){
      const p=q[i],neighbors=keys.map((_,d)=>destination(m,p,d));
      if(neighbors.some(n=>monsters.has(n))){target=p;break;}
      for(let d=0;d<4;d++){
        const n=neighbors[d];if(n===null||n===m.exit||monsters.has(n)||prev.has(n))continue;
        prev.set(n,{p,d});q.push(n);
      }
    }
    if(target===null)throw Error('No reachable monster');
    const route=[];for(let p=target;prev.get(p);p=prev.get(p).p)route.unshift(keys[prev.get(p).d]);
    return route;
  })()`);
  assert.ok(path.length<180,'Encounter must be reachable within starting fuel');
  for(const key of path){
    if(await evaluate("!document.querySelector('#battle').hidden"))break;
    await evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{code:"+JSON.stringify(key)+",bubbles:true}));true");
    await delay(240);
  }
  await until(()=>evaluate("!document.querySelector('#battle').hidden && document.querySelector('#battle-player h3')?.textContent==='Aquand' && document.querySelector('#battle-enemy h3')?.textContent"),'adjacent battle');
  await until(()=>evaluate("document.querySelector('#battle-log li')!==null"),'battle action');
  await until(()=>evaluate("!document.querySelector('#battle-next').hidden"),'battle resolution',20000);
  await fitSizes('classic battle');
  // Stress the exact six-versus-six card geometry without modifying battle state.
  await evaluate("for(const id of ['battle-player','battle-enemy']){const team=document.getElementById(id),unit=team.querySelector('.fighter-unit');for(let i=1;i<6;i++){const clone=unit.cloneNode(true);clone.dataset.layoutFixture='true';clone.querySelector('h3').textContent='Нуль-архонт';clone.querySelector('.muted').textContent='Инициатива 12 · Дробящий удар / Спектральный импульс (10 MP) · Наследие: Терновая ярость';team.append(clone);}}true");
  await fitSizes('six-versus-six battle layout');
  await evaluate("document.querySelectorAll('[data-layout-fixture]').forEach(x=>x.remove());true");
  assert.ok(await evaluate("['VICTORY','DEFEAT'].includes(document.querySelector('#battle-state').textContent)"));
  await evaluate("document.querySelector('#battle-next').click();true");
  await until(()=>evaluate("!document.querySelector('#expedition').hidden || !document.querySelector('#results').hidden || !document.querySelector('#battle').hidden"),'post battle');
  assert.equal(await evaluate("document.querySelector('#notice').hidden"),true);
  // Find a short real route to a winning encounter with a visible preview before adjacency.
  const scenario=await evaluate(`(async()=>{
    const {ExpeditionManager}=await import('/src/expedition-manager.js');
    const {freshSave}=await import('/src/save-manager.js');
    const {destination}=await import('/src/movement.js');
    const {cameraOrigin,TILE}=await import('/src/game-renderer.js');
    const keys=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'];
    let best=null;
    for(let seed=1;seed<=60;seed++){
      const m=new ExpeditionManager(freshSave(),()=>{}),e=m.start(seed);
      const q=[e.position],prev=new Map([[e.position,null]]);
      for(let i=0;i<q.length;i++){
        const p=q[i],neighbors=keys.map((_,d)=>destination(e.map,p,d));
        if(neighbors.some(n=>e.map.objects.some(o=>o.type==='MONSTER'&&o.pos===n))){
          const dirs=[];for(let p2=p;prev.get(p2);p2=prev.get(p2).p)dirs.unshift(prev.get(p2).d);
          if(dirs.length>30||best&&dirs.length>=best.dirs.length)break;
          let preview=null;
          for(let index=0;index<dirs.length;index++){
            const origin=cameraOrigin(e.map,e.position);
            for(const monster of e.map.objects.filter(o=>o.type==='MONSTER'&&e.fog[o.pos]===2)){
              const forecast=m.forecast(monster);
              if(forecast?.prediction?.status!=='VICTORY')continue;
              const x=(monster.pos%e.map.width-origin.x+.5)*TILE,y=(Math.floor(monster.pos/e.map.width)-origin.y+.5)*TILE;
              if(x>0&&y>0&&x<768&&y<768)preview={index,x,y,id:monster.creature.template_id};
            }
            m.move(dirs[index]);
            if(e.battle)break;
          }
          if(e.battle&&preview?.id===e.battle.enemy.template_id){
            while(e.battle.status==='ACTIVE')m.battleStep();
            if(e.battle.status==='VICTORY')best={seed,dirs:dirs.map(d=>keys[d]),preview,id:e.battle.enemy.template_id};
          }
          break;
        }
        for(let d=0;d<4;d++){
          const n=neighbors[d];if(n===null||n===e.map.exit||prev.has(n))continue;
          prev.set(n,{p,d});q.push(n);
        }
      }
      if(best?.dirs.length<=5)break;
    }
    return best;
  })()`);
  assert.ok(scenario,'A winning encounter with a preview must exist');
  await evaluate("localStorage.clear();true");
  await send('Page.navigate',{url:base+'/?classic=1'},sessionId);
  await until(()=>evaluate("document.querySelector('#active-creature')?.options.length===1"),'starter collection');
  await evaluate("document.querySelector('#exp-seed').value="+JSON.stringify(String(scenario.seed))+";document.querySelector('#launch').click();true");
  await until(()=>evaluate("!document.querySelector('#expedition').hidden"),'capture expedition');
  for(let i=0;i<scenario.dirs.length;i++){
    if(i===scenario.preview.index){
      const xy=scenario.preview;
      await evaluate(`(()=>{const c=document.querySelector('#field'),r=c.getBoundingClientRect(),s=Math.min(c.clientWidth/c.width,c.clientHeight/c.height);
        c.dispatchEvent(new PointerEvent('pointermove',{clientX:r.left+c.clientLeft+(c.clientWidth-c.width*s)/2+${xy.x}*s,clientY:r.top+c.clientTop+(c.clientHeight-c.height*s)/2+${xy.y}*s}));return true;})()`);
      assert.ok(await evaluate("!document.querySelector('#monster-tooltip').hidden&&document.querySelector('#monster-tooltip').textContent.includes('Прогноз: победа')"));
    }
    await evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{code:"+JSON.stringify(scenario.dirs[i])+",bubbles:true}));true");
    await delay(240);
  }
  await until(()=>evaluate("!document.querySelector('#battle-next').hidden"),'winning battle',20000);
  assert.equal(await evaluate("document.querySelector('#battle-state').textContent"),'VICTORY');
  await evaluate("document.querySelector('#battle-next').click();true");
  assert.ok(await evaluate("JSON.parse(localStorage.getItem('digital-ruins.save.v1')).creatures.includes("+JSON.stringify(scenario.id)+")"));
  assert.ok(await evaluate("(!document.querySelector('#expedition').hidden && document.querySelectorAll('#exp-party .party-hud-unit').length===2)||(!document.querySelector('#battle').hidden && document.querySelectorAll('#battle-player .fighter-unit').length===2)"));
  await send('Page.navigate',{url:base+'/?classic=1'},sessionId);
  await until(()=>evaluate("document.querySelector('#active-creature')?.options.length===2"),'captured collection reload');
  await evaluate("document.querySelector('#active-creature').value="+JSON.stringify(scenario.id)+";document.querySelector('#active-creature').dispatchEvent(new Event('change'));true");
  assert.equal(await evaluate("JSON.parse(localStorage.getItem('digital-ruins.save.v1')).selectedCreature"),scenario.id);
  await send('Page.navigate',{url:base+'/?classic=1'},sessionId);
  await until(()=>evaluate("document.querySelector('#active-creature')?.value==="+JSON.stringify(scenario.id)),'saved selection');
  await evaluate("Array.from(document.querySelectorAll('#active-creature option')).forEach(o=>o.selected=true);document.querySelector('#active-creature').dispatchEvent(new Event('change'));true");
  assert.equal(await evaluate("JSON.parse(localStorage.getItem('digital-ruins.save.v1')).selectedParty.length"),2);
  await send('Page.navigate',{url:base+'/?classic=1'},sessionId);
  await until(()=>evaluate("document.querySelector('#active-creature')?.selectedOptions.length===2"),'saved two-creature party');
  await evaluate("document.querySelector('#exp-seed').value='123';document.querySelector('#launch').click();true");
  await until(()=>evaluate("!document.querySelector('#expedition').hidden && document.querySelectorAll('#exp-party .party-hud-unit').length===2"),'two-member expedition');
  await send('Page.navigate',{url:base+'/lab.html'},sessionId);
  await until(()=>evaluate("document.querySelector('#status')?.textContent==='VALID'"),'debug lab');
  await evaluate("document.querySelector('#seed').value='123';document.querySelector('#corridor-width').value='2';document.querySelector('#form').requestSubmit();true");
  await until(()=>evaluate("document.querySelector('#status')?.textContent==='VALID' && document.querySelector('#subtitle').textContent.includes('123')"),'wide corridor lab');
  await send('Page.navigate',{url:base},sessionId);
  await until(()=>evaluate("!document.querySelector('#campaign-panel').hidden && document.querySelectorAll('#active-creature option').length===1"),'EP campaign camp');
  assert.ok(await evaluate("document.querySelector('#starter-unit').textContent.includes('1 / 1') && document.querySelector('#starter-unit').textContent.includes('Cryocore')"));
  for(const tab of ['workshop-panel','campaign-supplies','fusion-panel','artifacts-panel','catalog-panel']){
    await evaluate("document.querySelector('[data-camp-tab="+tab+"]').click();true");await fitSizes('EP camp '+tab);
  }
  await evaluate("document.querySelector('#catalog-next').click();true");
  assert.equal(await evaluate("document.querySelector('#catalog-page').textContent"),'2 / 7');
  assert.equal(await evaluate("document.querySelectorAll('#creature-list > :not([hidden])').length"),8);
  await evaluate("document.querySelector('#launch').click();true");
  await until(()=>evaluate("!document.querySelector('#expedition').hidden && document.querySelector('#field-tools-info').textContent.includes('Сектор 1 / 5')"),'EP campaign expedition');
  assert.ok(await evaluate("JSON.parse(localStorage.getItem('digital-ruins.ep.v1')).campaign.stage===0"));
  await fitSizes('EP expedition');
  await evaluate("window.confirm=()=>true;document.querySelector('#retreat').click();true");
  await until(()=>evaluate("!document.querySelector('#results').hidden"),'EP extraction results');
  await fitSizes('EP results');
  // Fill the one starting slot with the S starter, then win an actual training encounter.
  await evaluate(`(async()=>{const {ACTIVE_CREATURES}=await import('/src/creatures.js');const key='digital-ruins.ep.v1',s=JSON.parse(localStorage.getItem(key));const id=ACTIVE_CREATURES.find(t=>t.tier==='S').template_id;s.creatures=[id];s.selectedParty=[id];s.selectedCreature=id;s.upgrades.capacity=0;s.upgrades.capacityVersion=2;s.campaign.rootSeed=42;localStorage.setItem(key,JSON.stringify(s));return true;})()`);
  await send('Page.navigate',{url:base},sessionId);
  await until(()=>evaluate("document.querySelector('#starter-unit').textContent.includes('1 / 1')"),'full EP party');
  const route=await evaluate(`(async()=>{const {CampaignManager,routeHint}=await import('/src/campaign.js');const {destination}=await import('/src/movement.js');const m=new CampaignManager(JSON.parse(localStorage.getItem('digital-ruins.ep.v1')),()=>{}),e=m.start(),target=e.map.objects.find(o=>o.training);const keys=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'],dirs=[];let p=e.position;for(let i=0;i<30&&p!==target.pos;i++){const h=routeHint(e.map,p,target.pos);if(h.direction===null)break;dirs.push(keys[h.direction]);p=destination(e.map,p,h.direction);}return dirs;})()`);
  await evaluate("document.querySelector('#launch').click();true");
  for(const key of route){if(await evaluate("!document.querySelector('#battle').hidden"))break;await evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{code:"+JSON.stringify(key)+",bubbles:true}));true");await delay(160);}
  await until(()=>evaluate("!document.querySelector('#battle-next').hidden"),'full party victory',20000);
  assert.equal(await evaluate("document.querySelector('#battle-state').textContent"),'VICTORY');
  assert.ok(await evaluate("document.querySelector('#battle-summary').textContent.includes('+3 EXP')"));
  await evaluate("document.querySelector('#battle-next').click();true");
  await until(()=>evaluate("!document.querySelector('#recruitment').hidden && document.querySelectorAll('#recruit-slots button').length===1"),'recruit replacement window');
  await fitSizes('EP recruit replacement');
  await evaluate("document.querySelector('#recruit-slots button').click();true");
  assert.ok(await evaluate("JSON.parse(localStorage.getItem('digital-ruins.ep.v1')).selectedParty[0]!=='construct_water_s' && JSON.parse(localStorage.getItem('digital-ruins.ep.v1')).creatures.includes('construct_water_s')"));
  assert.deepEqual(exceptions,[]);console.log('Browser smoke passed: camp, canvas, minimap, keyboard movement, real autobattle, and 2-cell debug map');
}finally{
  if(socket)socket.close();
  if(browser){if(browser.exitCode===null){const closed=once(browser,'exit').catch(()=>{});browser.kill();await Promise.race([closed,delay(2000)]);}}
  server.kill();await rm(dir,{recursive:true,force:true,maxRetries:3,retryDelay:100});
}
