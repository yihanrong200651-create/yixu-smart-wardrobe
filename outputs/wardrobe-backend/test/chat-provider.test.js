import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runChat} from '../src/chat-provider.js';
const env={N8N_CHAT_WEBHOOK_URL:'http://127.0.0.1:5678/webhook/test',N8N_CHAT_TOKEN:'test-only'};
test('chat forwards identity, private wardrobe and provider conversation through authenticated n8n',async()=>{
 const payload={user:'user-a',query:'搭配',conversation_id:'existing',inputs:{wardrobe_json:'[]'}};
 const result=await runChat(payload,{env,fetchImpl:async(url,options)=>{assert.equal(url,env.N8N_CHAT_WEBHOOK_URL);assert.equal(options.headers['X-Wardrobe-Token'],'test-only');assert.equal(options.redirect,'error');assert.deepEqual(JSON.parse(options.body),payload);return Response.json({answer:'搭配结果',conversation_id:'existing'});}});
 assert.equal(result.conversation_id,'existing');
});
test('n8n failures and malformed results fail closed without direct Dify fallback',async()=>{
 for(const response of [new Response('',{status:401}),Response.json({answer:'no conversation'}),new Response('invalid')])await assert.rejects(runChat({},{env,fetchImpl:async()=>response}),e=>e.status===502);
 await assert.rejects(runChat({},{env,fetchImpl:async()=>{throw Error('offline');}}),e=>e.code==='N8N_CHAT_UNAVAILABLE');
 await assert.rejects(runChat({},{env:{}}),e=>e.status===503);
});
