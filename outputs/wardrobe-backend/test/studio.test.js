import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {studioInput,validateFour,views} from '../src/studio.js';
import {db} from '../src/db.js';
after(()=>db.end());
const id='11111111-1111-4111-8111-111111111111';
test('side generation requires an approved front; try-on requires real references',()=>{
 assert.equal(studioInput.safeParse({request_id:id,kind:'avatar',view:'left',description:'adult'}).success,false);
 assert.equal(studioInput.safeParse({request_id:id,kind:'tryon',view:'front',description:'work'}).success,false);
 assert.equal(studioInput.safeParse({request_id:id,kind:'avatar',view:'front',description:'adult',url:'https://example.com'}).success,false);
 assert.equal(studioInput.safeParse({request_id:id,kind:'tryon',view:'front',description:'work',avatar_version_id:id,garment_ids:[id]}).success,true);
});
test('four views must be successful, distinct and derived from same identity',()=>{
 const tasks=views.map((view,i)=>({id:i?'side'+i:id,type:'studio_avatar',status:'succeeded',input:{view,...(i?{front_task_id:id}:{})},output_asset_ids:['asset'+i]}));
 assert.deepEqual(validateFour([...tasks].reverse()),['asset0','asset1','asset2','asset3']);
 assert.throws(()=>validateFour(tasks.slice(1)));
 assert.throws(()=>validateFour(tasks.map((t,i)=>i===2?{...t,status:'failed'}:t)));
 assert.throws(()=>validateFour(tasks.map((t,i)=>i===2?{...t,input:{...t.input,front_task_id:'other'}}:t)));
 assert.throws(()=>validateFour([tasks[0],tasks[1],tasks[2],tasks[2]]));
});
