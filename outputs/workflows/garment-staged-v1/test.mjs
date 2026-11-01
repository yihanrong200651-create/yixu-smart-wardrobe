import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=n=>JSON.parse(fs.readFileSync(new URL(n,import.meta.url)));
const a=read('01-attributes.json'),b=read('02-cutout.json');
const run=(w,name,data,prior={})=>vm.runInNewContext('(function(){'+w.nodes.find(n=>n.name===name).parameters.jsCode+'})()',{$json:data,$:()=>({first:()=>({json:prior})}),$input:{all:()=>[{json:data}]}});
for(const w of [a,b]){
 assert.equal(w.active,false);assert.equal(w.settings.saveDataSuccessExecution,'none');
 const names=new Set(w.nodes.map(n=>n.name));
 for(const c of Object.values(w.connections))for(const branch of c.main)for(const e of branch)assert.ok(names.has(e.node));
 for(const n of w.nodes.filter(n=>n.type.endsWith('.code')))new vm.Script('(async function(){'+n.parameters.jsCode+'})');
 assert.equal(w.nodes[0].parameters.authentication,'headerAuth');
}
assert.throws(()=>run(a,'识别配置_接入后开启',{}),/CONFIGURE_DIFY/);
assert.throws(()=>run(b,'抠图配置_接入后开启',{}),/CONFIGURE_BACKEND/);
assert.throws(()=>run(b,'校验明确选择',{body:{mode:'auto'}}),/EXPLICIT_MODE/);
const request={user_id:'u',garment_id:'g',job_id:'j',mode:'basic'};
const context={...request,authorized:true,confirmed:true,job_claimed:true,image_url:'https://assets.example/test.png'};
for(const delta of [{confirmed:false},{job_claimed:false},{user_id:'other'}])assert.throws(()=>run(b,'验证已入库及任务归属',{...context,...delta},request),/CONFIRMED_OWNED/);
assert.equal(run(b,'验证已入库及任务归属',context,request)[0].json.mode,'basic');
assert.throws(()=>run(b,'验证已入库及任务归属',{...context,mode:'advanced'},{...request,mode:'advanced'}),/TARGET_GARMENT/);
const features={name:'白衬衫',category:'top',color:'白色',pattern:null,material:null,style:null,season:null,uncertain_fields:['material']};
const result=run(a,'只返回属性草稿_不入库不抠图',{data:{status:'succeeded',outputs:{features_json:JSON.stringify(features)}}},{source_asset_id:'asset'});
assert.equal(result[0].json.saved,false);assert.equal(result[0].json.cutout_started,false);
assert.throws(()=>run(a,'只返回属性草稿_不入库不抠图',{data:{status:'failed'}}),/RECOGNITION_FAILED/);
assert.equal(b.connections['用户选择基础或精细'].main[0][0].node,'API③_基础抠图_removebg');
assert.equal(b.connections['用户选择基础或精细'].main[1][0].node,'API④_精细提取_需适配服务协议');
console.log('PASS: graph, syntax, authentication, disabled gates, confirmation/ownership, explicit branches and recognition draft checks');
