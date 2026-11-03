# 分阶段衣物入库与抠图工作流 v1

这是可导入本地 n8n 的未发布模板，不是已联调的图片服务。属性识别阶段的后端与前端已接入代码；入库后抠图协议仍待实现。现有聊天工作流保持运行。

## 01 属性识别
后端请求 → 校验图片输入 → 启用开关 → 视觉模型 API 直接识别 → 校验结构化属性 → 返回 awaiting_attribute_confirmation。

- Webhook: POST /webhook/wardrobe-attributes-v1（发布后可用）。
- Header: X-Wardrobe-Token，绑定现有“衣序后端到本地n8n”凭据。仅供可信后端调用，不向浏览器暴露 token。
- Body: user_id、source_asset_id、image_data。后端检查图片归属并读取私有图片，使用 PNG/JPEG/WebP 的 base64 data URL 传入本地 n8n，再由模型 API 读取。不需要公开私有图片链接；模型供应商需支持 data URL 图片输入。工作流不保存执行数据。
- API①：n8n 直接调用 OpenAI-compatible /responses 图片识别接口，不经过 Dify。
- 在“识别配置_接入后开启”节点填写 BASE_URL（例如供应商给出的 HTTPS /v1 基础地址）和 MODEL（确实支持图片输入的模型名）。该地址只由管理员配置，不能从用户请求动态指定。
- 在“API①_直接调用视觉模型”节点选择 Header Auth 凭据：Name=Authorization，Value=Bearer 加空格加模型 API Key；建议凭据名称为“衣序视觉识别”。密钥仅填 n8n Credentials，不填 Code 节点或工作流 JSON。
- 模板使用 Responses 协议：input_text/input_image、text.format=json_object、stream=false、store=false；从 output 中的 assistant message / output_text 提取 JSON。响应和消息必须 completed；拒答、截断及不合法 JSON 均失败，不直接入库。默认地址 https://wawazz.xyz/v1，模型仍须填写该分组支持图片输入的准确 ID；此迁移不代表供应商视觉能力已通过实测。
- 模型输出 JSON 字段：name、category（top/bottom/dress/outerwear/shoes/bag/accessory/unknown）、color、pattern、material、style、season、uncertain_fields（字符串数组）。除名称和类别外属性允许 null；不确定材质等不要猜测。多件目标不明确时返回 unknown 和 target 待确认项。
- 暂不需要 Dify 属性识别应用及其密钥；Dify 仍用于现有穿搭聊天链路。
- 返回 suggestion、source_asset_id、saved=false、cutout_started=false。无任何写入衣橱节点。前端让用户改属性并显式确认，再由后端创建正式衣物记录；unknown 须在入库前修正。

## 02 已入库后的抠图
后端请求 → 明确 basic/advanced → 启用开关 → 后端校验并领取任务 → 基础/精细分支 → 返回 awaiting_image_confirmation。

- Webhook: POST /webhook/wardrobe-cutout-v1（发布后可用），相同入口鉴权。
- Body: user_id、garment_id、job_id、mode（basic 或 advanced）。不接受前端自报 confirmed=true 作为入库证据。
- API②（内部接口，不是大模型）：占位 https://backend.invalid/internal/cutout/claim。需后端实现：验证衣物已经确认入库且属于该用户，原子领取 job_id 防止重复付费，核对选定模式；返回 authorized=true、confirmed=true、job_claimed=true 及完全匹配的 user_id/garment_id/job_id/mode、短期 image_url、精细模式 target_description。
- Docker 不能通过 localhost 访问宿主机后端；当前后端只监听宿主机回环。需另行实现安全的容器到后端连接，不能只把 URL 改成 host.docker.internal 就声称已通。内部接口配置单独 Header Auth，禁止使用浏览器用户 token 替代服务凭据。
- API③：基础 remove.bg，Header Auth Name=X-Api-Key，Value=服务密钥。multipart image_url,size=preview,format=png，返回 PNG 二进制。其他低成本服务需按其文档替换节点；不要求使用通用大模型。
- API④：精细分割/图像编辑，占位 https://image-provider.invalid/garment-extract。当前约定 JSON 输入 image_url,target_description,mode,output_format，输出 PNG/JPEG 二进制。这是待适配协议，不能直接假定 OpenAI 或任意中转商支持。确定供应商后配置地址、鉴权、模型、请求格式及响应转换；若异步服务，还需提交任务/限次数轮询/超时处理节点。
- 两分支都输出图片二进制字段 image，再转换为最多 8MB 的 image_base64 返回后端。精细结果标记 ai_reconstructed=true、AI重建展示图；不宣称还原不可见细节。
- 不自动升级到精细模式、不自动重试付费请求。用户必须明确选择。后端保存待确认图片，前端预览后才采用；原图及已入库属性不被替换。
- 后端需维护任务失败/超时/未知状态并允许人工重试；领取成功后返回超时不能立即重复调用，须核对服务执行状态。本模板尚未实现持久任务队列及失败回调。

## 启用顺序
1. 配置 API①/③/④ 凭据与模型，并实现 API②及图片访问桥接。
2. 接入前端属性确认、入库、模式选择、图片预览四步。
3. 用演示图片分别验证识别、取消不入库、未确认拒绝、跨用户拒绝、简单/复杂分流、失败保留原图。
4. 将两条配置 Code 节点 RUN_ENABLED=false 改为 true，完成测试后发布。当前保持未发布，避免误调用收费服务。

测试：node test.mjs；生成：python build.py。生成器会覆盖 JSON，请同时维护生成器。

2026-11-03：网站 /api/garment-analysis 已改为属性识别专用，不再在入库前抠图。配置 N8N_ATTRIBUTES_WEBHOOK_URL 并发布已配置的工作流后方可启用；密钥缺失时保留手动原图入库。识别阶段返回原图 asset_id，确认保存仍通过 /api/garments。识别与后续抠图服务均未完成真实 API 联调。
