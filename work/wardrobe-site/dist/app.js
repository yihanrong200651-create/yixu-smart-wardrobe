const OFFLINE_SNAPSHOT=[{garment_id:'DEMO-T01',name:'演示白衬衫',category:'top',color:'白色',style:'通勤',season:'春秋'},{garment_id:'DEMO-B01',name:'演示黑西裤',category:'bottom',color:'黑色',style:'通勤',season:'四季'},{garment_id:'DEMO-S01',name:'演示黑皮鞋',category:'shoes',color:'黑色',style:'正式',season:'四季'},{garment_id:'DEMO-T02',name:'演示蓝T恤',category:'top',color:'蓝色',style:'休闲',season:'夏季'},{garment_id:'DEMO-B02',name:'演示牛仔裤',category:'bottom',color:'蓝色',style:'休闲',season:'春秋'},{garment_id:'DEMO-J01',name:'演示灰西装外套',category:'outerwear',color:'灰色',style:'正式',season:'春秋'},{garment_id:'LOCAL-SK01',name:'演示浅蓝百褶半身裙',category:'skirt',color:'蓝色',style:'清新',season:'春夏'},{garment_id:'LOCAL-DR01',name:'演示浅蓝无袖连衣裙',category:'dress',color:'蓝色',style:'优雅',season:'夏季'}];
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let garments=[],filter='all',detailId=null,photoUrl=null;
const safeRead=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
let favorites=new Set(safeRead('wardrobe-favorites-'+(window.wardrobeAPI?.userId||'demo'),[]));
const jewelryCategories=new Set(['accessory','jewelry','necklace','earrings','ring','bracelet','watch','brooch']);
const names={top:'上衣',bottom:'下装',outerwear:'外套',skirt:'半身裙',dress:'连衣裙',shoes:'鞋履',bag:'包袋',accessory:'配饰',jewelry:'首饰',necklace:'项链',earrings:'耳饰',ring:'戒指',bracelet:'手链',watch:'手表',brooch:'胸针'};
function illustration(category,color){const c=({'白色':'#eef3fb','黑色':'#24365c','蓝色':'#9bbfda','灰色':'#7b8db0','金色':'#d4b56a'})[color]||'#9db0cc';let shape='';if(category==='skirt')shape='<path d="M78 48h44l36 117H42z"/><path d="M78 48h44v10H78z"/>';else if(category==='dress')shape='<path d="M78 30l22 13 22-13 15 34-20 10 33 91H50l33-91-20-10z"/>';else if(category==='bottom')shape='<path d="M65 25h70l9 142h-35l-9-83-9 83H56z"/>';else if(category==='shoes')shape='<path d="M48 110l20-32 28 27 42 13q25 4 24 24H42q-9-17 6-32z"/><path d="M50 142h110" fill="none" stroke="#8ea4c8"/>';else if(jewelryCategories.has(category))shape='<path d="M53 48q-20 95 47 108 67-13 47-108" fill="none" stroke="'+c+'" stroke-width="6"/><path d="M100 143l13 18-13 18-13-18z"/>';else if(category==='bag')shape='<path d="M55 67h90v91H55z"/><path d="M77 67V50q23-25 46 0v17" fill="none" stroke="'+c+'" stroke-width="6"/>';else shape='<path d="M75 30l25 13 25-13 39 35-23 26-14-12v83H73V79L59 91 36 65z"/><path d="M75 30l25 25 25-25M100 55v107" stroke="#d4b56a33" fill="none" stroke-width="2"/>';return '<svg viewBox="0 0 200 200" aria-hidden="true"><ellipse cx="100" cy="183" rx="55" ry="6" fill="#d4b56a1a"/><g fill="'+c+'" stroke="#d4b56a55" stroke-width="1.5" stroke-linejoin="round">'+shape+'</g></svg>'}
$('#hero-art').prepend(categoryArtwork({category:'top'}));$('#jewelry-art').replaceChildren(categoryArtwork({category:'necklace'}));
const avatarSvg='<svg viewBox="0 0 200 360" aria-hidden="true"><circle cx="100" cy="60" r="32" fill="#d4b56a"/><path d="M72 98h56l31 60-20 12-16-33v97H77v-97l-16 33-20-12z" fill="#b5d5ed"/><path d="M77 232h46l12 97h-28l-7-65-7 65H65z" fill="#8eaec5"/><path d="M63 330h31v13H55zm44 0h31l8 13h-39z" fill="#728a9d"/></svg>';
$('#avatar-preview').insertAdjacentHTML('afterbegin',avatarSvg);
function toast(message){$('.toast').textContent=message;$('.toast').classList.add('show');setTimeout(()=>$('.toast').classList.remove('show'),3000)}
function safeImage(url){try{const u=new URL(url);return u.protocol==='https:'?u.href:null}catch{return null}}
function artwork(g){if(g.asset_id&&window.wardrobeAPI?.signedIn){const el=document.createElement('img'),owner=window.wardrobeAPI.userId;el.alt=g.name;window.wardrobeAPI.request('/api/assets/'+g.asset_id,{responseType:'blob'}).then(blob=>{if(owner!==window.wardrobeAPI.userId||!el.isConnected)return;const url=URL.createObjectURL(blob);el.onload=()=>URL.revokeObjectURL(url);el.onerror=()=>{URL.revokeObjectURL(url);el.replaceWith(categoryArtwork(g))};el.src=url}).catch(()=>{if(el.isConnected)el.replaceWith(categoryArtwork(g))});return el}const img=safeImage(g.image_url);if(img){let el=document.createElement('img');el.src=img;el.alt=g.name;el.loading='lazy';el.referrerPolicy='no-referrer';el.onerror=()=>{el.replaceWith(categoryArtwork(g))};return el}return categoryArtwork(g)}
const DEMO_IMAGES={'DEMO-T02':'demo-tee','DEMO-B02':'demo-jeans'};
function categoryArtwork(g){
 if(!Object.prototype.hasOwnProperty.call(names,g.category))return svgElement(g);
 const img=document.createElement('img');img.className='category-demo-image';const demo=Object.prototype.hasOwnProperty.call(DEMO_IMAGES,g.garment_id)?DEMO_IMAGES[g.garment_id]:null;img.src='assets/category-demo/'+(demo||g.category)+'.png';img.alt=(names[g.category]||'衣物')+' AI 类别示例，非实物照片';img.loading='lazy';img.decoding='async';img.onerror=()=>img.replaceWith(svgElement(g));return img;
}
function svgElement(g){let holder=document.createElement('div');holder.innerHTML=illustration(g.category,g.color);return holder.firstChild}
function card(g){let b=document.createElement('button');b.className='card';b.setAttribute('aria-label','查看 '+g.name);let art=document.createElement('div');art.className='art';art.append(artwork(g));let badge=document.createElement('span');badge.className='badge';badge.textContent=g.asset_id?'实物照片':safeImage(g.image_url)?'演示记录':'AI 类别示例';art.append(badge);if(favorites.has(g.garment_id)){let f=document.createElement('span');f.className='fav';f.textContent='♥';art.append(f)}let info=document.createElement('div');info.className='info';let title=document.createElement('h3');title.textContent=g.name;let meta=document.createElement('div');meta.className='meta';[names[g.category]||g.category,g.color,g.style,g.season].filter(Boolean).forEach(t=>{let s=document.createElement('span');s.textContent=t;meta.append(s)});let id=document.createElement('div');id.className='id';id.textContent=g.garment_id;let action=document.createElement('span');action.className='detail-link';action.textContent='查看详情 →';info.append(title,meta,id,action);b.append(art,info);b.onclick=()=>openDetail(g);return b}
function render(){let q=$('#search').value.trim().toLowerCase();let clothes=garments.filter(g=>!jewelryCategories.has(g.category));let jewels=garments.filter(g=>jewelryCategories.has(g.category));$('#clothes-count').textContent=clothes.length;$('#jewels-count').textContent=jewels.length;let shown=clothes.filter(g=>(filter==='all'||filter==='favorite'&&favorites.has(g.garment_id)||g.category===filter||filter==='skirt'&&['skirt','dress'].includes(g.category))&&(!q||[g.name,g.color,g.style,g.garment_id,g.season].join(' ').toLowerCase().includes(q)));$('#garment-grid').replaceChildren(...shown.map(card));$('#jewelry-grid').replaceChildren(...jewels.map(card));if(!shown.length)empty($('#garment-grid'),garments.length?'没有匹配的单品':'衣橱暂未加载',garments.length?'试试其他分类或搜索词。':'刷新衣橱以重新连接。');if(!jewels.length)empty($('#jewelry-grid'),'还没有入库的首饰','登录后展示本人已入库的首饰与配饰。')}
function empty(el,title,text){let d=document.createElement('div');d.className='empty';let h=document.createElement('h3');h.textContent=title;let p=document.createElement('p');p.textContent=text;d.append(h,p);el.append(d)}
let syncVersion=0;
async function sync(){const version=++syncVersion;const button=$('#sync');button.disabled=true;try{
 if(window.wardrobeAPI?.signedIn){$('#sync-status').textContent='正在读取个人衣橱…';const data=await window.wardrobeAPI.request('/api/garments');if(version!==syncVersion)return;garments=data.items.map(g=>({...g,garment_id:g.id,color:g.attributes?.color,season:g.attributes?.season,style:g.tags?.join(' · ')}));$('#sync-status').textContent='个人衣橱 · '+garments.length+' 件已入库单品';}
 else{garments=OFFLINE_SNAPSHOT;$('#sync-status').textContent='演示衣橱 · 登录后查看本人入库记录';}
 render();
 }catch(e){if(version!==syncVersion)return;garments=[];render();$('#sync-status').textContent=e.message;}finally{if(version===syncVersion)button.disabled=false;}}
