import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:net';
import {once} from 'node:events';
test('HTTP server serves camp, lab and modules, blocks private files',async t=>{
  const probe=createServer();probe.listen(0,'127.0.0.1');await once(probe,'listening');
  const port=probe.address().port;await new Promise(resolve=>probe.close(resolve));
  const child=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','pipe']});
  t.after(()=>child.kill());
  await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('server timeout')),5000);
    child.once('error',e=>{clearTimeout(timer);reject(e);});
    child.once('exit',code=>{clearTimeout(timer);reject(Error('server exited '+code));});
    child.stdout.on('data',data=>{if(data.toString().includes('Digital Ruins:')){clearTimeout(timer);resolve();}});
  });
  const base='http://127.0.0.1:'+port;
  for(const [path,type] of [['/','text/html'],['/lab.html','text/html'],['/game.css','text/css'],['/src/game.js','text/javascript'],['/src/data/creatures_level_1.json','application/json'],['/src/data/creature_catalog.json','application/json']]){
    const response=await fetch(base+path);assert.equal(response.status,200);assert.ok(response.headers.get('content-type').startsWith(type));
  }
  assert.equal((await fetch(base+'/package.json')).status,404);
});
