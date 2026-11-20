import {z} from 'zod';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {query,db} from './db.js';
import {runChat} from './chat-provider.js';
import {bodyProfile,profileInstructions,profileForTask} from './body-profile.js';
export const views=['front','back','left','right'];
const uuid=z.string().uuid();
export const studioInput=z.object({request_id:uuid,kind:z.enum(['avatar','tryon']),view:z.enum(views),description:z.string().trim().min(1).max(1500),front_task_id:uuid.optional(),avatar_version_id:uuid.optional(),garment_ids:z.array(uuid).min(1).max(6).optional(),reference_asset_id:uuid.optional(),body_profile:bodyProfile.optional()}).strict().superRefine((x,c)=>{
 if(x.kind==='avatar'&&x.view!=='front'&&!x.front_task_id)c.addIssue({code:'custom',message:'请先确认正面形象'});
 if(x.kind==='tryon'&&(!x.avatar_version_id||!x.garment_ids))c.addIssue({code:'custom',message:'请选择固定形象与衣物'});
});
const fail=(status,code)=>Object.assign(new Error(code),{status,code});
export function studioConfigured(){return process.env.STUDIO_PROVIDER_READY==='true'&&!!(process.env.N8N_STUDIO_WEBHOOK_URL&&process.env.N8N_STUDIO_TOKEN&&process.env.N8N_CALLBACK_TOKEN)}
export function validateFour(tasks){
 if(tasks.length!==4||new Set(tasks.map(t=>t.input.view)).size!==4||tasks.some(t=>t.type!=='studio_avatar'||t.status!=='succeeded'||t.output_asset_ids.length!==1))throw fail(409,'FOUR_VIEWS_REQUIRED');
 const front=tasks.find(t=>t.input.view==='front');
 if(!front||tasks.some(t=>t!==front&&t.input.front_task_id!==front.id))throw fail(409,'AVATAR_IDENTITY_MISMATCH');
 return views.map(v=>tasks.find(t=>t.input.view===v).output_asset_ids[0]);
}
export function installStudio(app,{authenticate,ownedIds,limit,serviceAuth,ownedAsset,uploadDir}){
 app.get('/internal/studio/tasks/:id/input',serviceAuth,async(req,res)=>{
  const [t]=await query("SELECT * FROM generation_tasks WHERE id=$1 AND type IN ('studio_avatar','studio_tryon')",[uuid.parse(req.params.id)]);if(!t)throw fail(404,'TASK_NOT_FOUND');
  const garments=await query('SELECT id,name,asset_id FROM garments WHERE id=ANY($1::uuid[]) AND user_id=$2',[t.input.garment_ids,t.user_id]);
  const images=[];for(const [role,id] of [...t.input.asset_ids.map(id=>['person_reference',id]),...garments.map(g=>['garment_reference',g.asset_id])]){
   const a=await ownedAsset(id,t.user_id);if(!a)throw fail(409,'SOURCE_IMAGE_MISSING');
   images.push({role,asset_id:id,data_uri:'data:'+a.mime+';base64,'+(await readFile(path.join(uploadDir,a.storage_key))).toString('base64')});
  }
  res.json({task_id:t.id,kind:t.input.kind,view:t.input.view,description:t.input.description,body_profile:t.input.body_profile||null,body_profile_instructions:profileInstructions(t.input.body_profile),images,garments:garments.map(g=>({id:g.id,name:g.name})),instructions:'Return ONE full-body image for the requested view. Left/right refer to the subject. Preserve identity, proportions, hairstyle, lighting and plain background. Avatar: neutral pose, opaque basic clothing. Try-on: preserve the person reference, apply the supplied garments; do not change face or body. Never add labels or a collage. Unobserved garment details are inferred.',inferred_details:t.input.view!=='front'});
 });
 app.get('/api/studio/status',authenticate,(req,res)=>res.json({configured:studioConfigured()}));
 app.get('/api/studio/state',authenticate,async(req,res)=>res.json({tasks:await query("SELECT * FROM generation_tasks WHERE user_id=$1 AND type IN ('studio_avatar','studio_tryon') ORDER BY created_at DESC LIMIT 80",[req.user.id]),avatars:await query("SELECT * FROM avatar_versions WHERE user_id=$1 AND parameters->>'studio'='four-view-v1' ORDER BY created_at DESC",[req.user.id])}));
 app.post('/api/studio/recommend',authenticate,limit('studio-recommend',3),async(req,res)=>{
  const {description}=z.object({description:z.string().trim().min(1).max(1500)}).strict().parse(req.body);
  const wardrobe=await query('SELECT id,name,category,tags,attributes FROM garments WHERE user_id=$1 ORDER BY created_at DESC LIMIT 200',[req.user.id]);
  if(!wardrobe.length)throw fail(409,'WARDROBE_EMPTY');
  const r=await runChat({inputs:{wardrobe_json:JSON.stringify(wardrobe)},query:description+'\n请仅从衣橱选择一套搭配，返回纯 JSON：{"garment_ids":["真实衣物ID"],"reason":"搭配理由"}。不要编造衣物。',response_mode:'blocking',conversation_id:'',user:req.user.id});
  let answer;try{answer=z.object({garment_ids:z.array(uuid).min(1).max(6),reason:z.string().max(3000)}).strict().parse(JSON.parse(r.answer.replace(/^```(?:json)?\s*|\s*```$/g,'')));}catch{throw fail(502,'RECOMMENDATION_FORMAT_INVALID')}
  if(answer.garment_ids.some(id=>!wardrobe.some(g=>g.id===id)))throw fail(502,'RECOMMENDATION_UNKNOWN_GARMENT');
  res.json(answer);
 });
 app.post('/api/studio/tasks',authenticate,limit('studio-task',8),async(req,res)=>{
  const b=studioInput.parse(req.body);
  const [existing]=await query("SELECT * FROM generation_tasks WHERE user_id=$1 AND input->>'request_id'=$2",[req.user.id,b.request_id]);if(existing)return res.json(existing);
  if(!studioConfigured())throw fail(503,'STUDIO_NOT_CONFIGURED');
  let refs=[],version=null;
  if(b.kind==='avatar'){
   if(b.view==='front')b.body_profile=profileForTask(b);
   if(b.view==='front'&&b.reference_asset_id){await ownedIds('assets',[b.reference_asset_id],req.user.id);refs.push(b.reference_asset_id)}
   if(b.view!=='front'){
    const [front]=await query("SELECT * FROM generation_tasks WHERE id=$1 AND user_id=$2 AND type='studio_avatar' AND status='succeeded'",[b.front_task_id,req.user.id]);
    if(!front||front.input.view!=='front'||front.output_asset_ids.length!==1)throw fail(409,'FRONT_NOT_READY');
    b.description=front.input.description;b.body_profile=profileForTask(b,front.input);refs=[...front.output_asset_ids];
   }
  }else{
   [version]=await query("SELECT * FROM avatar_versions WHERE id=$1 AND user_id=$2 AND parameters->>'studio'='four-view-v1'",[b.avatar_version_id,req.user.id]);
   if(!version||version.reference_asset_ids.length!==4)throw fail(409,'FIXED_AVATAR_REQUIRED');
   b.body_profile=profileForTask(b,version.parameters);
   await ownedIds('garments',b.garment_ids,req.user.id);
   const gs=await query('SELECT * FROM garments WHERE id=ANY($1::uuid[]) AND user_id=$2',[b.garment_ids,req.user.id]);
   if(gs.some(g=>!g.asset_id))throw fail(409,'GARMENT_PHOTO_REQUIRED');
   refs=[version.reference_asset_ids[views.indexOf(b.view)]];
  }
  const input={...b,asset_ids:refs,garment_ids:b.kind==='tryon'?[...new Set(b.garment_ids)]:[],avatar_version_id:version?.id};
  // Serialize duplicate submissions, including requests from multiple tabs.
  const client=await db.connect();let task;
  try{await client.query('BEGIN');await client.query('SELECT pg_advisory_xact_lock(hashtext($1))',[req.user.id]);
   const old=(await client.query("SELECT * FROM generation_tasks WHERE user_id=$1 AND input->>'request_id'=$2",[req.user.id,b.request_id])).rows[0];
   if(old){await client.query('COMMIT');return res.json(old)}
   task=(await client.query("INSERT INTO generation_tasks(id,user_id,type,status,input) VALUES($1,$2,$3,'dispatching',$4) RETURNING *",[randomUUID(),req.user.id,'studio_'+b.kind,JSON.stringify(input)])).rows[0];await client.query('COMMIT');
  }catch(e){await client.query('ROLLBACK');throw e}finally{client.release()}
  try{
   const r=await fetch(process.env.N8N_STUDIO_WEBHOOK_URL,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json','Authorization':'Bearer '+process.env.N8N_STUDIO_TOKEN},body:JSON.stringify({task_id:task.id}),signal:AbortSignal.timeout(15000)});
   if(!r.ok)throw Error('dispatch');await query("UPDATE generation_tasks SET status='queued' WHERE id=$1 AND status='dispatching'",[task.id]);
  }catch{await query("UPDATE generation_tasks SET status='dispatch_unknown',error='请核对 n8n 执行记录后再重试' WHERE id=$1 AND status='dispatching'",[task.id])}
  res.status(202).json((await query('SELECT * FROM generation_tasks WHERE id=$1',[task.id]))[0]);
 });
 app.post('/api/studio/confirm-avatar',authenticate,async(req,res)=>{
  const b=z.object({task_ids:z.array(uuid).length(4)}).strict().parse(req.body);
  const tasks=await query('SELECT * FROM generation_tasks WHERE id=ANY($1::uuid[]) AND user_id=$2',[b.task_ids,req.user.id]);
  const refs=validateFour(tasks);await ownedIds('assets',refs,req.user.id);
  const client=await db.connect();try{await client.query('BEGIN');const a=randomUUID();await client.query('INSERT INTO avatars(id,user_id,name) VALUES($1,$2,$3)',[a,req.user.id,'固定四视图形象']);
   const front=tasks.find(t=>t.input.view==='front');
   const row=(await client.query('INSERT INTO avatar_versions(id,avatar_id,user_id,parameters,reference_asset_ids) VALUES($1,$2,$3,$4,$5) RETURNING *',[randomUUID(),a,req.user.id,JSON.stringify({studio:'four-view-v1',views,notes:front.input.description,body_profile:front.input.body_profile}),refs])).rows[0];await client.query('COMMIT');res.status(201).json(row);
  }catch(e){await client.query('ROLLBACK');throw e}finally{client.release()}
 });
}
