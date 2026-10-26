from pathlib import Path
root=Path(r'E:\codex\衣序智能衣橱')
p=root/'outputs/app.js';s=p.read_text(encoding='utf-8-sig')
s=s.replace("info.append(title,meta,id);", "let action=document.createElement('span');action.className='detail-link';action.textContent='查看详情 →';info.append(title,meta,id,action);")
s=s.replace("function openDetail(g){detailId=", "function openDetail(g){$('#toggle-fav').hidden=false;detailId=")
s += '''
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
'''
p.write_text(s,encoding='utf-8')
h=root/'outputs/衣序-智能衣橱.html';t=h.read_text(encoding='utf-8-sig')
t=t.replace('</style>', '.detail-link{display:block;margin-top:16px;color:var(--green);font-size:13px;font-weight:600;border-top:1px solid var(--line);padding-top:12px}.detail-fields{display:grid;grid-template-columns:90px 1fr;gap:12px;font-size:14px;line-height:1.7}.detail-fields dt{color:var(--muted)}.detail-fields dd{margin:0;overflow-wrap:anywhere}dialog{max-height:85vh;overflow:auto}[hidden]{display:none!important}</style>')
t=t.replace('<button id="clear-photo"', '<button id="view-photo" type="button" class="btn light" style="margin-top:12px">查看照片</button><button id="clear-photo"')
t=t.replace('<button type="button" class="btn light" id="remove-draft">','<button type="button" class="btn light" id="view-draft">查看已保存草稿</button><button type="button" class="btn light" id="remove-draft">')
t=t.replace('<dialog id="detail">','<dialog id="detail" aria-label="详情">')
h.write_text(t,encoding='utf-8')
(root/'work/wardrobe-site/dist/app.js').write_text(s,encoding='utf-8')
(root/'work/wardrobe-site/dist/index.html').write_text(t,encoding='utf-8')
assert t.count('id="view-photo"')==1 and t.count('id="view-draft"')==1
assert "查看详情 →" in s
print('Updated both frontend copies; unique button IDs verified.')
