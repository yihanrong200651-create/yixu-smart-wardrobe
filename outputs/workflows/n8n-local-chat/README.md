# 本地 n8n 正式穿搭聊天

2026-11-01 已部署并发布 workflow ID wardrobeLocalChatV1。
链路：网站 /api/chat → 后端认证、读取个人衣橱及校验会话归属 → 本地 n8n Webhook → 校验输入 → Dify Chatflow → 校验输出 → 后端保存 provider conversation ID → 网站。

- 工作流编辑器：http://127.0.0.1:5678/workflow/wardrobeLocalChatV1
- 后端私有 .env 配置 N8N_CHAT_WEBHOOK_URL 与 N8N_CHAT_TOKEN；前端无需修改。
- n8n 的 httpHeaderAuth 凭据 wardrobeLocalChatAuth 校验 X-Wardrobe-Token；wardrobeDifyChatAuth 保存已有 Dify 应用密钥。JSON 只包含凭据引用，不包含密钥。迁移到其他实例需重新配置凭据。
- Dify 保持原云端应用，不需要公网暴露本地 n8n。
- 不自动重试付费对话，不在 n8n 故障时绕过它直连 Dify。HTTP 调用超时 40 秒，后端 45 秒。失败时回滚会话数据库事务，并返回结构化错误。
- 不保存此工作流的成功、失败或手动执行数据，避免在执行历史留存个人衣橱和对话。
- Docker/n8n 必须运行。后端绑定 127.0.0.1:3000，n8n 绑定 127.0.0.1:5678。
- 图片识别、抠图、生图未配置，不视为本次完成。N8N_TASK_WEBHOOK_URL 是另一类任务入口，不能填聊天 Webhook 冒充图片任务。

验证：17 项自动测试通过，1 项独立数据库集成测试跳过；另运行真实账号/测试衣物/两轮 Dify 对话联调成功，测试数据已清理；未鉴权 Webhook 请求返回 403；/api/status 报告 chatTransport=local-n8n。
