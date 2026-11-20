# 固定四视图形象与多视图 2D 试穿 v1

状态：代码与未激活 n8n 模板。尚未选定、接入或真实测试图片生成供应商，不能承诺生成效果。入口为网站“我的 AI 形象”顶部。保留现有照片草稿、聊天、识别和抠图功能。

## 用户流程

1. 登录，描述成人形象，可选上传参考照片；提交前告知照片将发送给图片服务。
2. 生成正面，用户选择满意的正面，明确确认后生成背面、左侧、右侧。左右以人物自身为准。
3. 四张结果均成功，且来自同一正面任务，才可保存为固定形象版本。
4. Dify 通过现有本地 n8n 聊天链路推荐衣橱组合；要求 JSON garment_ids / reason，后端拒绝不存在的衣物 ID。现有 Dify 提示词若不遵循 JSON，页面明确报错，用户仍可手动选择。
5. 用户确认衣物后，以同一形象版本提交四个独立试穿任务。完成后预览、下载；失败角度单独重试。侧背细节可能推测，不能用于精确量体。

## n8n 配置

导入 studio-2d.json，不要覆盖其他工作流。模板未绑定任何凭据，不可直接启用生产。

* 接收单角度任务：Header Auth，Name=Authorization，Value=Bearer <N8N_STUDIO_TOKEN>。
* 读取私有参考图、保存真实图片、成功/失败回写：另一组 Header Auth，Authorization=Bearer <N8N_CALLBACK_TOKEN>。
* 部署地址_请配置：backend_url 必须是容器实际可达的后端地址。默认 host.docker.internal:3000 仅为示例；后端当前绑定 127.0.0.1，不能假设容器可达。先测试连接，通过受限本地网络或宿主机转发解决；不要自动公开公网。
* 图片API适配器_需实现：填写 adapter_url 并绑定图片适配服务凭据。它是我们定义的接口，**不是直接把任意 OpenAI/fal 地址替换进去就能调用**。供应商确定后实现请求格式、模型参数、异步轮询及图片下载/转换。
* 适配器 POST 输入：task_id、kind(avatar/tryon)、view(front/back/left/right)、description、images[{role,asset_id,data_uri}]、garments、instructions、inferred_details。person_reference 为当前角度人物参考；其余为衣物参考。
* 适配器成功必须返回一张 image/png 的原始二进制；不得返回 JSON URL、四宫格或占位图。以 task_id 做供应商端幂等。超时/无法确认是否已提交时不要自动重新收费提交。
* 禁止把参考图、密钥或运行记录放进 Git；生产执行数据保存已关闭，手动调试也应避免保留私人照片。

后端 .env 本地填写（不得提交真实值）：

```
N8N_STUDIO_WEBHOOK_URL=http://127.0.0.1:5678/webhook/wardrobe-studio-2d-v1
N8N_STUDIO_TOKEN=<随机专用令牌>
N8N_CALLBACK_TOKEN=<现有服务回调令牌>
STUDIO_PROVIDER_READY=false
```

完成适配器、绑定凭据、验证所有节点与回调后再发布工作流并设置 STUDIO_PROVIDER_READY=true。未配置时后端返回 503，前端禁用生成按钮。不需要将图像密钥放在 Dify，Dify 仅用于搭配建议。

## 数据与边界

复用 generation_tasks、avatars、avatar_versions、assets，无新增数据库迁移。每角度一个任务；请求 ID 在用户范围串行去重。结果必须是该任务上传的资产；用户隔离沿用登录鉴权。形象参数包含 studio=four-view-v1 与有序 views，reference_asset_ids 顺序固定为正背左右。

刷新后登录可恢复任务与固定形象。提交状态未知需人工核对，不自动重发。当前一次试穿四角度按顺序提交，部分网络失败时已提交任务保留；以历史记录核对后补交，尚无成套事务和自动恢复。原始参考图片始终保留；本版没有精确拟合、身份一致性检测、图片内容审核、费用限额或完整解码验证，上线前需要补齐。

验收必须使用本人或授权图片：四角度身份一致、左右正确、衣物细节、失败回写、重复提交、断网、跨用户访问、刷新恢复、单角度重试。通过代码测试不等于已完成模型质量验收。
