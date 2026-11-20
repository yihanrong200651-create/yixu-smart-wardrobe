/* Local, parametric illustration. No inference, uploads or biometric estimation. */
(()=>{
 'use strict';
 const defaults=Object.freeze({version:1,frame:'neutral',height_cm:170,upper_body:50,lower_body:50,shoulder_width:50,waist_width:50,belly_depth:50,hip_width:50,thigh_width:50,calf_width:50,arm_width:50,leg_ratio:50,skin:'medium',hair_color:'black',hair_style:'short'});
 const numeric=['upper_body','lower_body','shoulder_width','waist_width','belly_depth','hip_width','thigh_width','calf_width','arm_width','leg_ratio'];
 const labels={upper_body:'上身丰满度',lower_body:'下身丰满度',shoulder_width:'肩部宽度',waist_width:'腰部宽度',belly_depth:'腹部丰满度',hip_width:'臀部宽度',thigh_width:'大腿粗细',calf_width:'小腿粗细',arm_width:'手臂粗细',leg_ratio:'腿身比例'};
 const palettes={skin:{light:'#ebcdb7',medium:'#c89b7e',deep:'#815a48'},hair_color:{black:'#30343b',brown:'#71513d',blonde:'#cbb783',silver:'#a9b2bb'}};
 const enums={frame:['neutral','feminine','masculine'],skin:Object.keys(palettes.skin),hair_color:Object.keys(palettes.hair_color),hair_style:['short','bob','long','none']};
 const views=['front','back','left','right'],names={front:'正面',back:'背面',left:'左侧',right:'右侧'};
 const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
 function normalize(input={}){
  const p={...defaults};
  for(const k of numeric)p[k]=Number.isFinite(input[k])?Math.round(clamp(input[k],0,100)):defaults[k];
  p.height_cm=Number.isFinite(input.height_cm)?Math.round(clamp(input.height_cm,140,210)):defaults.height_cm;
  for(const [k,values]of Object.entries(enums))if(values.includes(input[k]))p[k]=input[k];
  return p;
 }
 function geometry(input){
  const p=normalize(input),u=(p.upper_body-50)/50,l=(p.lower_body-50)/50,n=k=>(p[k]-50)/50;
  return {p,shoulder:37+8*n('shoulder_width')+4*u+(p.frame==='masculine'?4:p.frame==='feminine'?-3:0),chest:34+8*u,waist:28+8*n('waist_width')+4*u,hip:38+8*n('hip_width')+5*l+(p.frame==='feminine'?3:0),arm:9+3*n('arm_width')+2*u,thigh:17+4*n('thigh_width')+3*l,calf:11+3*n('calf_width')+2*l,pelvis:237-15*n('leg_ratio'),belly:23+11*n('belly_depth')+4*u,scale:p.height_cm/210};
 }
 const path=(d,fill,stroke='#68899d')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1.2" stroke-linejoin="round"/>`;
 function figure(input,view){
  const g=geometry(input),p=g.p,skin=palettes.skin[p.skin],hair=palettes.hair_color[p.hair_color],back=view==='back',side=['left','right'].includes(view),y=g.pelvis;
  let s='';
  if(side){
   const chest=24+(p.upper_body-50)*.12,hip=24+(p.lower_body-50)*.1+(p.hip_width-50)*.04;
   // Profile faces right; left profile is the same geometry mirrored, not a new identity.
   s+=path(`M 102 ${y-10} Q ${99-g.thigh*.4} ${y+40} 107 317 Q ${103-g.calf*.5} 363 109 407 L 101 419 Q 126 426 131 418 L 125 404 Q ${124+g.calf*.5} 360 123 315 L ${128+g.thigh*.5} ${y-9} Z`,'#809fb4');
   s+=path(`M 119 ${y-8} Q ${135+g.thigh*.5} ${y+40} 127 317 Q ${134+g.calf*.5} 360 129 406 L 144 417 Q 150 427 122 423 L 113 414 Q ${114-g.calf*.5} 360 115 317 L ${111-g.thigh*.5} ${y-9} Z`,'#a5c0d1');
   s+=path(`M 111 81 L 128 81 L 131 99 Q ${120+chest} 126 ${120+chest} 149 Q ${120+g.belly+8} 186 ${120+g.belly} ${y-30} Q ${120+hip} ${y+10} 124 ${y+13} L 110 ${y+12} Q ${120-hip-7} ${y-3} ${120-hip} ${y-24} Q 102 177 100 142 Q 97 109 111 97 Z`,'#aec9d9');
   s+=path(`M 109 104 Q ${111-g.arm*2} 140 109 178 L 114 218 Q 121 226 128 218 L 123 174 Q ${126+g.arm*.5} 139 122 109 Z`,'#91b1c5');
   s+=`<ellipse cx="122" cy="225" rx="6" ry="10" fill="${skin}"/>`;
  }else{
   for(const sign of [-1,1]){
    const c=120+sign*g.hip*.48;
    s+=path(`M ${c-g.thigh} ${y-6} Q ${c-g.thigh-3} ${y+44} ${c-8} 316 Q ${c-g.calf-2} 362 ${c-6} 405 L ${c-10} 417 Q ${c-12} 425 ${c+12} 423 L ${c+13} 415 L ${c+6} 404 Q ${c+g.calf+2} 359 ${c+8} 316 Q ${c+g.thigh+1} ${y+42} ${c+g.thigh} ${y-6} Z`,'#98b8cc');
    const shoulder=120+sign*(g.shoulder-3),wrist=120+sign*(g.shoulder+24);
    s+=path(`M ${shoulder-sign*g.arm} 105 Q ${shoulder+sign*(g.arm+10)} 96 ${shoulder+sign*(g.arm+14)} 139 L ${wrist+sign*7} 217 Q ${wrist} 227 ${wrist-sign*7} 217 L ${shoulder+sign*(g.arm-2)} 147 Z`,'#aec9d9');
    s+=`<ellipse cx="${wrist}" cy="227" rx="6.5" ry="10" fill="${skin}"/>`;
   }
   s+=path(`M 109 83 L 131 83 L 134 96 Q ${120+g.shoulder} 96 ${120+g.shoulder} 109 L ${120+g.chest} 145 Q ${120+g.waist-3} 177 ${120+g.waist} 195 Q ${120+g.hip+5} ${y-17} ${120+g.hip} ${y+8} Q 120 ${y+25} ${120-g.hip} ${y+8} Q ${120-g.hip-5} ${y-17} ${120-g.waist} 195 Q ${120-g.waist+3} 177 ${120-g.chest} 145 L ${120-g.shoulder} 109 Q ${120-g.shoulder} 96 106 96 Z`,'#aec9d9');
   s+=`<path d="M ${120-g.waist} 194 Q 120 ${back?199:205} ${120+g.waist} 194" fill="none" stroke="#7f9fb3" stroke-width="1.2"/>`;
   if(back)s+='<path d="M120 106V185" stroke="#8fabbc" stroke-dasharray="3 4"/>';
  }
  // Opaque clothing and simplified hair; no realistic anatomy or measurement claim.
  if(p.hair_style==='long')s+=`<path d="M100 48Q120 24 140 48L144 133Q120 146 96 133Z" fill="${hair}"/>`;
  if(p.hair_style==='bob')s+=`<path d="M99 49Q120 25 141 49L143 91Q120 103 97 91Z" fill="${hair}"/>`;
  s+=`<rect x="111" y="78" width="18" height="20" rx="6" fill="${skin}"/>`;
  s+=side?path('M104 45Q119 32 131 45L137 59L144 65L136 69Q139 85 123 87Q105 83 104 67Z',skin,'#9f8979'):`<ellipse cx="120" cy="61" rx="21" ry="27" fill="${skin}"/>`;
  if(p.hair_style!=='none')s+=back?`<ellipse cx="120" cy="59" rx="22" ry="28" fill="${hair}"/>`:`<path d="M99 62Q91 32 118 32Q145 31 142 62L135 51Q120 56 106 48L104 65Z" fill="${hair}"/>`;
  if(!back)s+=side?'<circle cx="132" cy="59" r="1.4" fill="#455563"/>':'<path d="M110 61h3m14 0h3M116 76q4 3 8 0" fill="none" stroke="#677078" stroke-width="1.4" stroke-linecap="round"/>';
  const flip=view==='left'?'translate(240 0) scale(-1 1)':'';
  return `<g transform="translate(${120*(1-g.scale)} ${430*(1-g.scale)}) scale(${g.scale})"><g transform="${flip}">${s}</g></g>`;
 }
 function svg(input,view='front'){
  if(!views.includes(view))view='front';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="470" viewBox="0 0 240 470" role="img" aria-label="${names[view]}体型示意"><rect width="240" height="470" rx="16" fill="#f3f8fb"/><path d="M120 20V440M24 430H216" stroke="#d6e3eb" stroke-dasharray="3 6"/><ellipse cx="120" cy="432" rx="62" ry="5" fill="#dfeaf0"/>${figure(input,view)}</svg>`;
 }
 function sheet(input){return `<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="550" viewBox="0 0 1040 550"><rect width="1040" height="550" fill="#f7fafc"/><text x="28" y="30" font-size="18" fill="#35566c">衣序 · 二维体型示意 / 非写实生成，非精确量体</text>${views.map((v,i)=>`<g transform="translate(${20+i*255} 45)">${svg(input,v)}<text x="120" y="490" text-anchor="middle" fill="#35566c" font-size="16">${names[v]}</text></g>`).join('')}</svg>`}
 function mount(container,onChange=()=>{}){
  let value={...defaults},confirmed=null;
  container.className='body-editor';
  container.innerHTML=`<div class="body-heading"><div><span class="eyebrow">SHAPE YOUR SILHOUETTE</span><h3>先找到舒服的轮廓。</h3><p>拖动即预览，不调用模型、不产生生图费用。</p></div><span class="body-badge">2D 体型示意</span></div><div class="body-workbench"><div class="body-controls"><div class="body-selects"></div><p class="body-scroll-hint">体型参数 · 向下滚动可调整臀腿</p><div class="body-sliders"></div></div><div class="body-stage"><div class="body-four"></div><p class="note">同一组参数绘制正、背、左、右四个角度；左右以人物自身为准。预览中的基础服装仅用于展示体型。</p><div class="actions"><button type="button" class="btn" data-body="confirm">确认当前体型</button><button type="button" class="btn light" data-body="download">下载四视图示意图</button><button type="button" class="btn light" data-body="reset">恢复默认</button></div><p class="body-status" role="status">尚未确认。调整满意后，点击“确认当前体型”。</p><p class="note">0–100 是相对形变强度，不是厘米、体重或健康评分。身高仅用于示意缩放；最终模型不保证精确还原尺寸。</p></div></div>`;
  const choices={frame:['外观轮廓',['中性','女性倾向','男性倾向']],skin:['肤色',['浅色','中等','深色']],hair_color:['发色',['黑色','棕色','金色','银色']],hair_style:['发型',['短发','齐耳发','长发','无发']]};
  for(const [k,[label,titles]]of Object.entries(choices)){
   const wrap=document.createElement('label');wrap.textContent=label;const select=document.createElement('select');select.id='body-'+k;select.dataset.key=k;
   enums[k].forEach((v,i)=>select.add(new Option(titles[i],v)));select.value=value[k];select.onchange=()=>change(k,select.value);wrap.append(select);container.querySelector('.body-selects').append(wrap);
  }
  for(const k of ['height_cm',...numeric]){
   const label=document.createElement('label');label.className='body-slider';label.htmlFor='body-'+k;
   const name=document.createElement('span');name.textContent=k==='height_cm'?'身高参考':labels[k];const out=document.createElement('output');out.htmlFor='body-'+k;out.dataset.value=k;
   const input=document.createElement('input');input.type='range';input.id='body-'+k;input.dataset.key=k;input.min=k==='height_cm'?140:0;input.max=k==='height_cm'?210:100;input.step=1;input.value=value[k];input.oninput=()=>change(k,Number(input.value));label.append(name,out,input);container.querySelector('.body-sliders').append(label);
  }
  const status=container.querySelector('.body-status');
  function redraw(){
   for(const input of container.querySelectorAll('[data-key]'))input.value=value[input.dataset.key];
   for(const out of container.querySelectorAll('[data-value]'))out.textContent=value[out.dataset.value]+(out.dataset.value==='height_cm'?' cm':' / 100');
   container.querySelector('.body-four').innerHTML=views.map(v=>`<figure>${svg(value,v)}<figcaption>${names[v]}</figcaption></figure>`).join('');
  }
  function change(k,v){value=normalize({...value,[k]:v});confirmed=null;status.textContent='参数已修改，请重新确认；已保存的形象不受影响。';redraw();onChange(null)}
  container.querySelector('[data-body="confirm"]').onclick=()=>{confirmed={...value};status.textContent='当前参数已确认，将用于下一次正面形象生成。';onChange({...confirmed})};
  container.querySelector('[data-body="reset"]').onclick=()=>{value={...defaults};confirmed=null;status.textContent='已恢复默认，请重新确认体型。';redraw();onChange(null)};
  container.querySelector('[data-body="download"]').onclick=async e=>{
   const button=e.currentTarget;button.disabled=true;
   try{const blob=await png(value);const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='衣序-四视图体型示意.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)}catch{status.textContent='图片导出失败，请重试。'}finally{button.disabled=false}
  };
  redraw();
  return {snapshot:()=>confirmed?{...confirmed}:null,reset(){value={...defaults};confirmed=null;status.textContent='尚未确认。';redraw();onChange(null)}};
 }
 async function png(value){
  const url=URL.createObjectURL(new Blob([sheet(value)],{type:'image/svg+xml'}));
  try{const img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url});const canvas=document.createElement('canvas');canvas.width=2080;canvas.height=1100;canvas.getContext('2d').drawImage(img,0,0,2080,1100);return await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PNG_FAILED')),'image/png'));}finally{URL.revokeObjectURL(url)}
 }
 globalThis.WardrobeBody2D={defaults,numeric,normalize,geometry,svg,sheet,mount};
})();