document.addEventListener('wardrobe-auth',()=>{garments=[];if($('#detail').open)$('#detail').close();favorites=new Set(safeRead('wardrobe-favorites-'+(window.wardrobeAPI.userId||'demo'),[]));render();sync();});
function openDetail(g){$('#toggle-fav').hidden=false;detailId=g.garment_id;let body=$('#detail-content');body.replaceChildren();let art=document.createElement('div');art.className='detail-art';art.append(artwork(g));let h=document.createElement('h2');h.textContent=g.name;let p=document.createElement('p');p.textContent=[g.garment_id,names[g.category]||g.category,g.color,g.style,g.season].filter(Boolean).join(' · ');let note=document.createElement('p');note.className='note';note.textContent=(window.wardrobeAPI?.signedIn?'个人衣物记录；':'演示衣物记录；')+'无图片时展示 AI 类别示例，款式与颜色不代表实物。收藏仅保存在当前浏览器。';body.append(art,h,p,note);if(g.attributes?.ai_asset_id){const label=document.createElement('p');label.textContent='AI 生成展示图 · 可能改变实物细节';body.append(label,artwork({...g,asset_id:g.attributes.ai_asset_id}))}$('#toggle-fav').textContent=favorites.has(detailId)?'取消收藏':'收藏单品';$('#detail').showModal()}
$('.close').onclick=()=>$('#detail').close();$('#toggle-fav').onclick=()=>{if(favorites.has(detailId))favorites.delete(detailId);else favorites.add(detailId);try{localStorage.setItem('wardrobe-favorites-'+(window.wardrobeAPI?.userId||'demo'),JSON.stringify([...favorites]));$('#toggle-fav').textContent=favorites.has(detailId)?'取消收藏':'收藏单品';render()}catch{toast('浏览器无法保存收藏')}};
function clearPhoto(){if(photoUrl)URL.revokeObjectURL(photoUrl);photoUrl=null;$('#portrait').value='';$('#avatar-preview').replaceChildren();$('#avatar-preview').insertAdjacentHTML('afterbegin',avatarSvg);let p=document.createElement('p');p.id='preview-label';p.textContent='形象占位示意 · 尚未生成';$('#avatar-preview').append(p)}
$('#portrait').onchange=e=>{let f=e.target.files[0];if(!f)return;if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>8*1024*1024){toast('请选择不超过 8MB 的 JPG、PNG 或 WebP 图片');e.target.value='';return}if(photoUrl)URL.revokeObjectURL(photoUrl);photoUrl=URL.createObjectURL(f);let img=document.createElement('img');img.src=photoUrl;img.alt='本人照片本地预览';let p=document.createElement('p');p.textContent='本地照片预览 · 尚未生成 AI 形象';$('#avatar-preview').replaceChildren(img,p)};$('#clear-photo').onclick=clearPhoto;
const draft=safeRead('wardrobe-avatar-draft',{});for(const [id,key] of [['nickname','nickname'],['height','height'],['avatar-style','style'],['preference','preference']])if(draft[key])$('#'+id).value=draft[key];if(draft.savedAt)$('#draft-status').textContent='已恢复当前浏览器中的形象草稿。';
$('#profile-form').onsubmit=e=>{e.preventDefault();const d={nickname:$('#nickname').value.trim(),height:$('#height').value,style:$('#avatar-style').value,preference:$('#preference').value,savedAt:Date.now()};try{localStorage.setItem('wardrobe-avatar-draft',JSON.stringify(d));$('#draft-status').textContent='草稿已保存到当前浏览器。照片未保存或上传。';toast('形象草稿已保存')}catch{toast('浏览器无法保存草稿')}};$('#remove-draft').onclick=()=>{try{localStorage.removeItem('wardrobe-avatar-draft');$('#profile-form').reset();$('#draft-status').textContent='文字草稿已清除。';toast('草稿已清除')}catch{toast('清除失败，请检查浏览器存储')}};sync();

