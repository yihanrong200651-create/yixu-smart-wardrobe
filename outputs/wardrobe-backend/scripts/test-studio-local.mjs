// Run against the local server with the same .env; fixtures removed by exact IDs.
import assert from 'node:assert/strict';
import {randomUUID,randomBytes} from 'node:crypto';
import {db,query} from '../src/db.js';
import {hashToken} from '../src/security.js';
const user=randomUUID(),other=randomUUID(),task=randomUUID(),token=randomBytes(32).toString('base64url');
const base='http://127.0.0.1:'+Number(process.env.PORT||3000);
async function call(route,body,auth=true){return fetch(base+route,{method:body?'POST':'GET',headers:{...(auth?{Authorization:'Bearer '+token}:{}),'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})})}
try{
 for(const id of [user,other])await query('INSERT INTO users(id,email,password_hash) VALUES($1,$2,$3)',[id,id+'@studio-test.invalid','test-only-disabled']);
 await query("INSERT INTO sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '5 minutes')",[hashToken(token),user]);
 await query("INSERT INTO generation_tasks(id,user_id,type,status,input) VALUES($1,$2,'studio_avatar','queued',$3)",[task,other,JSON.stringify({view:'front',asset_ids:[],garment_ids:[]})]);
 assert.equal((await call('/api/studio/state',null,false)).status,401);
 const state=await (await call('/api/studio/state')).json();assert.deepEqual(state,{tasks:[],avatars:[]});
 assert.equal((await call('/api/tasks/'+task)).status,404);
 assert.equal((await call('/api/studio/confirm-avatar',{task_ids:[task,task,task,task]})).status,409);
 assert.equal((await call('/api/studio/tasks',{request_id:randomUUID(),kind:'avatar',view:'left',description:'test'})).status,400);
 const status=await(await call('/api/studio/status')).json();
 if(!status.configured){assert.equal((await call('/api/studio/tasks',{request_id:randomUUID(),kind:'avatar',view:'front',description:'test'})).status,503);assert.equal((await query('SELECT id FROM generation_tasks WHERE user_id=$1',[user])).length,0)}
 assert.equal((await call('/internal/studio/tasks/'+task+'/input')).status,401);
 console.log('PASS: real PostgreSQL / HTTP authentication, user isolation, confirmation gate, invalid input, unconfigured fail-closed, internal route protection');
}finally{
 await query('DELETE FROM generation_tasks WHERE id=$1',[task]);await query('DELETE FROM sessions WHERE user_id=$1',[user]);await query('DELETE FROM users WHERE id=ANY($1::uuid[])',[[user,other]]);await db.end();
}
