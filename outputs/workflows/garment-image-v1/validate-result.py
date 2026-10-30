import json
def main(raw: str) -> dict:
    d=json.loads(raw)
    if not isinstance(d,dict) or d.get("single_item") is not True or d.get("person_present") is not False:
        raise ValueError("需要无人物的单件平铺或挂拍照片；本版不支持人物服装分割、多件拆分。")
    allowed="top bottom skirt dress outerwear shoes bag accessory jewelry necklace earrings ring bracelet watch brooch".split()
    if d.get("category") not in allowed:
        raise ValueError("类别无效，请重新识别或人工填写")
    fields=["name","category","color","pattern","sleeve","neckline","style","notes"]
    for k in fields:
        if not isinstance(d.get(k),str) or len(d[k])>500:
            raise ValueError("识别结果字段不合法: "+k)
    if not d["name"].strip():
        raise ValueError("衣物名称不能为空")
    return {"features_json":json.dumps({k:d[k] for k in fields},ensure_ascii=False)}
