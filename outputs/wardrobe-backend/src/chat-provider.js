export function chatConfigured(env=process.env){return !!(env.N8N_CHAT_WEBHOOK_URL&&env.N8N_CHAT_TOKEN);}
export async function runChat(payload,{env=process.env,fetchImpl=fetch}={}){
  const fail=(status,code)=>Object.assign(new Error(code),{status,code});
  if(!chatConfigured(env))throw fail(503,'N8N_CHAT_NOT_CONFIGURED');
  let response;
  try{response=await fetchImpl(env.N8N_CHAT_WEBHOOK_URL,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json','X-Wardrobe-Token':env.N8N_CHAT_TOKEN},body:JSON.stringify(payload),signal:AbortSignal.timeout(45000)});}catch{throw fail(502,'N8N_CHAT_UNAVAILABLE');}
  if(!response.ok)throw fail(502,'N8N_CHAT_REQUEST_FAILED');
  let result;try{result=await response.json();}catch{throw fail(502,'PROVIDER_INVALID_RESPONSE');}
  if(typeof result.answer!=='string'||!result.answer.trim()||typeof result.conversation_id!=='string'||!result.conversation_id)throw fail(502,'PROVIDER_INVALID_RESPONSE');
  return result;
}
