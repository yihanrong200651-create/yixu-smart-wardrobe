import {z} from 'zod';
import {categories,limitedBody} from './garment-analysis.js';
import {imageMime} from './security.js';
const fail=(status,code)=>Object.assign(new Error(code),{status,code});
export const imageWorkflowConfigured=(env=process.env)=>!!env.DIFY_IMAGE_WORKFLOW_KEY;
const features=z.object({name:z.string().trim().min(1).max(100),category:z.enum(categories),color:z.string().max(100),pattern:z.string().max(100),sleeve:z.string().max(100),neckline:z.string().max(100),style:z.string().max(100),notes:z.string().max(500)});
export function resultUrl(raw,base,env){
 let u;try{u=new URL(raw,base)}catch{throw fail(502,'WORKFLOW_FILE_URL_INVALID')}
 // Only administrator-configured, exact HTTPS origins. No redirects, no credentials.
 const allowed=new Set([new URL(base).origin,...(env.DIFY_IMAGE_FILE_ORIGINS||'').split(',').map(s=>s.trim()).filter(Boolean)]);
 if(u.protocol!=='https:'||u.username||u.password||!allowed.has(u.origin))throw fail(502,'WORKFLOW_FILE_ORIGIN_DENIED');
 return u.href;
}
export async function runImageWorkflow(bytes,mime,user,{env=process.env,fetchImpl=fetch}={}){
 if(!imageWorkflowConfigured(env))throw fail(503,'DIFY_IMAGE_NOT_CONFIGURED');
 const base=(env.DIFY_IMAGE_BASE_URL||'https://api.dify.ai/v1').replace(/\/$/,'');
 let parsed;try{parsed=new URL(base)}catch{throw fail(503,'IMAGE_API_CONFIG_INVALID')}
 if(parsed.protocol!=='https:'||parsed.username||parsed.password)throw fail(503,'IMAGE_API_CONFIG_INVALID');
 const signal=AbortSignal.timeout(150000);
 async function api(route,options){let r;try{r=await fetchImpl(base+route,{...options,headers:{Authorization:'Bearer '+env.DIFY_IMAGE_WORKFLOW_KEY,...options.headers},redirect:'error',signal})}catch{throw fail(502,'DIFY_IMAGE_UNAVAILABLE')}if(!r.ok)throw fail(502,'DIFY_IMAGE_REQUEST_FAILED');try{return JSON.parse((await limitedBody(r,1024*1024)).toString('utf8'))}catch{throw fail(502,'DIFY_IMAGE_INVALID_RESPONSE')}}
 const body=new FormData();body.append('user',user);body.append('file',new Blob([bytes],{type:mime}),'garment'+({'image/png':'.png','image/jpeg':'.jpg','image/webp':'.webp'}[mime]||''));
 const upload=await api('/files/upload',{method:'POST',body});
 if(typeof upload.id!=='string'||!upload.id)throw fail(502,'DIFY_IMAGE_INVALID_RESPONSE');
 const run=await api('/workflows/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({inputs:{garment_photo:{type:'image',transfer_method:'local_file',upload_file_id:upload.id}},response_mode:'blocking',user})});
 if(run.data?.status!=='succeeded')throw fail(502,'DIFY_IMAGE_WORKFLOW_FAILED');
 const out=run.data.outputs;if(out?.status!=='awaiting_user_confirmation')throw fail(502,'DIFY_IMAGE_INVALID_RESPONSE');
 let item;try{item=features.parse(JSON.parse(out.features_json))}catch{throw fail(502,'DIFY_IMAGE_INVALID_RESPONSE')}
 async function download(files){
 if(!Array.isArray(files)||files.length!==1||typeof files[0].url!=='string')throw fail(502,'DIFY_IMAGE_MISSING_FILE');
 const url=resultUrl(files[0].url,base,env);let r;
 // Signed output URL: do not forward the Dify API key to file storage.
 try{r=await fetchImpl(url,{redirect:'error',signal})}catch{throw fail(502,'DIFY_IMAGE_DOWNLOAD_FAILED')}
 if(!r.ok)throw fail(502,'DIFY_IMAGE_DOWNLOAD_FAILED');
 const bytes=await limitedBody(r,8*1024*1024),mime=imageMime(bytes);if(!mime)throw fail(502,'IMAGE_PROVIDER_INVALID');return {bytes,mime};
 }
 const cutout=await download(out.cutout_files),ai=await download(out.ai_files);
 return {item,cutout,ai};
}
