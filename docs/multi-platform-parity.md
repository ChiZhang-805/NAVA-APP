# NAVA 多平台功能与视觉验收合同

本文件随平台实现维护，不是一次性迁移报告。目录与构建入口见
[`multi-platform-repository.md`](./multi-platform-repository.md)。

## 哪一份实现是基线

- 当前已确认的手机页面是 `apps/web-mobile` 与默认 iOS WKWebView 的同一套产品表现。
  `Info.plist` 中 `NavaNativeUIEnabled` 为 false。不能把部分 SwiftUI 代码称为完整 iOS
  原生产品，更不能把其中的占位内容作为新平台的真实数据实现。
- `NavaNativeRootView.swift` 已有导航、模块顺序和部分饮食视图；日历、资料、健康、衣橱
  等路由仍为 `NavaSimpleNativePage`，非饮食模块“开始记录”仍为空操作，首页积分为固定
  `200`。`NavaNativeAuthViews.swift` 的忘记密码和创建账号也是空操作。这些是现状缺口，
  不是跨端需要复刻的行为。
- 各平台独立拥有 UI 与业务运行时代码。共同遵守 API、数据语义、文案、品牌素材、视觉
  基线和验收合同。原生实现允许必要的系统字体、权限弹窗、键盘和安全区适配，不因此更换
  已确认的卡片、导航或小猫样式。
- Web 可以展示健康设置与手表快照，但浏览器不能执行 HealthKit/WatchConnectivity。
  现有 Android Hybrid 的语音、Apple/外部社交授权还会进入仅有 iOS 实现的原生桥；不能
  因为复用了同一份 Web 页面就声称这些 Android 原生能力已可用。

## 逐功能对照

[`platform-feature-parity.json`](../contracts/feature-specs/platform-feature-parity.json)
列出 27 项功能。每项包含真实源文件、API、字段、必须处理的状态、交互、权限、错误处理、
视觉合同，以及以下独立边界的实现状态：

| 边界 | 含义 |
| --- | --- |
| `web` | React/Vite 手机网页的实际产品代码 |
| `iosWeb` | 默认 WKWebView 加已实现的 iOS 原生桥 |
| `iosNative` | 仍处于 opt-in 阶段的 SwiftUI 部分实现 |
| `androidHybrid` | 原有 Android Capacitor 包装层，不等于 Android 原生功能全量验收 |
| `androidNative` | 本轮开始建设的独立 Compose 候选 |
| `xiaomi` | 独立小米工程，不以目录存在或普通 Android 能运行代替厂商验收 |
| `huawei` | 独立 HarmonyOS 工程，不以 TypeScript 测试代替 ArkTS/Hvigor 编译 |
| `watchos` | WatchConnectivity companion；没有独立完整账号与手机产品能力 |

`implemented-source` 只表示源代码已存在。`partial-source` 必须列缺口，`skeleton-only`
表示页面骨架而非已连接功能，`not-implemented` 表示尚无实现。静态检查、原生构建、
真机验收和视觉截图各自记录；没有证据时保持未验证，不能按一个综合百分比掩盖差异。

覆盖范围包括：首页与六模块、密码/OTP/社交登录、资料与隐私、六类记录、列表详情、AI
整理、完成反馈、日历、周报预生成、文字/图片/语音聊天、专注、成长待办、衣橱、商城、
通知、健康同步和 Watch。新增平台的每一个真实实现必须更新对应项，而不是把所有功能
统一标为“已迁移”。

## 本轮原生候选的实际范围

Android 的原有 Capacitor 工程保持生产入口；新增 Compose 候选放在 `apps/android/native`。
小米在 `apps/xiaomi/app` 拥有独立 namespace、源码和构建配置，当前接通范围与 Android
候选相同，但不据此声称已接入小米账号、推送或健康服务。HarmonyOS Stage 工程位于
`apps/huawei/entry`。这些候选接通的是已有账号和手工日记的一段
实际数据流程，不能替换当前完整 iOS/Web 产品。

