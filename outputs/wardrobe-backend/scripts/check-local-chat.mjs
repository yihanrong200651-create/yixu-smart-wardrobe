import {randomUUID,randomBytes} from 'node:crypto';
import assert from 'node:assert/strict';
import {db} from '../src/db.js';
const base='http://127.0.0.1:3000';
let userId,token;
async function call(route,body){const r=await fetch(base+route,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(55000)});return {status:r.status,data:await r.json()};}
try{
 for(const route of ['/','/client.js','/app.js','/polish.css']){const r=await fetch(base+route);assert.equal(r.status,200);if(route==='/')assert.match(await r.text(),/id="chat-form"/);}
 for(const route of ['/.env','/wardrobe-backend/.env','/schema.sql'])assert.equal((await fetch(base+route)).status,404);
 console.log('PASS: frontend served with chat form; backend secrets not publicly served.');
 const auth=await call('/api/auth/register',{email:'chat-check-'+randomUUID()+'@example.test',password:randomBytes(24).toString('hex')});
 assert.equal(auth.status,201);userId=auth.data.user.id;token=auth.data.token;
 const item=await call('/api/garments',{name:'联调测试白衬衫',category:'top',tags:['通勤'],attributes:{color:'白色'}});assert.equal(item.status,201);
 console.log('PASS: account registration and personal garment persistence.');
 const r=await call('/api/chat',{message:'这是接口联调。请列出我衣橱里已有的单品；没有的衣物不要编造。'});
 console.log('Dify chat HTTP status:',r.status);
 if(r.status!==200){console.log('Chat error code:',r.data.error);process.exitCode=1;}
 else{
  assert.equal(typeof r.data.answer,'string');assert.ok(r.data.answer.length);
  assert.match(r.data.answer,/联调测试白衬衫/);
  console.log('PASS: received real Dify response containing the personal test garment.');
  const next=await call('/api/chat',{message:'继续上一轮，只说明这件衣服的颜色。',conversation_id:r.data.conversation_id});
  assert.equal(next.status,200);assert.equal(next.data.conversation_id,r.data.conversation_id);
  assert.match(next.data.answer,/白/);
  console.log('PASS: multi-turn conversation continuity.');
 }
}finally{
 if(userId){await db.query('DELETE FROM conversations WHERE user_id=$1',[userId]);await db.query('DELETE FROM garments WHERE user_id=$1',[userId]);await db.query('DELETE FROM users WHERE id=$1',[userId]);}
 await db.end();
}
