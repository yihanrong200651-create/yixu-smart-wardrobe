"""Generate an inactive n8n workflow; no credentials or provider assumptions."""
import json
from pathlib import Path
nodes=[]
def node(name,kind,params,x,version=4.2,**extra):
    nodes.append(dict(id=name,name=name,type='n8n-nodes-base.'+kind,typeVersion=version,position=[x,0],parameters=params,**extra))
node('接收单角度任务','webhook',dict(httpMethod='POST',path='wardrobe-studio-2d-v1',authentication='headerAuth',responseMode='onReceived',options={}),0,2,webhookId='wardrobe-studio-2d-v1')
node('部署地址_请配置','code',{'jsCode':"const id=$json.body?.task_id;if(!/^[0-9a-f-]{36}$/i.test(id))throw new Error('INVALID_TASK');return [{json:{task_id:id,backend_url:'http://host.docker.internal:3000',adapter_url:'http://IMAGE_ADAPTER_NOT_CONFIGURED/generate'}}];"},220,2)
def http(url,**kw):
    return dict(url=url,authentication='genericCredentialType',genericAuthType='httpHeaderAuth',options={'timeout':30000},**kw)
node('读取私有参考图','httpRequest',http("={{ $('部署地址_请配置').first().json.backend_url + '/internal/studio/tasks/' + $('部署地址_请配置').first().json.task_id + '/input' }}"),440,onError='continueErrorOutput')
node('图片API适配器_需实现','httpRequest',dict(**http("={{ $('部署地址_请配置').first().json.adapter_url }}",method='POST',sendBody=True,specifyBody='json',jsonBody='={{ JSON.stringify($json) }}'),**{}),660,onError='continueErrorOutput')
nodes[-1]['parameters']['options']={'timeout':240000,'response':{'response':{'responseFormat':'file','outputPropertyName':'data'}}}
node('保存真实图片','httpRequest',http("={{ $('部署地址_请配置').first().json.backend_url + '/internal/tasks/' + $('部署地址_请配置').first().json.task_id + '/results' }}",method='POST',sendHeaders=True,headerParameters={'parameters':[{'name':'Content-Type','value':'image/png'}]},sendBody=True,contentType='binaryData',inputDataFieldName='data'),880,onError='continueErrorOutput')
node('成功回写','httpRequest',http("={{ $('部署地址_请配置').first().json.backend_url + '/internal/tasks/' + $('部署地址_请配置').first().json.task_id + '/callback' }}",method='POST',sendBody=True,specifyBody='json',jsonBody="={{ JSON.stringify({status:'succeeded',output_asset_ids:[$json.asset_id]}) }}"),1100)
node('失败回写','httpRequest',http("={{ $('部署地址_请配置').first().json.backend_url + '/internal/tasks/' + $('部署地址_请配置').first().json.task_id + '/callback' }}",method='POST',sendBody=True,specifyBody='json',jsonBody='={"status":"failed","error":"图片处理失败，请在 n8n 核对执行记录"}'),880)
nodes[-1]['position']=[880,260]
connections={}
for a,b in zip(nodes[:5],nodes[1:6]):
    connections[a['name']]={'main':[[{'node':b['name'],'type':'main','index':0}]]}
for name in ['读取私有参考图','图片API适配器_需实现','保存真实图片']:
    connections[name]['main'].append([{'node':'失败回写','type':'main','index':0}])
workflow=dict(name='衣序_固定形象与多视图2D试穿_v1_待接API',active=False,nodes=nodes,connections=connections,settings={'executionOrder':'v1','executionTimeout':360,'saveDataSuccessExecution':'none','saveDataErrorExecution':'none','saveManualExecutions':False},pinData={})
Path(__file__).with_name('studio-2d.json').write_text(json.dumps(workflow,ensure_ascii=False,indent=2),encoding='utf-8')