| 流程 | Android Compose | HarmonyOS ArkUI |
| --- | --- | --- |
| 账号 | 邮箱密码登录、刷新、退出 | 邮箱/大陆手机号密码登录、刷新、退出 |
| 会话边界 | 内存会话，账号代次校验，取消旧请求 | 内存会话，账号代次校验，丢弃过期响应 |
| 记录读取 | 500 条一页取全，列表分批展示 | 50 条一页，显式加载更多 |
| 手工记录 | 六类基本字段、确认保存 | 六类基本字段、确认保存 |
| 记录详情 | 已接通，仍缺部分历史字段和照片呈现 | 已接通，仍缺部分历史字段和照片呈现 |
| 导航 | 五入口、返回、圆形特色聊天入口 | 五入口、返回、圆形特色聊天入口 |
| 设置 | 账号、同步、系统应用权限入口、退出 | 账号、记录入口、权限能力说明、退出 |
| 报告/AI/成长 | 未接通，仅显示明确的未接入状态 | 未接通，仅显示明确的未接入状态 |

以上“接通”来自代码与隔离的协议测试，不代表已经向生产写入测试记录，也不表示拥有
原生包、签名或真机验收。注册、验证码、恢复密码、社交登录、完整同意管理、安全会话持久化、
照片/AI、计时器、完整报告、通知、健康与厂商服务仍是明确缺口。小米独立实现的状态
以 JSON 矩阵对应条目及其真实源码为准，不用 Android 构建结果代替 HyperOS 真机验收。

候选目前采用基本原生输入表单，尚未复刻全部记事本、复核页和完成动画。导航的拖动选择、
交互返回、液态玻璃过渡也没有因此自动完成。相同素材、颜色与几何尺寸只是视觉基线的一部分；
这些差异不能归为“平台必要适配”，应在后续实现和原生截图验收中补齐。

## 接口和数据不能改变的地方

1. 所有客户端连接 canonical Supabase `wxteapvwagvhhtrjrbim`，用户身份来自 Supabase
   会话与服务端 RLS。前端只持有公开项目配置及当前用户会话，不能内嵌服务角色或模型密钥。
2. 六类日记的协议值是 `mood / food / focus / sport / sleep / face`。页面模块使用
   `diet/exercise` 时需显式映射，不能直接把 UI 名称写进日记类别。字段权威来源是
   `apps/web-mobile/public/journal/js/catalog.js`。
3. 日记分页按 `record_date DESC, created_at DESC, id ASC` 排序。不能只读第一页便声称
   没有历史记录。`fields` 与外层 `created_at/updated_at/version/source/estimated` 保留。
4. 保存调用 `nava_save_journal_entry_v2`，带 `p_record/p_expected_version/p_timezone`。
   只有 `PGRST202`（函数不存在）可兼容退回 `save_journal_entry`。鉴权、网络、约束、
   并发冲突和服务端错误不能触发旧接口重试，更不能显示保存成功。
5. 记录日遵循设备本地日历。睡眠跨日保留真实开始/结束时间；未知营养值为空，不能变成零。
   专注计划时长与实际已完成时长分开。奖励必须来自服务端保存确认，队列/草稿不是成功。
6. 健康同步同意与 AI 个性化同意独立。授权改变或退出账号时取消旧请求并清理旧用户缓存。
   原生候选的内存会话不等于已完成 Keychain/Keystore/平台安全存储的持久化合同。
7. 聊天看图先在本地重采样去除元数据，再把有限数量的临时 `dataUrl` 送到
   `ai-chat-reply` 的 `purpose: chat-images`；当前不把聊天图片写入照片 Storage。
   饮食和面部记录的照片属于另一条私有 Storage 流程，不能混为一谈。
8. HealthKit 成功返回零条数据与查询失败不同；公开 API 不能准确区分“没有样本”和
   “某类读取被拒绝”。显示已同步可以表达查询完成，不能据此断言全部读取权限已授予。
9. 周报需要至少五个真实记录日和有效同意；保存/删除/同步及启动触发预生成，复用服务端
   指纹缓存。App 关闭后 JS 不继续运行；此实现不承诺跨设备全局恰好一次生成。

## 视觉基线与组件映射

[`platform-visual-baseline.json`](../contracts/feature-specs/platform-visual-baseline.json)
关联 18 组组件、实际源文件、状态与可重复的基线检查命令。

