import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFile} from 'node:fs/promises';
test('frontend upload, image review and explicit confirmation use matching backend IDs',async()=>{
 const nodes=new Map(),events=[],calls=[];const node=id=>{if(!nodes.has(id))nodes.set(id,{value:'',hidden:false,files:[],reset(){},removeAttribute(){}});return nodes.get(id)};
 node('#intake-file').files=[new Blob(['fake-image'],{type:'image/png'})];
 const api={signedIn:true,request:async(route,options={})=>{calls.push([route,options]);if(route==='/api/status')return {imageAnalysisConfigured:true};if(route.startsWith('/api/assets?'))return {id:'source-id'};if(route==='/api/garment-analysis')return {asset_id:'cutout-id',ai_asset_id:'ai-id',suggestion:{name:'白衬衫',category:'top',attributes:{color:'白色',pattern:'纯色',sleeve:'长袖'}}};if(route.startsWith('/api/assets/'))return new Blob(['image']);if(route==='/api/garments')return {id:'saved-id'};throw Error(route)}};
 const document={querySelector:node,querySelectorAll:()=>[],addEventListener(){},dispatchEvent(e){events.push(e.type)}};
 vm.runInNewContext(await readFile(new URL('../../../work/wardrobe-site/dist/intake.js',import.meta.url),'utf8'),{window:{wardrobeAPI:api},document,URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},Event,Error});
 await node('#intake-analyze').onclick();assert.equal(node('#intake-name').value,'白衬衫');assert.equal(node('#intake-ai').hidden,false);assert.equal(calls.some(([r])=>r==='/api/garments'),false);
 await node('#intake-confirm').onsubmit({preventDefault(){}});const saved=JSON.parse(calls.find(([r])=>r==='/api/garments')[1].body);assert.equal(saved.asset_id,'cutout-id');assert.equal(saved.attributes.ai_asset_id,'ai-id');assert.equal(saved.attributes.source_asset_id,'source-id');assert.equal(saved.attributes.sleeve,'长袖');assert.ok(events.includes('wardrobe-updated'));
});
