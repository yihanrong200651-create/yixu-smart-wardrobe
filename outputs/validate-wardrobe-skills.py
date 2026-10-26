import json,re,zipfile,hashlib
from pathlib import Path
p=Path(__file__).resolve().parent/'wardrobe-skills-v1'
catalog=json.loads((p/'catalog.json').read_text(encoding='utf-8'))
for c in catalog:
 d=p/c['id']; text=(d/'SKILL.md').read_text(encoding='utf-8')
 assert text.startswith('---\nname: '+c['id']+'\ndescription: ')
 assert re.fullmatch('[a-z0-9-]+',c['id']) and len(c['id'])<64
 for ref in re.findall(r'\]\((references/[^)]+)\)',text): assert (d/ref).is_file()
 s=json.loads((d/'references/output.schema.json').read_text(encoding='utf-8'))
 assert s['properties']['skill_id']['const']==c['id']
 assert set(s['required'])==set(s['properties'])
 assert hashlib.sha256((p/c['download']).read_bytes()).hexdigest()==c['sha256']
 with zipfile.ZipFile(p/c['download']) as z:
  assert z.testzip() is None
  assert len(z.namelist())==5
  assert all(n.startswith(c['id']+'/') and '..' not in n.split('/') for n in z.namelist())
report={'local_structure_checks':'passed','packages':5,'checks':['entrypoint metadata','reference paths','JSON parse and schema field consistency','ZIP integrity and path safety','catalog hashes'],'bundled_validator':'not_run_missing_PyYAML','model_behavior':'not_tested','website_integration':'not_implemented'}
(p/'validation.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
with zipfile.ZipFile(p.parent/'衣序五个技能包-v1.zip','w',zipfile.ZIP_DEFLATED) as z:
 for f in p.rglob('*'):
  if f.is_file(): z.write(f,f.relative_to(p))
print(json.dumps(report))