| 页面 / 组件 | 应保留的内容 | 新平台需要的证据 |
| --- | --- | --- |
| 首页 | 六模块、场景、小猫、紧凑一体气泡、数据层级 | 空态/真实夹具/长文案/调整顺序 |
| 底部导航 | 首页、报告、成长、我的；中央特色聊天入口；单一圆形选择层 | 点击/横拖松手/取消/安全区/缩放 |
| 记录编辑 | 已确认的记事本与小猫布局、全部字段、确认后保存 | 六类别、草稿、错误、保存中、冲突 |
| 记录详情与日历 | 时刻与时长、图片比例、周月转换、日期基准 | 空态、长内容、横竖方图、密集列表 |
| 报告 | 日期下两个板块、较高图表、对称日期、完整五点 | 数据不足、缓存、正常结果、错误 |
| 登录与权限 | 同一字标/首字段基准、连续轮廓、无重复背景 | 四模式、键盘、验证码错误、拒绝权限 |
| 设置 | 原有信息层级、同意状态、账号与系统权限入口 | 加载、保存、过期会话、删除确认 |
| AI 与专注 | 聊天气泡/字幕、三色操作、无重复头像/方块、完整小猫 | 流式、历史阅读、打断、暂停、失败 |

当前导航基线来自 `app-skins.css`：普通入口直径 50–54 逻辑像素、图标 24、标签 11、
图文间距 5；中央直径 76–88、图标占 42%，与相邻选择层至少留 4。普通按钮和选择层
高宽相等，拖动时也不拉长。上述数值是用户确认的 NAVA 基线，不是声称所有平台系统控件
都具有这些尺寸。Android 的 dp、Harmony 的 vp 和 CSS px 只能在相同逻辑视口和缩放下比较。

品牌色、字体和素材由 `brand/tokens/core.json` 与 `brand/assets/manifest.json` 指向实际
源文件。资源转换可以产生平台格式，但要保留源身份、比例和可核对的哈希。不能把默认
Material/ArkUI 控件的外观直接替换后称为视觉一致。若本轮仅接通原生表单，其与既有
记事本/场景的差异必须保留为未完成项。

## 可重复验证

在仓库根目录运行：

```text
node --test tests/cross-platform/feature-parity.test.mjs
```

当前 5 项合同测试核验文件/API/设计 token 引用，并实际执行日记字段模型，检查六类字段和
必填项、跨日睡眠、零与未知数值、非法专注时长。这不是模拟网络成功，也不是原生 UI 测试。
Windows 子进程隔离受限时可以使用 `--test-isolation=none`；不改变测试断言。

视觉检查按 JSON 中每个组件的 `baselineCommand` 复现，截图保存至
`Q:/NAVA-Workspace/App/Build/TestRuns/platform-parity`。每份证据记录源码 SHA、
平台/运行时、SDK、真机或模拟器、逻辑视口、像素比例、系统字体比例、安全区、语言、皮肤、
页面状态、夹具及图片哈希。只使用明确的本地测试夹具，不能把生产私人健康记录当截图素材。

至少覆盖 360×740、375×812、390×844、430×932，导航另加 320 宽；覆盖普通/200%字体、
零与非零安全区、键盘开/关、正常/减弱动效。正常动效截图等待真实 idle canvas ready，
不能用静态图片代替再称其为动画渲染证据。

浏览器截图可以证明 Web/WKWebView CSS 基线，不能证明 Compose 或 ArkUI 实际绘制效果。
文件存在、素材哈希、编译和静态几何检查也不能代替原生截图。本轮缺少 SDK 或模拟器的
页面一律保留 `not-captured-this-change`；完成原生构建后必须按同一夹具补齐。

## 查阅依据和边界

本轮只借鉴官方设计原则与本仓库已确认组件，没有复制第三方 UI 实现。

- [Apple Layout](https://developer.apple.com/design/human-interface-guidelines/layout)：层级、
  对齐、适配与单份全屏背景。
- [Apple Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)：
  大字体、可读对比和可操作目标。
- [Apple Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars)：
  稳定入口、标签和各区导航状态。
- [Apple Loading](https://developer.apple.com/design/human-interface-guidelines/loading)：
  加载立即可见，不能用真实内容外观误导完成状态。
- [Apple Privacy](https://developer.apple.com/design/human-interface-guidelines/privacy)：
  在需要时请求权限，明确数据用途。

以上是设计参考，不授权在非 Apple 平台复制 Apple 私有材料或字体。各平台官方 SDK、
开源示例版本、许可证、借鉴范围和构建限制分别由平台 README 记录。
