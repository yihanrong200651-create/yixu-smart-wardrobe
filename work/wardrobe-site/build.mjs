import {build} from 'esbuild';
import {copyFile,mkdir,cp} from 'node:fs/promises';
await build({entryPoints:['src/enhance.jsx'],bundle:true,minify:true,format:'iife',outfile:'dist/enhance.js',jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'},legalComments:'eof'});
await copyFile('src/polish.css','dist/polish.css');
await copyFile('src/react-bits/LICENSE.md','dist/react-bits-LICENSE.md');
for(const name of ['enhance.js','enhance.css','polish.css','react-bits-LICENSE.md','app.js','client.js','intake.js','studio.js','studio.css','body-preview.js']) await copyFile('dist/'+name,'../../outputs/'+name);
await copyFile('dist/index.html','../../outputs/衣序-智能衣橱.html');
console.log('Built React enhancement and synchronized outputs.');

await cp('dist/assets/category-demo','../../outputs/assets/category-demo',{recursive:true});
