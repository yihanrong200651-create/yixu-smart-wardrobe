import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFile} from 'node:fs/promises';
test('page navigation, hash links, categories, search and refresh stay interactive without backend',async()=>{
 const el=(id,dataset={})=>({id,dataset,classes:new Set(),attrs:{},classList:{toggle(k,on){on?this.owner.classes.add(k):this.owner.classes.delete(k)}},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]}});
 const pages=['wardrobe','jewelry','avatar','stylist'].map(id=>el(id));const buttons=pages.map(p=>el('',{page:p.id}));const filters=['all','top','skirt','favorite'].map(f=>el('',{filter:f}));for(const e of [...pages,...buttons,...filters])e.classList.owner=e;
 const search={},syncButton={},handlers={};let renders=0,syncs=0;
 const ctx={filter:'all',location:{hash:'#stylist'},window:{scrollTo(){},addEventListener(k,f){handlers[k]=f}},$$:s=>s==='.page'?pages:s==='nav button'?buttons:filters,$:s=>s==='#search'?search:syncButton,render(){renders++},sync(){syncs++}};
 const src=await readFile(new URL('../../../work/wardrobe-site/dist/app.js',import.meta.url),'utf8');const begin=src.indexOf('// BEGIN navigation bindings');assert.ok(begin>=0);vm.runInNewContext(src.slice(begin,src.indexOf('// END navigation bindings')),ctx);
 assert.ok(pages[3].classes.has('active'));
 for(let i=0;i<buttons.length;i++){buttons[i].onclick();if(!ctx.location.hash.startsWith('#'))ctx.location.hash='#'+ctx.location.hash;handlers.hashchange();assert.equal(pages.filter(p=>p.classes.has('active')).length,1);assert.ok(pages[i].classes.has('active'));assert.equal(buttons[i].attrs['aria-current'],'page')}
 ctx.location.hash='#invalid';handlers.hashchange();assert.ok(pages[0].classes.has('active'));
 filters[2].onclick();assert.equal(ctx.filter,'skirt');assert.ok(filters[2].classes.has('selected'));search.oninput();syncButton.onclick();assert.equal(renders,2);assert.equal(syncs,1);
});
