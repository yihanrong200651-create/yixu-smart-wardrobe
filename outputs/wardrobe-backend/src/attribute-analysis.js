import {z} from 'zod';
import {categories,limitedBody} from './garment-analysis.js';
const suggestion=z.object({name:z.string().trim().min(1).max(100),category:z.enum([...categories,'unknown']),color:z.string().max(100).nullable(),pattern:z.string().max(100).nullable(),material:z.string().max(100).nullable(),style:z.string().max(100).nullable(),season:z.string().max(100).nullable(),uncertain_fields:z.array(z.string().max(100)).max(20)});
const fail=(status,code)=>Object.assign(new Error(code),{status,code});
export const attributesConfigured=(env=process.env)=>!!(env.N8N_ATTRIBUTES_WEBHOOK_URL&&env.N8N_CHAT_TOKEN);
export async function recognizeAttributes(bytes,mime,userId,assetId,{env=process.env,fetchImpl=fetch}={}){
 if(!attributesConfigured(env))throw fail(503,'IMAGE_API_NOT_CONFIGURED');
 let r;try{r=await fetchImpl(env.N8N_ATTRIBUTES_WEBHOOK_URL,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json','X-Wardrobe-Token':env.N8N_CHAT_TOKEN},signal:AbortSignal.timeout(105000),body:JSON.stringify({user_id:userId,source_asset_id:assetId,image_data:'data:'+mime+';base64,'+bytes.toString('base64')})});}catch{throw fail(502,'VISION_UNAVAILABLE');}
 if(!r.ok)throw fail(502,'VISION_REQUEST_FAILED');
 let data;try{data=JSON.parse((await limitedBody(r,65536)).toString('utf8'));if(data.status!=='awaiting_attribute_confirmation'||data.source_asset_id!==assetId||data.saved!==false||data.cutout_started!==false)throw Error();data.suggestion=suggestion.parse(data.suggestion);}catch{throw fail(502,'VISION_INVALID_RESPONSE');}
 if(data.suggestion.category==='unknown')throw fail(422,'TARGET_GARMENT_REQUIRED');
 const s=data.suggestion;
 return {asset_id:assetId,source_asset_id:assetId,ai_asset_id:null,suggestion:{name:s.name,category:s.category,tags:s.style?[s.style]:[],attributes:{color:s.color||'',pattern:s.pattern||'',material:s.material||'',style:s.style||'',season:s.season||''}},notes:s.uncertain_fields.length?'请核对不确定属性：'+s.uncertain_fields.join('、'):'请核对识别属性后确认入库。',requires_confirmation:true,cutout_started:false};
}
