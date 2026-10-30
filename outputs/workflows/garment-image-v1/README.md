# 衣序图片工作流 V1（Dify 导入草稿）

文件：衣物识别-抠图-AI展示.dify.yml。使用 JSON 写法的 YAML，沿用项目已有 Dify DSL 0.3.0 格式。
状态：已生成文件并完成离线校验；未导入 Dify 云端、未发布、未调用真实 API。不同 Dify 版本可能要求迁移或重新选择模型插件。

## 流程
原图上传 → 配置开关 → GPT视觉识别 → 结果校验 → remove.bg去背景 → HTTP状态检查 → AI图片编辑 → HTTP状态检查 → 待确认标记 → 输出。
输出分别保留原图、抠图文件、AI图、衣物特征JSON。不会写数据库；后端应检查三个图片结果并展示，等用户明确确认才入库。

## 导入与配置
1. Dify 工作室 → 导入 DSL 文件 → 选择本目录 .yml；新建独立 Workflow，不覆盖已有穿搭聊天。
2. 配置模型供应商，在“GPT识别衣物”节点选择实际账户支持图片输入的模型。模板中的 gpt-4o-mini 仅为可替换占位，不代表你的中转站支持它，也不复用聊天模型密钥。
3. 在 Dify 环境变量中填写 REMOVE_BG_API_KEY（secret）。本版使用 remove.bg preview PNG，不适合从穿着人物上分离衣服。
4. 填写 IMAGE_EDIT_URL、IMAGE_EDIT_API_KEY（secret）、IMAGE_EDIT_MODEL，并依据实际供应商适配图片编辑节点。
5. 完成检查后，把 RUN_ENABLED 从 false 改为 true，再预览运行。默认会在调用付费模型前停止。
6. 使用非敏感示例图片确认成功后再发布。导出DSL备份时不要包含secret值。

## 图片编辑接口是待适配项
尚未确定供应商，因此没有虚构可运行的生图 URL。
当前节点约定：HTTPS POST；Bearer认证；multipart/form-data字段 image（抠图文件）、model、prompt；同步返回 HTTP200 和 image/png 或 image/jpeg 图片二进制。
不要手工设置multipart的Content-Type，交给HTTP节点生成boundary。
如果你的GPT图片编辑服务返回JSON中的URL或b64_json，需要添加下载/解码处理；如果返回task_id，需异步轮询或回调。仅填密钥不能自动解决这些协议差异。
“文字生图”接口不能替代“参考图编辑”；确认服务支持上传参考图片后才选择。
去背景失败会停止流程；付费节点均禁用自动重试。响应缺少有效图片时后端不得入库。

## 范围与数据
仅单件平铺/挂拍，人物和多件照片会停止并提示。人物服装分割需另外接入分割服务，不能用普通背景移除冒充。
AI图可能改变细节，不推断真实尺码、品牌、材质；标注为AI生成示意。
公开网页不能持有供应商密钥。网站后端后续使用独立 DIFY_IMAGE_WORKFLOW_KEY 调用 /files/upload 和 /workflows/run（后端适配已实现，配置并发布后待真实联调），保持当前文字聊天密钥独立。
Dify Cloud文件上传可由后端主动发起，无需公开本机127.0.0.1；平台生成图片需由后端下载检查并保存至私有存储。

## 验证
运行 python -X utf8 test_workflow.py，检查结构、引用、默认禁用、凭据为空、视觉校验成功/失败分支。
尚未验证云端DSL导入兼容性和真实图片效果。后端配置独立 DIFY_IMAGE_WORKFLOW_KEY 后会调用此工作流；仅导入此文件不会自行替换网站流程。
