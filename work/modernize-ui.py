from pathlib import Path
p=Path(r'E:\codex\衣序智能衣橱\work\wardrobe-site')
backup=p/'backup-before-modern';backup.mkdir(exist_ok=True)
for f in ['dist/index.html','src/polish.css','src/enhance.jsx']:(backup/Path(f).name).write_bytes((p/f).read_bytes())
f=p/'dist/index.html';s=f.read_text(encoding='utf-8-sig')
replacements={'你的衣橱，<br>值得被重新发现。':'我的衣橱','细节，让风格完整。':'首饰与配饰','为你的 AI 形象，<br>准备第一张照片。':'我的 AI 形象','今天，想怎么穿？':'穿搭助手','从已有的单品出发，找到适合今天的搭配。<br>衣服、鞋履与首饰，在这里各就其位。':'管理你的单品，发现新的搭配可能。','MY PERSONAL COLLECTION':'衣序工作台','A LITTLE ORDER, A LOT OF POSSIBILITY':'COLLECTION','THE FINISHING TOUCH':'ACCESSORIES','YOUR DIGITAL SELF':'PERSONAL AVATAR','A CONVERSATION WITH YOUR WARDROBE':'AI STYLIST','开始搭配 <span>↗</span>':'获取穿搭建议 <span>↗</span>','管理演示衣橱 ↗':'管理演示记录 ↗'}
for a,b in replacements.items():s=s.replace(a,b)
s=s.replace('<div id="jewelry-grid" class="grid">','<div class="section-toolbar"><div><h2>全部首饰</h2><p>点击单品查看详情与收藏</p></div><a href="#wardrobe" class="btn light">返回我的衣橱</a></div><div id="jewelry-grid" class="grid">')
f.write_text(s,encoding='utf-8')
f=p/'src/enhance.jsx';s=f.read_text(encoding='utf-8-sig').replace('color="#254535" shineColor="#ac824a"','color="#18243b" shineColor="#5473ee"');f.write_text(s,encoding='utf-8')
