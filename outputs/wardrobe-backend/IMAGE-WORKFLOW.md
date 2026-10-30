# 衣物入库工作流 V1

范围：单件平铺或挂拍。暂不支持人物穿着分割、多件拆分和遮挡补全。

网页选择图片 → 登录身份验证 → 原图私有存储 → 图片模型识别 → 检查是否单件且无人物 → remove.bg 去背景 → 结果私有存储 → 网页编辑确认 → POST /api/garments → PostgreSQL → 衣橱和 Dify 使用。

## 为什么先在后端执行
当前后端只监听 127.0.0.1，n8n Cloud 不能访问本机私有图片。V1 在本地 Node 后端串联 API，没有新建或发布 n8n 云端工作流。无需暴露本机数据库，也不需要公开图片 URL。后续部署 HTTPS 后可把这段编排迁移到 n8n。

## 在后端 .env 配置（不要提交密钥）
- VISION_BASE_URL：支持图片 data URL 和 JSON 输出的 OpenAI-compatible API 根地址，必须 HTTPS，通常以 /v1 结尾；不要填 Dify 应用 URL。
- VISION_API_KEY：该识别服务密钥，不是 Dify 应用密钥。
- VISION_MODEL：服务商确认支持图片输入的模型 ID，不能仅凭文字聊天成功判断。
- REMOVE_BG_API_KEY：remove.bg API 密钥。当前请求 preview PNG，先验证效果，不自动升级高清。

配置后重启后端。账号授权、额度和图片输入兼容性需真实 API 联调。官方文档：https://www.remove.bg/api 。该服务已公告后续迁移，正式选购前核对账号可用性；供应商适配集中在 src/garment-analysis.js，便于替换。

## 接口
POST /api/assets?purpose=garment 上传二进制 → asset.id。
POST /api/garment-analysis，JSON {"asset_id":"本人图片UUID"} → suggestion、asset_id（抠图）、source_asset_id、notes、requires_confirmation。
GET /api/assets/:id 必须携带登录令牌。
POST /api/garments 明确确认后入库；识别接口不会自动新增衣物。

## 失败与边界
- 未配置 API 返回503，不会调用服务；网页可手动填写、原图入库。
- 人物/多件判断为模型判断，不能保证准确；用户必须检查结果。
- 每用户每分钟最多3次分析，只允许1个分析请求同时运行；不自动重试收费请求。
- 每个外部请求超时20秒。失败不伪装成功，原图仍可使用。
- 上传及抠图文件计入账号存储；放弃或重试留下的未引用文件目前需通过 DELETE /api/assets/:id 清理，尚无自动过期清理。
- 采用图片魔数和大小校验，尚未增加完整解码验证；去背景质量需真实照片验收。
- 本轮仅自动化测试模拟供应商协议及数据库接口；没有密钥，未验证真实抠图效果。

## 验收
1. 未登录禁止上传，其他账号不能分析或读取图片。
2. 未配置时明确提示，可手动确认原图入库。
3. 配置后使用单件照片，确认图片、类别、颜色正确，手动修改后入库。
4. 刷新衣橱出现真实图片，未点确认时不出现新衣物。
5. 多件或人物照片返回提示，不进入抠图步骤。


## Dify前后端连接（新增）
配置独立的 DIFY_IMAGE_WORKFLOW_KEY 后，/api/garment-analysis 优先走 Dify 图片 Workflow；未配置时仍支持原来的直连识别+抠图。DIFY_IMAGE_BASE_URL 默认为 https://api.dify.ai/v1，不复用聊天应用密钥。
后端主动上传文件并运行 /workflows/run，网页无需访问云端凭据。结果需满足仓库DSL的 outputs：status=awaiting_user_confirmation、features_json、cutout_files[0].url、ai_files[0].url。
工作流必须先在Dify导入、配置、发布。当前仅完成适配代码与模拟测试，未验证真实云端运行。
输出图片仅下载同源HTTPS地址，或管理员在 DIFY_IMAGE_FILE_ORIGINS 中设置的逗号分隔精确HTTPS来源；默认拒绝其他域名、重定向和URL内凭据。不要在此配置用户提供的任意地址。下载不携带Dify API密钥。
接口总时限150秒，网页等待180秒；超时先检查Dify执行记录，不自动重试收费流程。后续高耗时任务应改为持久化异步队列。
网页分别预览抠图与AI图片；确认时主图使用抠图，attributes.source_asset_id/ai_asset_id保留关联并校验图片归属。原图保存在本地资产中，AI图带明确标注。详情可查看AI图。
