# 衣序后端 · 可运行开发基础版

本地开发版已接入网页登录、个人衣橱读取和站内 Dify 多轮聊天，尚未部署公网。Dify 工作流已改用个人衣橱输入，n8n 图片生成流程仍需单独接入服务。
技术：Node.js 22+、Express 5、PostgreSQL、私有本地文件目录。对象存储当前为本地磁盘实现；尚未实现COS/S3适配器。

## 启动
需要安装Node.js和PostgreSQL；可选Docker Desktop启动数据库。
在此文件夹终端执行：

```powershell
Copy-Item .env.example .env
npm install
# 编辑 .env：设置强随机 POSTGRES_PASSWORD，DATABASE_URL中的密码与它一致
# 密码包含特殊字符时，要在DATABASE_URL中进行URL编码
# 已有PostgreSQL则跳过Docker，并配置自己的DATABASE_URL
docker compose up -d
npm run migrate
npm test
npm start
```

后端默认监听127.0.0.1:3000。GET /health检查数据库。
启动后打开 http://127.0.0.1:3000/#stylist，在网页注册或登录后聊天。前后端由同一服务提供，FRONTEND_ORIGIN填写http://127.0.0.1:3000。file://仅用于离线预览。
已有本机配置时不要覆盖 .env，也不需要再次启动 Docker；直接 npm start 即可。
部署公网时使用HTTPS反向代理，并保持上传目录和数据库私有。TRUST_PROXY仅在可信反向代理后设为true。
.env不要提交、发到聊天或写进前端。

## 登录与身份
POST /api/auth/register：{"email":"demo@example.com","password":"a-long-password-at-least-12"}
POST /api/auth/login：相同字段。
返回token、有效期和用户信息；后续请求Authorization: Bearer <token>。令牌只保存哈希到数据库，7天到期。
POST /api/auth/logout撤销当前会话；GET /api/me获取用户身份。
前端令牌保存在内存，刷新后重新登录；当前没有HttpOnly Cookie登录实现。未登录时显示演示衣物，登录后只读取本人衣物。网页已提供上传和确认入库表单，可使用原图手动入库；配置图片 API 后可识别并抠图。详见 [图片工作流](IMAGE-WORKFLOW.md)。

## 衣物、首饰和文件
POST /api/assets?purpose=garment：直接发送图片二进制，Content-Type为image/jpeg、image/png或image/webp，最大8MB。人物照片用purpose=portrait。
返回id。不要发送multipart/form-data，此版本使用原始二进制上传。
GET /api/assets/:id：携带登录令牌下载图片；前端fetch成Blob再创建Object URL展示，不把token放URL。
DELETE /api/assets/:id：未被业务记录引用的文件可删除。文件类型按魔数校验，未执行图片解码/病毒扫描。

POST /api/garments：
{"name":"白衬衫","category":"top","tags":["通勤"],"attributes":{"color":"白色","season":"春秋"},"asset_id":"上传返回的UUID"}
GET /api/garments?category=top&q=衬衫：查询本人衣物，最多200件。
PATCH /api/garments/:id修改；DELETE /api/garments/:id删除记录，不自动删除图片。
首饰支持jewelry、necklace、earrings、ring、bracelet、watch、brooch，配饰为accessory。

## 人物档案与参数版本
POST /api/avatars：{"name":"我的日常形象"}
GET /api/avatars列出本人档案。
POST /api/avatars/:id/versions：
{"parameters":{"height_cm":170,"shoulder_width_cm":40,"chest_cm":90,"waist_cm":72,"hips_cm":94,"inseam_cm":78,"face_shape":"椭圆","eyes":"杏眼","hair_style":"短发","hair_color":"黑色","style":"自然写实"},"reference_asset_ids":["本人照片UUID"]}
GET /api/avatars/:id/versions获取版本。
支持眉形、鼻型、唇形、肤色、姿态、躯干长度等字段；详见src/validation.js。
保存参数不等于生成形象。尺寸边界仅是输入校验，不保证真实人体拟合。

