import pathlib,json
p=pathlib.Path('outputs'); f=p/'dify-wardrobe-mvp.yml'; a=json.loads(f.read_text(encoding='utf-8')); a['workflow']['graph']['nodes'][2]['data']['prompt_template'][0]['text']+='\n输出前逐一核对完整 garments 列表。衣橱中已有的类别和单品不得列为缺少；正式整套搭配应包含已有的正式鞋。每次回答第一句必须声明这是演示衣橱。可选配饰称为可选补充，不作为必需缺失。'; f.write_text(json.dumps(a,ensure_ascii=False,indent=2),encoding='utf-8')
