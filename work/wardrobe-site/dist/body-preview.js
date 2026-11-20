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
 const path=(d,fill,stroke='none',width=.65)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
 const line=(d,color,opacity=.45,width=.7)=>`<path d="${d}" fill="none" stroke="${color}" opacity="${opacity}" stroke-width="${width}" stroke-linecap="round"/>`;
 function shade(hex,amount){return '#'+hex.slice(1).match(/../g).map(v=>Math.round(clamp(parseInt(v,16)+amount,0,255)).toString(16).padStart(2,'0')).join('')}
 function materials(p,id){
  const skin=palettes.skin[p.skin],hair=palettes.hair_color[p.hair_color];
  const gradient=(name,colors)=>`<linearGradient id="${id}-${name}" x1="0" y1="0" x2="1" y2="0">${colors.map(([at,c])=>`<stop offset="${at}%" stop-color="${c}"/>`).join('')}</linearGradient>`;
  return `<defs>${gradient('skin',[[0,shade(skin,-23)],[30,skin],[58,shade(skin,20)],[85,skin],[100,shade(skin,-15)]])}${gradient('face',[[0,shade(skin,-12)],[38,shade(skin,18)],[67,skin],[100,shade(skin,-25)]])}${gradient('hair',[[0,shade(hair,-17)],[34,shade(hair,18)],[57,hair],[100,shade(hair,-22)]])}${gradient('shirt',[[0,'#789baa'],[22,'#a6c2cf'],[48,'#d3e3e9'],[72,'#b6cdd8'],[100,'#7f9faf']])}${gradient('pants',[[0,'#415c70'],[27,'#67869b'],[47,'#7f9cad'],[72,'#648397'],[100,'#415d72']])}${gradient('sleeve',[[0,'#8ba9bb'],[40,'#c7dce5'],[100,'#8ba9bb']])}<radialGradient id="${id}-floor"><stop stop-color="#7893a6" stop-opacity=".23"/><stop offset="1" stop-color="#7893a6" stop-opacity="0"/></radialGradient></defs>`;
 }
 function head(p,side,back,id){
  const skin=palettes.skin[p.skin],hair=palettes.hair_color[p.hair_color],paint=n=>`url(#${id}-${n})`;
  let s='';
  const long=p.hair_style==='long',bob=p.hair_style==='bob',has=p.hair_style!=='none';
  if(has&&(long||bob)){
   const end=long?141:93;
   s+=side?path(`M104 42Q117 24 131 40Q135 52 122 60L112 ${end}Q105 ${end+5} 98 ${end-3}Q101 101 99 75Q94 54 104 42Z`,paint('hair')):back?path(`M99 43Q120 23 141 43Q149 68 142 88L146 ${end}Q136 ${end+9} 122 ${end+3}Q106 ${end+8} 94 ${end-2}L98 85Q92 60 99 43Z`,paint('hair')):path(`M99 43Q120 23 141 43L145 ${end}L133 ${end-3}L133 61L107 61L107 ${end-3}L95 ${end}Z`,paint('hair'));
  }
  s+=path(side?'M112 76L128 77L126 92Q128 97 132 100L110 100Q115 94 112 76Z':'M111 75Q120 81 129 75L130 93Q134 99 140 102Q120 114 100 102Q108 98 110 92Z',paint('skin'));
  s+=line('M112 81Q120 88 127 82',shade(skin,-37),.3,2);
  if(side){
   s+=path('M104 45C108 34 124 31 132 44Q137 51 134 56L136 61L142 66Q143 68 136 69L137 73L135 76Q137 80 130 83L122 84Q107 81 104 70Z',paint('face'),shade(skin,-35),.5);
   s+=path('M134 70Q130 71 134 73L137 73',shade(skin,-32));
   s+=line('M129 55L134 56',hair,.65,1.2)+line('M129 60Q132 58 134 60',shade(skin,-65),.8,.8);
   s+='<ellipse cx="132" cy="60" rx=".8" ry="1.05" fill="#364552"/>';
   s+=line('M128 76Q132 77 135 75',shade(skin,-45),.45,.65);
   s+=path('M116 59Q110 55 111 64Q111 71 116 70Q120 68 118 63Z',paint('skin'),shade(skin,-40),.5);
   s+=line('M115 61Q112 62 115 67',shade(skin,-45));
  }else{
   for(const x of [100,140])s+=`<ellipse cx="${x}" cy="61" rx="3.2" ry="6" fill="${shade(skin,-6)}"/>`;
   s+=path('M100 48C102 32 137 31 140 48L139 65Q137 75 129 81Q120 87 111 81Q103 75 101 65Z',paint('face'),shade(skin,-27),.5);
   if(!back){
    s+=path('M105 55Q109 52 114 54L114 55Q109 54 105 56Z',hair);
    s+=path('M126 54Q131 52 135 55L135 56Q130 54 126 55Z',hair);
    for(const x of [110,130]){
     s+=path(`M${x-4} 60Q${x} 57 ${x+4} 60Q${x} 63 ${x-4} 60Z`,'#e9e6de');
     s+=`<ellipse cx="${x}" cy="60" rx="1.5" ry="1.6" fill="#5b6059"/><circle cx="${x}" cy="60" r=".8" fill="#26353e"/><circle cx="${x-.35}" cy="59.5" r=".4" fill="#fff"/>`;
     s+=line(`M${x-4} 60Q${x} 57 ${x+4} 60`,shade(skin,-60),.65,.7);
     s+=line(`M${x-3} 64Q${x} 65 ${x+3} 64`,shade(skin,-30),.18,.6);
    }
    s+=line('M120 58Q118 64 117 68Q120 70 123 68',shade(skin,-40),.5,.7);
    s+=path('M114 75Q117 72 120 74Q123 72 126 75Q120 79 114 75Z',shade(skin,-20));
    s+=line('M115 75Q120 76 125 75',shade(skin,-55),.5,.6);
    s+=line('M116 80Q120 81 124 80',shade(skin,25),.55,.8);
   }
  }
  if(has){
   if(back)s+=path('M99 47C101 30 137 29 141 47Q145 64 137 78Q132 85 120 85Q108 85 102 75Q96 63 99 47Z',paint('hair'));
   else if(side)s+=path('M103 68Q96 54 103 42Q114 28 128 36Q137 39 136 51Q128 48 121 47Q120 58 116 60L112 59L111 70Z',paint('hair'));
   else s+=path('M99 64Q94 45 103 38Q115 28 130 34Q145 37 142 64L137 61L135 47Q123 54 106 46L104 61Z',paint('hair'));
   const strokes=side?['M106 43Q113 35 126 39','M102 50Q107 41 115 40','M102 58Q106 48 112 46']:back?['M108 40Q100 58 109 77','M118 37Q110 58 116 81','M127 38Q122 61 125 82','M135 43Q132 63 131 77']:['M102 44Q115 32 130 39','M108 43Q122 37 136 44','M101 53L102 47'];
   for(const d of strokes)s+=line(d,shade(hair,48),.25,.8);
   if(long||bob){
    const end=long?139:94;
    for(const x of side?[102,106]:[99,103,137,141])s+=line(`M${x} 74Q${x-2} 97 ${x+1} ${end-5}`,shade(hair,45),.22,.8);
    // Front side locks frame the jaw; the central neck remains visible.
    if(!side&&!back)s+=path(`M99 57L106 65Q104 90 104 ${end-6}L98 ${end}Q96 91 99 57Z`,paint('hair'))+path(`M140 57L134 64Q135 92 136 ${end-4}L143 ${end}Q144 89 140 57Z`,paint('hair'));
   }
  }
  return s;
 }
 function figure(input,view,id){
  const g=geometry(input),p=g.p,back=view==='back',side=['left','right'].includes(view),y=g.pelvis;
  const paint=n=>`url(#${id}-${n})`,skin=palettes.skin[p.skin];
  const waist=g.waist,hip=g.hip,knee=y+(411-y)*.47,legCenter=hip*.48;
  let s='';
  if(side){
   const chest=19+(p.upper_body-50)*.09,hipDepth=19+(p.lower_body-50)*.08+(p.hip_width-50)*.04;
   const front=120+g.belly*.72,backX=120-hipDepth;
   // Far leg is slightly offset to separate it from the near leg.
   s+=path(`M105 195Q${backX-6} ${y-15} 108 ${y+21}L105 ${knee}Q101 356 107 408L118 410Q125 365 120 ${knee}Q${126+g.thigh*.4} ${y+41} 130 200Z`,'#4a6579');
   s+=path(`M106 404Q112 406 119 404L123 416L135 420Q138 425 128 427L105 427Q102 425 105 420Z`,'#d9e2e6','#9aaebc',.6);
   s+=path(`M104 190L${front-1} 191Q${front+6} ${y-18} ${131+g.thigh*.48} ${y+8}Q${137+g.thigh*.25} ${y+42} 126 ${knee}Q${132+g.calf*.5} ${knee+34} 124 410L113 410Q${113-g.calf*.55} ${knee+34} 114 ${knee}Q${backX-2} ${y+25} ${backX-2} ${y-8}Q${backX-4} ${y-30} 104 190Z`,paint('pants'));
   s+=line(`M${front-3} 199Q122 223 123 ${y+13}Q124 ${knee-20} 120 ${knee}L120 405`,'#b0c4d0',.22,.8);
   s+=line(`M111 ${knee-4}Q119 ${knee+1} 128 ${knee-2}`,'#293f53',.25);
   s+=path('M113 404L125 404L127 413Q139 416 142 421Q143 425 136 427L112 427Q109 426 110 421Z','#e7edef','#92a9b8',.6);
   s+=line('M111 423H140','#a1b2bb',.65,1.3);
   s+=path(`M111 93L127 94Q${120+chest} 104 ${120+chest+2} 135Q${front+4} 168 ${front} 198Q120 204 101 198Q104 176 101 150Q96 120 101 109Z`,paint('shirt'));
   s+=line(`M104 192Q120 197 ${front} 192`,'#7897a8',.5,.8);
   s+=line('M107 146Q115 161 110 180','#698c9e',.25,1);
   // Arm: shoulder, elbow, forearm and a distinct hand instead of an oval.
   s+=path(`M107 137L${121+g.arm*.55} 137Q${126+g.arm*.5} 168 121 188Q126 219 125 252L116 253Q111 223 109 191Q${105-g.arm*.55} 166 107 137Z`,paint('skin'));
   s+=line('M112 188Q117 191 122 187',shade(skin,-40),.3,.8);
   s+=path('M116 249L125 249Q128 259 126 271Q125 277 123 272L122 261L121 275Q119 279 118 274L117 261Q113 265 112 262L115 255Z',paint('skin'),shade(skin,-33),.5);
   s+=path(`M108 102Q120 98 ${124+g.arm*.5} 114L${126+g.arm*.5} 145Q117 150 ${105-g.arm*.5} 144L${104-g.arm*.2} 117Z`,paint('sleeve'));
   s+=line(`M${105-g.arm*.5} 141Q117 146 ${126+g.arm*.5} 142`,'#7e9eae',.55,.8);
  }else{
   // Arms have a soft elbow bend and stop around upper-thigh level.
   for(const sign of [-1,1]){
    const mirror=sign<0?'translate(240 0) scale(-1 1)':'';
    const shoulder=120+g.shoulder,wrist=shoulder+20,elbow=shoulder+17;
    let arm=path(`M${shoulder-7} 130L${shoulder+g.arm+3} 130Q${shoulder+g.arm+8} 163 ${elbow+g.arm*.55} 191Q${wrist+g.arm*.5+3} 218 ${wrist+5} 251L${wrist-4} 252Q${wrist-8} 222 ${elbow-g.arm*.55} 191Q${shoulder-4} 164 ${shoulder-7} 130Z`,paint('skin'));
    arm+=line(`M${elbow-g.arm*.5} 190Q${elbow} 194 ${elbow+g.arm*.4} 190`,shade(skin,-40),.25,.7);
    arm+=path(`M${wrist-4} 248L${wrist+5} 249Q${wrist+9} 258 ${wrist+6} 270Q${wrist+5} 276 ${wrist+3} 273L${wrist+2} 260L${wrist} 275Q${wrist-2} 278 ${wrist-3} 273L${wrist-4} 260Q${wrist-9} 264 ${wrist-8} 260L${wrist-5} 254Z`,paint('skin'),shade(skin,-32),.5);
    s+=`<g transform="${mirror}">${arm}</g>`;
   }
   const thigh=Math.min(g.thigh,legCenter+7),ankle=5.5;
   // One continuous trouser outline avoids the former detached pelvis / bow legs.
   s+=path(`M${120-waist} 192L${120+waist} 192Q${120+hip+3} ${y-28} ${120+hip} ${y-4}Q${120+legCenter+thigh} ${y+37} ${120+legCenter+8} ${knee}Q${120+legCenter+g.calf+1} ${knee+27} ${120+legCenter+ankle} 411L${120+legCenter-ankle} 411Q${120+legCenter-g.calf*.6} ${knee+29} ${120+legCenter-7} ${knee}Q${120+legCenter-thigh} ${y+36} 120 ${y+13}Q${120-legCenter+thigh} ${y+36} ${120-legCenter+7} ${knee}Q${120-legCenter+g.calf*.6} ${knee+29} ${120-legCenter+ankle} 411L${120-legCenter-ankle} 411Q${120-legCenter-g.calf-1} ${knee+27} ${120-legCenter-8} ${knee}Q${120-legCenter-thigh} ${y+37} ${120-hip} ${y-4}Q${120-hip-3} ${y-28} ${120-waist} 192Z`,paint('pants'));
   s+=line(`M${120-waist} 201Q120 207 ${120+waist} 201`,'#344d63',.5,1);
   s+=line(`M120 204V${y+12}`,'#344d63',.45,.8);
   for(const sign of [-1,1]){
    const c=120+sign*legCenter;
    s+=line(`M${120+sign*(hip-4)} ${y-15}Q${c+sign*10} ${y+34} ${c+sign*6} ${knee}L${c+sign*3} 402`,'#b5c8d4',.18,.8);
    s+=line(`M${c-5} ${knee-3}Q${c} ${knee} ${c+6} ${knee-2}`,'#2e475d',.22,.8);
    if(back)s+=path(`M${120+sign*6} 209L${120+sign*(hip-7)} 208L${120+sign*(hip-9)} 224Q${120+sign*14} 231 ${120+sign*7} 223Z`,'none','#9db4c4',.6);
    else s+=line(`M${120+sign*(waist-4)} 205Q${120+sign*(waist-5)} 216 ${120+sign*(hip-5)} 220`,'#385269',.4,.9);
    s+=path(`M${c-6} 405L${c+6} 405L${c+8} 416Q${c+13} 422 ${c+10} 426Q${c} 430 ${c-11} 426Q${c-13} 422 ${c-9} 416Z`,'#e4ebef','#92a9b8',.6);
    s+=line(`M${c-9} 423Q${c} 426 ${c+9} 423`,'#a1b2bd',.65,.8);
    if(!back)for(let j=0;j<3;j++)s+=line(`M${c-4} ${413+j*2}L${c+4} ${413+j*2}`,'#9cafbb',.6,.65);
   }
   const shirt=`M108 94Q104 99 ${120-g.shoulder} 105Q${120-g.shoulder-7} 111 ${120-g.shoulder-8} 142L${120-g.shoulder+9} 147L${120-g.chest+2} 136Q${120-g.waist-1} 166 ${120-g.waist} 198Q120 204 ${120+g.waist} 198Q${120+g.waist+1} 166 ${120+g.chest-2} 136L${120+g.shoulder-9} 147L${120+g.shoulder+8} 142Q${120+g.shoulder+7} 111 ${120+g.shoulder} 105Q136 99 132 94Z`;
   s+=path(shirt,paint('shirt'));
   s+=line(`M${120-g.shoulder-7} 138L${120-g.shoulder+8} 143M${120+g.shoulder-8} 143L${120+g.shoulder+7} 138`,'#6d91a5',.55,.8);
   s+=line(`M${120-g.waist+1} 194Q120 199 ${120+g.waist-1} 194`,'#7595a6',.55,.8);
   s+=line(`M${120-g.chest+4} 143Q${120-g.waist+4} 159 ${120-g.waist+3} 178M${120+g.chest-4} 145Q${120+g.waist-4} 166 ${120+g.waist-3} 181`,'#7294a8',.25,1);
   if(back)s+=line('M120 112Q118 143 120 174','#8ca8b7',.22,.8);
  }
  s+=head(p,side,back,id);
  // Collar sits over the base of the neck, with an understated fabric seam.
  if(!side)s+=path(back?'M106 97Q120 103 134 97L137 101Q120 110 103 101Z':'M106 97Q120 115 134 97L137 101Q120 121 103 101Z',paint('sleeve'))+line(back?'M106 100Q120 106 134 100':'M106 101Q120 116 134 101','#7195a8',.5,.7);
  else s+=line('M111 96Q121 103 130 98','#7195a8',.65,2);
  const flip=view==='left'?'translate(240 0) scale(-1 1)':'';
  return `<g transform="translate(${120*(1-g.scale)} ${430*(1-g.scale)}) scale(${g.scale})"><g transform="${flip}">${s}</g></g>`;
 }
 function svg(input,view='front'){
  if(!views.includes(view))view='front';
  const p=normalize(input),id='body2d-'+view+'-'+Object.values(p).join('-');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="470" viewBox="0 0 240 470" role="img" aria-label="${names[view]}体型示意">${materials(p,id)}<rect width="240" height="470" rx="16" fill="#f3f7f9"/><path d="M120 20V440" stroke="#dae4ea" stroke-dasharray="2 7" stroke-width=".7"/><ellipse cx="120" cy="432" rx="69" ry="10" fill="url(#${id}-floor)"/>${figure(p,view,id)}</svg>`;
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