// Independent read-only detail views for the local avatar workflow.
function openAvatarDetail(title,entries,imageUrl){
 detailId=null;$('#toggle-fav').hidden=true;
 const body=$('#detail-content');body.replaceChildren();
 const heading=document.createElement('h2');heading.textContent=title;body.append(heading);
 if(imageUrl){const art=document.createElement('div');art.className='detail-art';const img=document.createElement('img');img.src=imageUrl;img.alt='当前选择的照片';art.append(img);body.append(art)}
 const list=document.createElement('dl');list.className='detail-fields';
 for(const [label,value] of entries){const dt=document.createElement('dt');dt.textContent=label;const dd=document.createElement('dd');dd.textContent=value;list.append(dt,dd)}
 body.append(list);$('#detail').showModal();
}
$('#view-photo').onclick=()=>{
 if(!photoUrl){openAvatarDetail('照片预览',[['当前状态','尚未选择照片，请先选择 JPG、PNG 或 WebP 图片。'],['保存方式','照片仅在本次页面中预览，不会上传或随草稿保存。']]);return}
 const file=$('#portrait').files[0];
 openAvatarDetail('照片详情',[['文件名',file?.name||'当前照片'],['大小',file?(file.size/1024/1024).toFixed(2)+' MB':'未知'],['状态','本地照片，尚未生成 AI 形象。']],photoUrl);
};
$('#view-draft').onclick=()=>{
 const saved=safeRead('wardrobe-avatar-draft',null);
 if(!saved){openAvatarDetail('形象草稿',[['当前状态','暂无已保存草稿。填写设置后点击“保存形象草稿”。']]);return}
 openAvatarDetail('已保存的形象草稿',[['形象昵称',saved.nickname||'未填写'],['身高',saved.height?saved.height+' cm':'未填写'],['形象风格',saved.style||'未填写'],['穿搭偏好',saved.preference||'未填写'],['保存时间',saved.savedAt?new Date(saved.savedAt).toLocaleString('zh-CN'):'未知'],['说明','显示最近一次保存的文字设置；未保存的修改不会显示在这里。照片不包含在草稿中。']]);
};

document.addEventListener('wardrobe-updated',sync);

// BEGIN navigation bindings: keep independent from backend availability.
function showPage(name){
 if(!['wardrobe','jewelry','avatar','stylist'].includes(name))name='wardrobe';
 $$('.page').forEach(p=>p.classList.toggle('active',p.id===name));
 $$('nav button').forEach(b=>{const active=b.dataset.page===name;b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 window.scrollTo(0,0);
}
$$('nav button').forEach(b=>b.onclick=()=>{if(location.hash==='#'+b.dataset.page)showPage(b.dataset.page);else location.hash=b.dataset.page});
window.addEventListener('hashchange',()=>showPage(location.hash.slice(1)));
showPage(location.hash.slice(1));
$$('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;$$('[data-filter]').forEach(t=>t.classList.toggle('selected',t===b));render()});
$('#search').oninput=render;
$('#sync').onclick=sync;
// END navigation bindings
