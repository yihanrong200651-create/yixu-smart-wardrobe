// Auth tokens stay in memory. All model requests go through our own backend.
window.wardrobeAPI=(()=>{
 let token=null,user=null,conversation=null,busy=false,configured=false,epoch=0;
 const $=s=>document.querySelector(s);
 const messages={DIFY_NOT_CONFIGURED:'后端尚未配置 Dify API Key。',INVALID_LOGIN:'邮箱或密码不正确。',EMAIL_EXISTS:'此邮箱已注册，请登录。',AUTH_REQUIRED:'请先登录。',SESSION_EXPIRED:'登录已过期，请重新登录。',VALIDATION_ERROR:'请检查输入；注册密码至少 12 位。',RATE_LIMITED:'操作过于频繁，请稍后再试。',PROVIDER_REQUEST_FAILED:'Dify 请求失败，请检查后端应用配置。',PROVIDER_INVALID_RESPONSE:'Dify 返回格式不正确。',CONVERSATION_NOT_FOUND:'会话不存在，请开始新对话。'};
 async function request(route,options={}){
  if(location.protocol==='file:')throw new Error('请启动本地后端，再通过 http://127.0.0.1:3000 使用登录和聊天。');
  let r;try{r=await fetch(route,{...options,headers:{...(options.body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{}),...options.headers},signal:AbortSignal.timeout(options.timeout||55000)});}catch{throw new Error('请求未完成，请检查后端连接；聊天超时请勿连续发送。')}
  const data=r.status===204?null:(r.ok&&options.responseType==='blob'?await r.blob():await r.json());
  if(!r.ok){if(r.status===401&&token){clear();}throw Object.assign(new Error(messages[data?.error]||'服务暂时不可用，请稍后再试。'),{code:data?.error})}
  return data;
 }
 function controls(){ $('#chat-send').disabled=!token||busy||!configured;$('#chat-new').disabled=busy;$('#account-logout').disabled=busy; }
 function clear(){epoch++;token=null;user=null;conversation=null;$('#chat-log').replaceChildren();$('#account-form').hidden=false;$('#account-session').hidden=true;controls();document.dispatchEvent(new Event('wardrobe-auth'));}
 function add(role,text){const el=document.createElement('div');el.className='chat-message '+role;el.textContent=(role==='user'?'你':'衣序助手')+'：\n'+text;$('#chat-log').append(el);el.scrollIntoView({block:'nearest'});}
 async function status(){try{const d=await request('/api/status');configured=d.chatConfigured;$('#connection-status').textContent='数据库已连接 · '+(configured?'Dify 已配置（实际回复仍需验证）':'Dify 待配置');}catch(e){$('#connection-status').textContent=e.message;}controls();}
 document.addEventListener('DOMContentLoaded',()=>{
  status();
  $('#account-form').onsubmit=async e=>{e.preventDefault();const buttons=[...e.currentTarget.querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);$('#account-status').textContent='正在连接…';try{const d=await request('/api/auth/'+(e.submitter?.value==='register'?'register':'login'),{method:'POST',body:JSON.stringify({email:$('#account-email').value.trim(),password:$('#account-password').value})});token=d.token;user=d.user;epoch++;conversation=null;$('#chat-log').replaceChildren();$('#account-password').value='';$('#account-form').hidden=true;$('#account-session').hidden=false;$('#account-identity').textContent='已登录：'+user.email;$('#account-status').textContent='登录成功，衣橱已切换为你的个人数据。';document.dispatchEvent(new Event('wardrobe-auth'));await status();}catch(e){$('#account-status').textContent=e.message;}finally{buttons.forEach(b=>b.disabled=false);controls();}};
  $('#account-logout').onclick=async()=>{try{await request('/api/auth/logout',{method:'POST'});clear();$('#account-status').textContent='已退出登录。';}catch(e){$('#account-status').textContent=e.message;}};
  $('#chat-new').onclick=()=>{conversation=null;$('#chat-log').replaceChildren();$('#chat-status').textContent='已开始新对话。';};
  $('#chat-form').onsubmit=async e=>{e.preventDefault();if(!token||busy)return;const input=$('#chat-message'),message=input.value.trim();if(!message)return;busy=true;controls();const generation=epoch;add('user',message);input.value='';$('#chat-status').textContent='正在根据你的衣橱思考…';try{const d=await request('/api/chat',{method:'POST',body:JSON.stringify({message,...(conversation?{conversation_id:conversation}:{})})});if(generation!==epoch)return;conversation=d.conversation_id;add('assistant',d.answer);$('#chat-status').textContent='回复完成。';}catch(e){$('#chat-status').textContent=e.message;input.value=message;}finally{busy=false;controls();}};
 });
 return {request,get signedIn(){return !!token;},get userId(){return user?.id;}};
})();
