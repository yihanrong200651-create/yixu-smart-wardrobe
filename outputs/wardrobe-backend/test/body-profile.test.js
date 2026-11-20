import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {bodyProfile,profileInstructions,profileForTask} from '../src/body-profile.js';
const context=vm.createContext({});
vm.runInContext(await readFile(new URL('../../body-preview.js',import.meta.url),'utf8'),context);
const model=context.WardrobeBody2D;
const profile=JSON.parse(JSON.stringify(model.defaults));
test('frontend defaults meet server contract; ranges, enums and unknown fields fail closed',()=>{
 assert.deepEqual(bodyProfile.parse(profile),profile);
 for(const delta of [{upper_body:101},{lower_body:-1},{height_cm:Infinity},{waist_width:'50'},{version:2},{hair_color:'<script>'},{url:'https://example.com'}])assert.equal(bodyProfile.safeParse({...profile,...delta}).success,false);
 assert.match(profileInstructions(profile),/NOT body measurements/);
 assert.match(profileInstructions({...profile,upper_body:80}),/upper-body fullness 80/);
});
test('upper and lower volume are independently adjustable; all extremes produce finite SVGs',()=>{
 const a=model.geometry({...profile,upper_body:0}),b=model.geometry({...profile,upper_body:100});
 assert.ok(b.chest>a.chest);assert.ok(b.arm>a.arm);assert.equal(a.hip,b.hip);
 const c=model.geometry({...profile,lower_body:100});assert.ok(c.hip>model.geometry(profile).hip);assert.equal(c.chest,model.geometry(profile).chest);
 for(const v of ['front','back','left','right'])for(const n of [0,100]){
  const p={...profile,...Object.fromEntries(model.numeric.map(k=>[k,n])),height_cm:n?210:140};
  const svg=model.svg(p,v);assert.ok(!/NaN|Infinity|undefined/.test(svg));assert.match(svg,/width="240" height="470"/);
 }
 assert.match(model.svg(profile,'left'),/scale\(-1 1\)/);
 assert.notEqual(model.svg(profile,'front'),model.svg(profile,'back'));
 assert.ok(!model.svg({...profile,hair_color:'<script>'}).includes('<script>'));
 assert.equal((model.sheet(profile).match(/aria-label=/g)||[]).length,4);
 const light=model.svg({...profile,skin:'light'},'front'),deep=model.svg({...profile,skin:'deep'},'front');
 const gradientId=s=>s.match(/linearGradient id="([^"]+)"/)[1];
 assert.notEqual(gradientId(light),gradientId(deep),'Multiple previews must not share differently colored gradient definitions');
});
test('side views and try-on inherit the confirmed source; caller cannot change body identity',()=>{
 const altered={...profile,upper_body:90};
 assert.deepEqual(profileForTask({kind:'avatar',view:'front',body_profile:altered}),altered);
 for(const kind of ['avatar','tryon'])assert.deepEqual(profileForTask({kind,view:'left',body_profile:altered},{body_profile:profile}),profile);
 assert.equal(profileForTask({kind:'avatar',view:'back',body_profile:altered},{}),undefined);
 const result=profileForTask({kind:'avatar',view:'back'},{body_profile:profile});result.upper_body=1;assert.equal(profile.upper_body,50);
});
