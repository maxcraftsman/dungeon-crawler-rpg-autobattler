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
  await send('Page.navigate',{url:base},sessionId);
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
  assert.ok(await evaluate("['VICTORY','DEFEAT'].includes(document.querySelector('#battle-state').textContent)"));
  await evaluate("document.querySelector('#battle-next').click();true");
  await until(()=>evaluate("!document.querySelector('#expedition').hidden || !document.querySelector('#results').hidden || !document.querySelector('#battle').hidden"),'post battle');
  assert.equal(await evaluate("document.querySelector('#notice').hidden"),true);
  await send('Page.navigate',{url:base+'/lab.html'},sessionId);
  await until(()=>evaluate("document.querySelector('#status')?.textContent==='VALID'"),'debug lab');
  await evaluate("document.querySelector('#seed').value='123';document.querySelector('#corridor-width').value='2';document.querySelector('#form').requestSubmit();true");
  await until(()=>evaluate("document.querySelector('#status')?.textContent==='VALID' && document.querySelector('#subtitle').textContent.includes('123')"),'wide corridor lab');
  assert.deepEqual(exceptions,[]);console.log('Browser smoke passed: camp, canvas, minimap, keyboard movement, real autobattle, and 2-cell debug map');
}finally{
  if(socket)socket.close();
  if(browser){if(browser.exitCode===null){const closed=once(browser,'exit').catch(()=>{});browser.kill();await Promise.race([closed,delay(2000)]);}}
  server.kill();await rm(dir,{recursive:true,force:true,maxRetries:3,retryDelay:100});
}
