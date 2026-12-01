import test from 'node:test';
import assert from 'node:assert/strict';
import {generate} from '../src/generator.js';
import {validate} from '../src/validator.js';
import {DEFAULT} from '../src/config.js';
test('200 seeds: connectivity, rooms, boundaries and determinism',()=>{for(let seed=1;seed<=200;seed++){const a=generate({},seed);assert.deepEqual(validate(a,DEFAULT),[]);assert.deepEqual(a,generate({},seed));}});
test('zero seed returns reproducible nonzero seed',()=>{const a=generate();assert.ok(a.seed>0);assert.deepEqual(a,generate({},a.seed));});
test('invalid config and seed rejected',()=>{assert.throws(()=>generate({width:0},1));assert.throws(()=>generate({},-1));});

test('configurable corridor width and map dimensions',()=>{
  for(const options of [{corridorWidth:2},{width:32,height:32,minRooms:3,maxRooms:6,corridorWidth:2},{width:48,height:44,corridorWidth:1}]){
    for(let seed=1;seed<=30;seed++){
      const map=generate(options,seed),c={...DEFAULT,...options};
      assert.deepEqual(validate(map,c),[]);assert.deepEqual(map,generate(options,seed));
      if(options.corridorWidth===2){
        for(const [a,b] of map.edges){
          const step=Math.sign(b%map.width-a%map.width)+Math.sign(Math.floor(b/map.width)-Math.floor(a/map.width))*map.width;
          for(let p=a;;p+=step){for(const offset of [0,1,map.width,map.width+1])assert.equal(map.maze[p+offset],1);if(p===b)break;}
        }
      }
    }
  }
});
test('population validation retry is bounded and deterministic',()=>{
  let calls=0;
  const map=generate({},123,()=>++calls===1?['reject population']:[]);
  assert.ok(calls===2&&map.attempt>=2);
  assert.throws(()=>generate({maxAttempts:2},123,()=>['reject population']),/seed 123.*reject population/);
});
