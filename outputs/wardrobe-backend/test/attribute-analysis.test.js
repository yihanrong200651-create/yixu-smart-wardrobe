import {test} from 'node:test';
import assert from 'node:assert/strict';
import {recognizeAttributes} from '../src/attribute-analysis.js';
const env={N8N_ATTRIBUTES_WEBHOOK_URL:'http://127.0.0.1:5678/webhook/test',N8N_CHAT_TOKEN:'test'};
const response={status:'awaiting_attribute_confirmation',source_asset_id:'a',saved:false,cutout_started:false,suggestion:{name:'白衬衫',category:'top',color:'白色',pattern:null,material:null,style:null,season:null,uncertain_fields:['material']}};
test('private bytes sent through n8n; original is retained and result never triggers cutout',async()=>{
 let calls=0;const r=await recognizeAttributes(Buffer.from('image'),'image/png','u','a',{env,fetchImpl:async(url,options)=>{calls++;const b=JSON.parse(options.body);assert.equal(b.image_data,'data:image/png;base64,aW1hZ2U=');assert.equal(b.user_id,'u');assert.equal(options.headers['X-Wardrobe-Token'],'test');return Response.json(response);}});
 assert.equal(calls,1);assert.equal(r.asset_id,'a');assert.equal(r.cutout_started,false);assert.equal(r.requires_confirmation,true);
});
test('reject mismatched asset, premature processing and ambiguous target',async()=>{
 for(const change of [{source_asset_id:'other'},{saved:true},{cutout_started:true}])await assert.rejects(recognizeAttributes(Buffer.from('i'),'image/png','u','a',{env,fetchImpl:async()=>Response.json({...response,...change})}),e=>e.code==='VISION_INVALID_RESPONSE');
 await assert.rejects(recognizeAttributes(Buffer.from('i'),'image/png','u','a',{env,fetchImpl:async()=>Response.json({...response,suggestion:{...response.suggestion,category:'unknown'}})}),e=>e.code==='TARGET_GARMENT_REQUIRED');
});
