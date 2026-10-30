import json
from pathlib import Path
p=Path(__file__).parent
w=json.loads((p/'衣物识别-抠图-AI展示.dify.yml').read_text(encoding='utf-8'))
nodes=w['workflow']['graph']['nodes']; ids={n['id'] for n in nodes}
assert len(ids)==len(nodes)==10
assert w['app']['mode']=='workflow'
env={e['name']:e for e in w['workflow']['environment_variables']}
assert env['RUN_ENABLED']['value']=='false'
assert all(e['value']=='' for e in env.values() if e['value_type']=='secret')
for e in w['workflow']['graph']['edges']:assert e['source'] in ids and e['target'] in ids
for n in nodes:
 for v in n['data'].get('variables',[]):
  if 'value_selector' in v:assert v['value_selector'][0] in ids|{'env'}
 if n['data']['type']=='code':compile(n['data']['code'],n['id'],'exec')
scope={};exec(next(n['data']['code'] for n in nodes if n['id']=='validate'),scope)
d={k:'' for k in ['name','category','color','pattern','sleeve','neckline','style','notes']};d.update(name='白衬衫',category='top',single_item=True,person_present=False)
assert json.loads(scope['main'](json.dumps(d))['features_json'])['name']=='白衬衫'
for patch in [{'single_item':False},{'person_present':True},{'category':'unknown'},{'name':1},{'color':['blue']}]:
 try:scope['main'](json.dumps({**d,**patch}))
 except ValueError:pass
 else:raise AssertionError(patch)
gate={};exec(next(n['data']['code'] for n in nodes if n['id']=='gate'),gate)
try:gate['main']('false')
except ValueError:pass
else:raise AssertionError('unconfigured workflow must stop')
assert gate['main']('true')['ready']=='ready'
print('PASS: graph, references, blank credentials, disabled gate, valid recognition and 5 invalid cases')
