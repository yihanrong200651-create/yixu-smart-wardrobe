# 宿主接入契约 v1
本文件描述逻辑接口；必须由应用开发者映射到真实后端。不是可直接调用的API文档。
- wardrobe.query({filters, selected_ids})：服务端从登录会话确定用户，返回 items[{id,category,color,material,availability,attributes}]。缺失字段为null，禁止读取其他用户数据；宿主可预筛选只返回需要的单品。
- weather.lookup({location,date_range})：只在地点与日期已提供时使用，返回来源、查询时间、预报覆盖区间与天气；无法覆盖时返回unknown。
- knowledge.search({query,topics})：返回片段、来源URL、发布日期、许可/审核状态；参考内容不覆盖用户要求。
- image.analyze({asset_id})：仅分析当前用户有权访问且选定的图片；返回可观察属性和不确定性，不推断个人敏感属性。
required_tools在用户要求“仅用我的衣橱”时必须有真实数据支持；没有工具时可以让用户提供单品清单，不伪称已访问后台。
宿主必须验证输出JSON、单品所有权、固定单品、禁止类别和实际可检查的硬约束。提示词不是权限控制。验证失败最多修正一次，仍失败则返回可理解的失败原因，避免无限重试。