## 网站内Dify聊天
POST /api/chat：{"message":"明天面试，推荐穿搭"}
返回answer和本地conversation_id；下一轮传入该conversation_id。
配置DIFY_API_KEY及DIFY_BASE_URL。

重新配置其他Dify应用时，Chatflow要求：
1. Start定义paragraph输入变量wardrobe_json。
2. LLM系统提示词读取{{#start节点ID.wardrobe_json#}}，作为唯一衣橱来源。
3. 删除原演示衣橱HTTP查询节点，避免继续读取共享演示数据。
4. 开启对话记忆，发布此Chatflow，再使用它的应用API密钥。
代码只由登录身份读取本人衣橱，网页不能指定其他用户ID。
推荐结果目前是文本，没有独立的结构化推荐ID校验。没有启用流式回复，先使用blocking。

## n8n生成任务
POST /api/tasks：
{"type":"tryon","garment_ids":["衣物UUID"],"avatar_version_id":"人物版本UUID"}
支持garment_process、avatar_generate、tryon。
GET /api/tasks/:id获取状态。未配置n8n时返回503 N8N_NOT_CONFIGURED，不模拟成功。
配置N8N_TASK_WEBHOOK_URL、N8N_TASK_TOKEN、N8N_CALLBACK_TOKEN，两个令牌需不同的强随机值。

n8n工作流契约：
1. Webhook验证Authorization Bearer N8N_TASK_TOKEN。
2. 接收task_id及引用ID，尽快返回JSON确认；以task_id去重，重复请求不可重复扣费。
3. 使用N8N_CALLBACK_TOKEN调用后端GET /internal/tasks/:id/context获取人物参数和衣物。
4. GET /internal/tasks/:id/assets/:assetId读取该任务允许的图片，不能读取任意用户文件。
5. 调用已选定的图像服务。供应商如只接受公开URL，需要后续增加私有对象存储短期签名URL，当前不具备该功能。
6. POST /internal/tasks/:id/results上传结果图片二进制，返回asset_id。
7. POST /internal/tasks/:id/callback：{"status":"succeeded","output_asset_ids":["结果UUID"]}；或processing / failed，失败可附error。
内部接口均需Authorization Bearer N8N_CALLBACK_TOKEN，仅供服务端访问。
公网n8n Cloud不能访问本机127.0.0.1；需要正式HTTPS部署后才可联调。
任务提交超时标记dispatch_unknown：供应商可能已收到任务，需要核对后再重试，不自动重复提交。

## 检查与限制
已安装依赖并使用真实 PostgreSQL 17.11 独立测试实例完成 HTTP 联调：34项HTTP状态检查及对应数据断言、3项基础安全测试全部通过。修复了隐藏存储目录下读取图片返回404的问题。尚未进行Dify/n8n外部在线联调。
这是开发基础版，上线前还需：
- 数据库端到端测试（特别是跨用户访问）；任务回调重放/并发测试。
- 文件真实解码、像素尺寸检查、并发存储额度控制、结果上传额度。
- Redis共享限流、会话清理、业务日志与监控、备份、邮箱验证/找回密码。
- 对象存储适配、删除人物及任务引用、数据保留策略、孤立文件清理。
- 生成供应商适配、服务端结构化推荐校验、调用费用上限。
- 任务输入快照与固定参考版本，避免执行中衣物被编辑。
- 当前服务令牌可访问所有任务，是可信n8n调度凭据；不要提供给网页或普通用户。

本次仅生成代码，不产生云服务费用。


## 本机集成测试
运行 npm run test:integration。默认调用 F:\PostgreSQL\17\bin 内的程序，可用 PG_BIN 环境变量覆盖。测试数据库监听127.0.0.1:55432，测试后端监听3301，使用随机测试密码；不使用你现有2006端口的数据库，也不需要管理员密码。运行前确保这两个测试端口空闲。测试后停止实例，临时记录保留在 .test-runtime/，不会加入代码包。
