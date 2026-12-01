import test from 'node:test';
import assert from 'node:assert/strict';
import {generate} from '../src/generator.js';
import {validate} from '../src/validator.js';
import {DEFAULT} from '../src/config.js';
test('200 seeds: connectivity, rooms, boundaries and determinism',()=>{for(let seed=1;seed<=200;seed++){const a=generate({},seed);assert.deepEqual(validate(a,DEFAULT),[]);assert.deepEqual(a,generate({},seed));}});
test('zero seed returns reproducible nonzero seed',()=>{const a=generate();assert.ok(a.seed>0);assert.deepEqual(a,generate({},a.seed));});
test('invalid config and seed rejected',()=>{assert.throws(()=>generate({width:0},1));assert.throws(()=>generate({},-1));});
