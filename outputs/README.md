# AI衣橱第一版：当前交付状态

聊天入口：https://udify.app/chat/oroAd7HUVQ6GgWXm
Dify编辑：https://cloud.dify.ai/app/881b9fcd-3b88-406d-aee2-0205d1005107/workflow
衣橱查询：https://xixiyi.app.n8n.cloud/workflow/xoMD5708WBr0occJ
属性入库测试：https://xixiyi.app.n8n.cloud/workflow/4cIOVDBQ0BtoixR4
衣橱表：https://xixiyi.app.n8n.cloud/projects/tsPU9PzDYJPnUZqY/datatables/qQCZ5S2kb3gnFFnf

## 已完成
- n8n内置衣橱表，六件DEMO衣物。
- 查询工作流已发布，Dify通过HTTP读取表中数据。
- 属性入库手动工作流，校验类别并按garment_id更新或新增；同一ID重复运行不重复新增。
- Dify中文造型师Chatflow，场景推荐及10轮记忆窗口，已发布。
- 面试推荐、多轮保留黑西裤并更换上衣、实时读取新增灰西装外套均实测成功。

## 使用
打开聊天入口，输入「明天面试，推荐完整穿搭」；再输入「保留黑西裤，换休闲上衣」。
修改演示衣物可在n8n数据表手动编辑，或编辑属性入库工作流的「演示衣物输入」后运行。
只输入演示数据：查询接口暂未鉴权，不可把个人照片或真实私人衣橱写入此表。

## 尚未完成
真实照片上传、对象存储、自动视觉识别、抠图、2D人物、虚拟试穿，以及真实用户鉴权和隔离。用户尚未选定服务，n8n尚无外部凭据。当前不是完整图片闭环MVP。
推荐结果仍由模型生成，尚未加入独立的结构化ID校验节点；不能保证所有输出始终符合约束。

## 下一步接入要求
1. 选择对象存储，配置私有访问和短期签名URL；真实业务使用鉴权后端。
2. 选择抠图接口并在n8n凭据管理配置密钥；将衣物原图和透明PNG分别保存。
3. 接入视觉识别，将属性置为待确认，用户确认后入库。
4. 选定试穿API，以人物图片＋单件上衣测试；异步提交、轮询或回调、保存结果。
5. 加入真实用户隔离、成本控制、删除和异常处理后再上线私人图片。

试穿可评估fal.ai的FASHN接口：https://fal.ai/models/fal-ai/fashn/tryon/v1.6/api
存储可评估Supabase Storage：https://supabase.com/docs/guides/storage
以上仅候选，不代表已开通、已测试效果或已产生付费。

## 备份
n8n-wardrobe-query.json、n8n-garment-intake.json、dify-wardrobe-mvp.yml是可导入配置。
配置引用当前数据表ID；导入其他工作区时需重新选择表。
