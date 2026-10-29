from pathlib import Path
from html.parser import HTMLParser
import hashlib
root=Path(r'E:\codex\衣序智能衣橱')
out=root/'outputs'; dist=root/'work/wardrobe-site/dist'
class Check(HTMLParser):
 def __init__(self): super().__init__();self.ids=[];self.assets=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if 'id' in a:self.ids.append(a['id'])
  if tag=='script' and 'src' in a:self.assets.append(a['src'])
  if tag=='link' and a.get('rel')=='stylesheet':self.assets.append(a['href'])
c=Check();c.feed((out/'衣序-智能衣橱.html').read_text(encoding='utf-8-sig'))
assert len(c.ids)==len(set(c.ids))
for i in ['garment-grid','jewelry-grid','view-photo','view-draft','detail','search','profile-form']:assert i in c.ids
for f in c.assets:
 if f.startswith('http://') or f.startswith('https://'): continue
 assert (out/f).is_file(),f
for f in ['app.js','client.js','intake.js','enhance.js','enhance.css','polish.css']:
 assert (out/f).read_bytes()==(dist/f).read_bytes()
print('PASS: unique IDs, retained feature hooks, local assets, synchronized copies')

assert (out/'衣序-智能衣橱.html').read_bytes()==(dist/'index.html').read_bytes()
