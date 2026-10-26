import test from 'node:test';import assert from 'node:assert/strict';
import {passwordHash,passwordMatches,imageMime,equalSecret} from '../src/security.js';
test('password hashes are salted and reject incorrect passwords',async()=>{const a=await passwordHash('long-example-password');const b=await passwordHash('long-example-password');assert.notEqual(a,b);assert.equal(await passwordMatches('long-example-password',a),true);assert.equal(await passwordMatches('wrong',a),false)});
test('tokens reject absent or unequal values',()=>{assert.equal(equalSecret(undefined,'x'),false);assert.equal(equalSecret('a','long'),false);assert.equal(equalSecret('secret','secret'),true)});
test('image signatures reject executable and svg uploads',()=>{assert.equal(imageMime(Buffer.from('<svg></svg>')),null);assert.equal(imageMime(Buffer.from('MZexample')),null);assert.equal(imageMime(Buffer.from([137,80,78,71,13,10,26,10])), 'image/png')});
