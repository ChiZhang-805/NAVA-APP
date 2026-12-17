# NAVA 文档索引

本目录只保留当前仍承担独立合同、实施说明或验收作用的文档。项目总入口是
[`CODEX_HANDOFF_CURRENT.md`](./CODEX_HANDOFF_CURRENT.md)；版本演进由 Git 历史和
发布 commit 保存，不再为每轮迭代新增 dated handoff、临时审计报告或新任务提示词。

## 当前权威文档

| 文档 | 用途 |
| --- | --- |
| [`CODEX_HANDOFF_CURRENT.md`](./CODEX_HANDOFF_CURRENT.md) | 产品、架构、线上版本、视觉规则、未完成项和接手流程的唯一总交接 |
| [`multi-platform-repository.md`](./multi-platform-repository.md) | 多平台目录、独立 UI 所有权、共享合同、根命令、Canonical Web CI、发布溯源与华为/小米真实边界 |
| [`Web feature map`](../apps/web-mobile/README.md#feature-ownership) | Web 和 iOS WebView 共用的页面入口、业务目录及记录渲染器边界 |
| [`multi-platform-parity.md`](./multi-platform-parity.md) | 逐功能 API/状态/权限对照、已确认视觉合同、各原生候选的完成子集和设备验收门槛 |
| [`PRODUCT_REQUIREMENTS_CHECKLIST.md`](./PRODUCT_REQUIREMENTS_CHECKLIST.md) | 新纵向模块与首页策划案对当前实现的持续可勾选映射 |
| [`PRODUCT_SCREEN_ARCHITECTURE.md`](./PRODUCT_SCREEN_ARCHITECTURE.md) | SwiftUI 重写前的完整页面地图、独特视觉语法、滚动策略与逐页视觉稿清单 |
| [`PHASE2_VISUAL_BASELINE.md`](./PHASE2_VISUAL_BASELINE.md) | 第一版继承合同、26 页逐页审计、滚动/底栏/多机型规则与第二阶段视觉基准 |
| [`app-backend.md`](./app-backend.md) | Supabase、Edge Functions、真实数据和 ChronoState 服务合同 |
| [`auth-email-flow.md`](./auth-email-flow.md) | 邮箱、手机号、OTP、会话和找回密码合同 |
| [`SHARED_SUPABASE_READINESS.md`](./SHARED_SUPABASE_READINESS.md) | canonical Supabase 共享状态与核验入口 |
| [`AI_KNOWLEDGE_HARNESS.md`](./AI_KNOWLEDGE_HARNESS.md) | AI 路由、工具、证据、隐私和报告合同 |
| [`journal-review-fields.json`](./journal-review-fields.json) | 六类记录可选字段、回顾指标与缺失值展示合同 |
| [`../contracts/data/research-records.contract.json`](../contracts/data/research-records.contract.json) | Record field inventory, occurrence/receipt timing and research snapshot contract |
| [`NOTIFICATIONS_DELIVERY.md`](./NOTIFICATIONS_DELIVERY.md) | 十四项提醒/个人时间、健康建议、APNs、收件箱、设备通知、专注常亮与系统边界 |
| [`APPLE_HEALTH_WATCH_DELIVERY.md`](./APPLE_HEALTH_WATCH_DELIVERY.md) | TestFlight 发布准备、Mac 归档/导出、隐私材料与 Apple Health / Watch 真机门槛 |
| [`APPLE_HEALTH_DEVICE_ACCEPTANCE_TEMPLATE.md`](./APPLE_HEALTH_DEVICE_ACCEPTANCE_TEMPLATE.md) | iPhone / Watch 真机验收记录模板 |
| [`watch-architecture.md`](./watch-architecture.md) | Watch companion、动作和通信协议 |
| [`algorithm-research.md`](./algorithm-research.md) | ChronoState 方法选择、演进和后续研究方向 |
| [`chrono-fixed-dataset-benchmark.md`](./chrono-fixed-dataset-benchmark.md) | 当前 ChronoState V4.27 固定数据集基准证据 |
| [`fdnb-health-integration.md`](./fdnb-health-integration.md) | FDNB 研究层数据合同和门槛 |
| [`ios-motion-background.md`](./ios-motion-background.md) | 动画追加需求映射、iOS相机/照片/文件能力、Mac交接与真机门槛 |
| [`local-workspace.md`](./local-workspace.md) | 本地工作区路径和环境说明 |
| [`web-upstream-contract.md`](./web-upstream-contract.md) | 与 Web 上游仓库的协作边界 |

## 维护规则

1. 总体状态只更新 `CODEX_HANDOFF_CURRENT.md`，不要再创建按日期命名的交接副本。
2. 专项合同直接在对应当前文档上更新；新实现取代旧设计时，同一轮删除旧文档和旧
   引用。
3. 一次性测试截图、报告和运行日志放在 `Q:\NAVA-Workspace\App\Build\TestRuns`，不把
   它们堆进 `docs`。
4. 算法版本只保留当前基准报告；旧版本差异通过 Git 历史查询。
5. 删除文档前确认其有效要求已经进入当前交接或仍保留的专项文档，并用 `rg` 修复
   全仓库引用。
6. 文档减少不等于删除审计历史；Git commit、发布镜像 `source.json` 和 TestRuns
   继续承担可恢复、可追踪证据。
