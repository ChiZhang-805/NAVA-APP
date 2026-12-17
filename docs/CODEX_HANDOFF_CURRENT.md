# NAVA 当前完整交接（新任务唯一入口）

## Main release workflow (2026-12-17)

- Use `Q:\NAVA-Workspace\App\nava-app`, `origin/main`. References below to
  release branches, Sites, old drive paths and dual publishing are historical.
- The [Web workflow](../.github/workflows/web-canonical.yml) deploys directly
  to [Pages](https://chizhang-805.github.io/nava-app/) and verifies source.json,
  the exact commit, index digest and public resources. PRs cannot publish.
- [TestFlight](../.github/workflows/ios-testflight.yml) uses main and a separate
  release decision. Verify both iPhone jobs, signing, upload, and Apple
  processing. See the [runbook](multi-platform-repository.md#public-destination).
  No database changes or account migration are part of this switch.
- The old Pages mirror and its local copies were removed. Use main for
  development and publishing. Diet dashboard visual runs upload evidence
  as workflow artifacts with 14-day retention and read-only repository access.
- Wardrobe authoring utilities are documented in
  [the asset tool guide](../tools/mascot-models/meshy/README.md). The current
  Web, Watch and iOS artwork is unchanged. Old feature checkouts are retired.
  Use the main checkout for continued work. Recovery manifests stay outside Git.
- The September growth experiment predates the six daily record rewards.
  Keep the current server ledger and timezone rules. The useful reply-stream
  protections now live in the active [chat client](../apps/web-mobile/src/services/ai.ts).
  See [AI checks](AI_KNOWLEDGE_HARNESS.md) for terminal events and archive ordering.
- Verify live versions at the links above. The sections below are prior handoffs.

## Multi-iPhone adaptive architecture, local UI design plugin & Apple Liquid Glass / hit-target refinement (2026-12-14)

- **Multi-iPhone catalog, unified safe areas & desktop switcher (`iphonePreviewDevices.ts`, `DesktopDevicePreviewChrome.tsx`, `global.css`, `product-ui.css`, `app-skins.css`, `detail-sheets.css`)**:
  - Expanded Apple-calibrated preview catalog from 18 to **20 models** by adding `iPhone SE (3rd gen)` (`375×667 @2x`, no cutout, `safeTop: 20pt`, `safeBottom: 0pt`, no Home Indicator) and `iPhone 13 mini` (`375×812 @3x` from `1080×2340`, notch `safeTop: 50pt`), grouped into **6 structural tiers** (`iphone-se-3`, `iphone-16e`, `iphone-16`, `iphone-17-pro`, `iphone-air`, `iphone-17-pro-max`).
  - Added a desktop-only, collapsed-by-default floating device switcher pill (`?device=<id>` + tab-scoped `sessionStorage`) showing the 6 structural tiers + full 20-model `<select>`, completely hidden on mobile/PWA and strictly stripped from native Capacitor builds (`npm run native-preview:test`: 42 JS/CSS artifacts verified).
  - Fixed a real mobile-browser leak where `DesktopDevicePreviewChrome` previously set `--nava-system-safe-top` unconditionally outside the desktop media query; preview metrics now apply strictly when `(hover: hover) and (pointer: fine) and (min-width: 700px)` matches.
  - Unified `--nava-safe-top` / `--nava-safe-bottom` across `:root` and `.nava-app-stage`, fixed short-height calendar rules (`max-height: 850px / 760px`) and `.option-two-home` header top offset so `iPhone SE 3 (20pt)`, `iPhone 14 (47pt)`, `13 mini (50pt)`, `15 Plus (59pt)`, `17 Pro Max (62pt)`, and `iPhone Air (68pt)` never enter the status/island safe lane, added `container: nava-phone / size` density rules, and eliminated a Chromium corner bleed on `54px`-radius `17 Pro Max`.
- **Local UI design skill plugin (`~/.gemini/config/plugins/nava-ui-design`)**:
  - Packaged 5 local Q-drive skills (`apple-design`, `ui-ux-pro-max`, `swiftui-pro`, `web-design-guidelines`, `vercel-react-best-practices`) without modifying `Q:\Codex\Live\skills\`; verified live discovery by Antigravity Language Server.
- **Home & Records Explorer Apple Liquid Glass + Hit-Target Ergonomics (`product-ui.css`, `health-report-explorer.css`)**:
  - Removed arbitrary blue-lavender AI gradients from home widget slots 1 & 4 in favor of a unified frosted-ice surface with quiet per-domain icon accents, ≥11px high-contrast secondary typography, balanced Liquid Glass top pills & bottom dock, and `prefers-reduced-transparency` / `prefers-contrast` fallbacks.
  - Upgraded Records Explorer category tiles (replacing browser `text-decoration: underline` with Liquid Glass active tiles + accent indicator pill), added tabletop ambient shadow for dish visuals, and compacted front-card nutrition into a crisp 4-column macro strip while keeping unrecorded values honestly displayed as `—`.
  - Standardized 4 touch hit-area ergonomics patterns: (1) small icon buttons (`weekly-chart-switch` upgraded `28×22` → `44×44`, `figma-header-action` `40×40` → `44×44`, `health-explorer-flip`, `weekly-share-button`, `weekly-period-controls`) keep refined `32–36px` glass visuals inside `44×44px` hit boxes; (2) slim floating `home-record-shortcut-hint` (`32px` visual) expands to `44px` vertically via `::after`; (3) adjacent widget/category cards match exact visual bounds to prevent neighbor mis-taps; (4) circular central NAVA orb clips hit region to `circle(50%)`.
- **Verification**: `device-preview:test` (4/4), `test:web` (434/434), `test:contracts` (207/207), `lint`, `repository:scan`, `native-preview:test` (42 artifacts), `build:review`, `auth:verify:production`, `home-widgets:visual` (4 mobile viewports + all 20 iPhones), `weekly-report:visual` (5 viewports), `desktop-simulator:visual` (56 Chromium + WebKit states), and `navigation:visual` (224 checks).

## TestFlight 1.0.0 (65), food-visualize v15 live acceptance & P1 cleanups (2026-12-13)

- **TestFlight 1.0.0 (65) uploaded**:
  - Built from `a8ec966087a870d512f0766c97633fe5a2d2ad2b` (`release/testflight-cloud-20261109-auth`, includes P0-3B 6×10 daily reward UI & wardrobe 18-GLB texture alignment).
  - Unsigned Xcode 26.3 validation (`49013730926`) passed both iPhone 15 Pro Max and iPhone SE (3rd generation); signed archive/export/upload (`49016642289`) returned `UPLOAD SUCCEEDED with no errors, 1 warning` at `2026-12-12T19:47:32Z`, Delivery UUID `c27ce3f5-4bf9-4b9c-a860-d45ba520f831` (receipt `Build/TestRuns/record-integration/testflight-65-receipt.json`). Tester install availability and physical iPhone/Watch acceptance remain unverified until completed on device (`Documents/P0-2_TestFlight_64_Device_Acceptance_Runbook.md`).
- **Standardized dish visual pipeline (`food-visualize` v15) live 2/2 PASS**:
  - Fixed four root causes without relaxing any transparent-PNG geometry/opacity or semantic QA thresholds (`0.90 / 0.85 / 0.05 / 0.06`): (1) aligned `food-visual-normalize.ts` foreground bounding threshold (`alpha <= 8`) with `validateFoodVisualPng` and filled `alpha=0` transparent exterior pixels with clean light-neutral RGB `[244,247,250,0]` instead of pitch black `[0,0,0,0]`; (2) updated generator framing prompt for generous 12–16% uniform studio backdrop margin before deterministic 88% normalization and removed hallucination-triggering garnish words (`fruit/berries/nuts/mint/honey`) from text-only positive prompts; (3) added flat 8-key JSON template & [0,1] rubric calibration to the critic prompt; (4) replaced opaque `render_failed` with typed `quality_schema_*` / `quality_rejected_*` / `evidence_invalid_schema` / `provider_timeout` safe codes and numeric-only rejection diagnostics.
  - Deployed `food-visualize` **v15** (`ACTIVE`, `verify_jwt=false`, capability-gated) and `admin-service-status` (allowlisted `quality_rejected_*` mapping). Isolated 2-sample live run (`node tools/verify-food-render-live.mjs --approved-live-test`) passed **2/2** (`passed: true, cleaned: true`): `photo` (`西红柿炒鸡蛋`, ready on attempt 1, `wan2.7-image+aidge-image-matting-2026-04-28+png-normalize`) and `text` (`燕麦酸奶`, ready on attempt 2, `wan2.7-image-pro+aidge-image-matting-2026-04-28+png-normalize`); both transparent 1024×1024 PNGs visually verified and disposable account/assets cleaned (`Build/TestRuns/App-Checks/food-render-live/receipt.json`).
- **Legacy `health-auto-export` retired (authorized)**:
  - Verified `public.health_imports` has 0 rows and zero client/backend code references `health-auto-export` or `HEALTH_EXPORT_API_KEY`. Deleted `health-auto-export` Edge Function and unset `HEALTH_EXPORT_API_KEY` secret; `npm run health:audit:production` confirms `health-sync-ingest` ACTIVE v30 (`verify_jwt=true`) and `health-auto-export: not active`. `public.health_imports` table preserved for export compatibility.
- **P1 ecosystem & catalog status audited**:
  - Shop (`public.reward_products`) already has 4 published products (10–25 pts, inventory 42–49, 1 image each; 11 historical orders); operator can adjust prices/SKUs in Admin Console.
  - WeChat/QQ OAuth (`social-oauth`) still awaits external platform app credentials (`WECHAT_APP_ID_NAVA`, `WECHAT_APP_SECRET_NAVA`, `QQ_APP_ID_NAVA`, `QQ_API_KEY_NAVA`, `NAVA_SOCIAL_OAUTH_STATE_SECRET`, `NAVA_SOCIAL_AUTH_REDIRECT_URLS`) plus a custom HTTPS domain hosting `/.well-known/apple-app-site-association` and `com.apple.developer.associated-domains` entitlement/profile update.

## Daily record reward rules & canonical GitHub Pages release (2026-12-13)

- **Daily record reward rules (P0-3B)** deployed cleanly across database, Edge Function, and Web client:
  - Append-only migration `202612120001_daily_record_reward_rules.sql` applied selectively in one transaction to `wxteapvwagvhhtrjrbim` (checksum `c977c9153d3932ac0a97405493646c88`, receipt `Build/TestRuns/daily-record-rewards/database/deployment.json`). Pre/post ledger totals match identically (`85` rows / `1,260` points preserved); legacy draft `202609270001` remains unapplied and superseded.
  - Six modules (`mood`, `sleep`, `exercise`, `nutrition`, `focus`, `face`) award `+10` points for the first confirmed valid record per account-locked IANA timezone day (`60`/day cap), without legacy 20/25-minute thresholds or retired login/share/AI/profile/todo/bare-face grants. `growth_reward_rules` and `user_reward_profiles` have RLS and block direct client writes; `nava_checkout_reward_cart` uses unified `nava_reward_points_balance()`.
  - `export-user-data` deployed as **v40** (`ACTIVE`, `verify_jwt=true`, anonymous POST HTTP 401) including `user_reward_profiles` in both Edge and client export completeness contracts.
  - Local verification passed: `verify-journal-rewards.mjs` (52/52 PGlite checks), `verify-record-observations-db.mjs` (134/134), `backend:verify`, `backend:typecheck` (25 functions), `backend:test` (60/60), `supabase:verify-shared`, 35 growth/reward/shop/export unit tests, `platforms:verify` (17/17), `ios:release:test` (21/21), `lint`, `repository:scan`, `build:review`, `build:native`, `auth:verify:production`, `interaction:test` (navigation 224/224, overlays 70/70, text-resize 24/24, secure draft), `verify-journal-daily-completion.mjs` (Chromium + WebKit), and 4-viewport bilingual `GrowthTasksScreen` screenshot checks.
- **Canonical Web & Backend alignment (P0-1 / P0-3A, 2026-12-12)**:
  - ChatGPT Sites is retired; `https://chizhang-805.github.io/nava-app-preview/` (`ChiZhang-805/nava-app-preview`) is the sole canonical public Web deployment. `ai-health-report` deployed as **v36** (`ACTIVE`, `verify_jwt=true`, anonymous POST HTTP 401). Compliance templates updated in `apps/web-mobile/public/privacy.html` and `terms.html` (legal entity & contact placeholders await operator completion before App Store submission).
- **Baseline unit & contract debt cleared (P1, 2026-12-13)**:
  - Losslessly updated embedded glTF JSON texture URI from `canonical-cat-v9.jpg` to versionless `canonical-cat.jpg` across all 18 wardrobe GLB files (`nava-wardrobe-cat.glb` + 17 `worn/*.glb`, binary meshopt BIN chunks byte-identical), resolving both the `wardrobeScene.ts` texture URI mismatch and the sole remaining `test:web` failure (`wardrobe-turntable.test.ts`). Full suite now green: `test:web` **434/434**, `test:contracts` **207/207**, `backend:test` **60/60** (701/701 total).
- **Local & Cloud workspace paths**: Live workspace moved from `Q:\NAVA-Workspace\NAVA-App` to `Q:\NAVA-Workspace\App`; `node_modules/@nava/*` junctions and active verification scripts now resolve workspace roots dynamically. Approved non-private documents sync to `G:\我的云端硬盘\NAVA-Workspace\APP` (excluding `Documents/Private`, `Build/AppleSigning`, `Build/Exports`, secrets, and caches).

## Current feature layout (2026-12-12)

- Web and default iOS WebView screens are grouped by feature under
  `apps/web-mobile/src/features`. The [Web feature map](../apps/web-mobile/README.md#feature-ownership)
  identifies the 12 directories and their entry points. Page components and
  local styles moved together; imports, lazy routes, test fixtures, and the two
  cross-platform feature contracts follow the new paths.
- `App.tsx`, `AppBootstrap.tsx`, shared services and UI, and `public/journal/`
  retain their roles. The platform packages, native projects and backend entry
  points use the same paths. TestFlight 64 below is the latest uploaded build.
- Standard Web and native-mode builds passed. All 332 native-mode output files
  match their pre-move SHA-256 hashes. The feature parity catalogue now records
  the 21 existing optional journal fields; candidate implementation states are
  maintained separately. Evidence is in `Build/TestRuns/antigravity-handoff`.

## Repository visibility (2026-12-09)

- The user explicitly limited publication to `ChiZhang-805/nava-app` and
  `ChiZhang-805/nava-app-preview`. Both now report PUBLIC and anonymous GitHub
  API requests return HTTP 200. No other repository setting was changed.
- Gitleaks 8.30.1 scanned fetched remote Git history before publication. Reviewed
  matches were Supabase publishable/anon client keys and an application record
  storage identifier; no server credential was identified by this scan. This is
  a Git-history secret check, not an audit of every old Actions log or artifact.
- Existing branches, commit history, GitHub Secrets and user data were preserved.
  The preview checkout's pre-existing local commit ahead of origin was not pushed.
  Evidence: `NAVA-App/Build/TestRuns/repository-visibility`.
- After both repositories became public, Actions run `48220871270` rebuilt and
  uploaded TestFlight 1.0.0 (64) from `cd548922feba808f0d56702912e7836676144fab`.
  The product code matches build 63. Xcode built iPhone and the embedded Watch
  target, verified the signed archive and exported the IPA. Apple accepted it
  at `2026-12-09T03:35:42Z`, delivery `ea7bc88b-977b-4aea-93eb-d11789fb2fee`.
  Actions completed successfully. Public runs distribute signed packages
  through TestFlight and skip GitHub artifact backup. This run provides no new
  artifact-storage quota measurement. Tester availability remains unverified.
  Full `npm run verify`, `npm run auth:verify:production` and all 21 iOS release
  checks passed. Evidence: `Build/TestRuns/record-integration/testflight-64-receipt.json`
  and `release-64-local-verify.log` in the same directory.

## Current record integration (2026-12-09)

- Preserved the six shipping journal entries and existing required fields. Added
  optional sleep timing/WASO/nap, meal nutrients/water/caffeine, stress/fatigue/
  social timing, activity start/screen duration, sedentary/HRV/wear measurements.
  Clinical measurements live in Profile > Measurements & labs; face is unchanged.
  Sources: HNE-BIO `benchmark/app.md` and `benchmark/sim/schema.md`. No research
  framework, simulated reference truth, existing account or user record was edited.
- `202612080001_record_observations` deployed to `wxteapvwagvhhtrjrbim` with
  checksum `8164d33984461d4727dc1a847f6a1193`. Before/after counts: 1,210 journal
  records and 5 health snapshots. Five new tables have RLS; ordinary clients
  cannot update immutable histories or write research labels. Old mutable data
  receives an unknown-coverage baseline, not fabricated historical evidence.
- Real PostgreSQL smoke: 14 stages passed, all synthetic fixture writes rolled
  back. Existing growth v2 wrapper was absent and was not falsely reported tested;
  the shipping service retains its existing PGRST202-only legacy fallback.
  Existing food trigger's non-food branch ran; no global food dispatcher or AI
  processing was triggered. Local SQL/RLS suite: 134 checks passed.
- Account export now includes raw revision histories and a separate safe research
  snapshot. Labels remain separate. Snapshot cutoffs use the server export time;
  the fallback raw archive declares a missing server cutoff instead of using a
  potentially skewed client clock. Account identity is checked before and after.
- Clinical import requires explicit units, measurement time, time zone and source;
  review precedes saving. Null and zero differ; correction retains instrument
  precision. HealthKit adds current raw sample provenance and query cutoffs, not
  a new device integration. Native Android/Xiaomi/Huawei candidates have not yet
  implemented the added forms. Shipping iOS uses the existing Web/Capacitor UI.
- Browser evidence: six entries, Chromium/WebKit, 360/375/390/430 widths, both
  languages; separate clinical form checks cover create/retry/edit/history/
  reload/delete/import and real shell scrolling. These are not physical-device
  or Xcode evidence. Evidence roots: `Build/TestRuns/record-fields`,
  `record-observations`, and `record-integration` under NAVA-App.
- Actual Web and native-mode Web builds, TypeScript, lint, production auth
  contract and targeted tests passed. The first full gate stopped on 14 dependency
  advisories. `b0e7c0e` patches glob/minimatch/cross-spawn and scopes tar 8.0.2 to
  Capacitor CLI 7.6.10. The CLI's five real templates produced the same 93 file
  hashes before/after; Node 22.18 in CI satisfies tar's Node >=22 requirement.
  Final npm ci and audit passed with zero advisories. Full release gates were
  exercised in `verify-final.log`, `verify-resume.log` and the targeted completion
  logs in `record-integration`. A new-field AI guide omission stopped step 15;
  `1077274` repairs all 58 field contracts (23 additions), explicit measurement
  evidence, null/zero/clear handling and sleep role separation; its tests passed.
  Step 37 found a pre-migration module URL in the nearby test fixture; it now
  reuses the fixture's actual Capacitor instance. Nearby tests and 38 Miyou layouts
  passed, as did the other release gates. No real provider call was made by these
  AI contract tests. The final spoken-clock compatibility patch `dfca70d` passed
  17 combined voice/output tests, ESLint and cached Deno type checking; Chinese
  half/quarter hours and midnight retain the four distinct sleep roles.
- The verified AI field patch is deployed as `journal-assistant` v18, ACTIVE with
  JWT verification. Final production-auth contract passed; public demo login
  bypass remains disabled. No provider key, account or existing record changed.
- Export Edge deployment initially returned Supabase management API HTTP 502;
  the bounded retry succeeded: `export-user-data` v39 is ACTIVE with JWT verification.
  Native-mode Web resources were built and copied with `cap copy ios`. A verified
  332-file package is preserved at `Build/Sites/Packages/record-observations-70ba083`.
- Actual Xcode run `48102300870` at `70ba083` compiled the iPhone and embedded Watch
  targets and passed the two software-keyboard tests on both iPhone SE 3 and
  iPhone 15 Pro Max. Only artifact upload steps failed: GitHub reports exhausted
  artifact storage quota. Full logs and per-step receipts are in
  `Build/TestRuns/record-integration/ios-{full.log,result.json,ci-final.json}`.
  The signed-upload job was skipped in validation mode; this is not TestFlight
  publication. No existing artifact was deleted to bypass the quota.
- Sites was checked again: existing project metadata is readable at version 278,
  but its source-write credential endpoint still returns `project_not_found` 404.
  No replacement project, audience change or one-sided Pages deployment was made.
- Both public Web packages were built from pushed source `3bb2c34` and preserved
  at `Build/Sites/Packages/record-observations-3bb2c34`. Their HTML entry is byte
  identical; `build.json` contains all 786 file hashes. They are not published.
- Signed run `48111681748` stopped before archive/upload because Capacitor's
  generated Cordova compatibility pods were untracked after the platform move.
  `972e208` restores the platform-local ignore and limits release artifacts to
  the version/build directory, excluding replaceable DerivedData. The strict
  clean-source guard remains; 21 release checks passed. Upload retry
  `48113641198` uses source `972e20885f83f95288eac21e7cad0f26c4ae9297`, version
  1.0.0, build 63. Simulator build, signed archive and IPA export passed. Apple
  returned `UPLOAD SUCCEEDED with no errors, 1 warning` at
  `2026-12-08T17:18:52Z`; Delivery UUID `a4f53d86-0256-448b-8709-25f831cb765a`.
  Only GitHub artifact backup failed due to exhausted storage, so the overall
  run is red despite successful Apple delivery. No old artifact was deleted.
  Apple processing / test-group install availability is not yet verified.
  `record-integration/testflight-upload-receipt.txt`, the full retry log, final
  workflow JSON and `delivery.json` preserve this distinction locally.


## 当前追加：简化目录与独立原生候选（2026-11-27）

- 三目录现统一为 `apps/android`、`apps/xiaomi`、`apps/huawei`；重命名提交
  `f7c1b76`，61 个文件移动前后哈希与字节一致，旧名称全仓引用已清除。
  原有 Web、iOS/Watch、Supabase 和 Capacitor Android 功能与工作分支保留，未改 main。
- Huawei 工程已合入 `2922264`：真实 Stage/UIAbility/Hvigor/ArkUI 源码，密码登录、
  内存会话刷新、账号隔离、六类基础手工记录、确认保存、分页/详情/设置。
  `88ce88d` 增加 Android 独立 Compose 候选 `apps/android/native` 和 Xiaomi 独立
  `apps/xiaomi` Gradle 工程；各自拥有 UI、API、模型、资源、测试，包名使用独立 preview，
  不替换已有 Capacitor App。`112bbe6` 修复刷新成功后业务请求失败丢失新 token 的问题。
- 已修复实际数据问题：两端专注都保存后端汇总使用的 `focus.elapsedMs`；睡眠保留起止
  日期、时间和真实用户填报区间。保存经现有时区版 RPC，只有 PGRST202 才兼容旧 RPC；
  成功依赖 owner/id/category/date/version 回执校验，失败保留草稿与 UUID。
  没有写生产记录、发模型请求、改数据库、部署函数或更换密钥。
- 详细合同在 `docs/multi-platform-parity.md` 与两份 feature/visual JSON：27 项功能、
  8 个实现边界、27 组 API、18 组视觉组件。iOS 默认 WKWebView 与部分 SwiftUI 明确拆开；
  不复制 SwiftUI 占位页面、空闭包、固定积分或未确认的标签。原生候选目前仅覆盖部分功能，
  AI/语音/报告/成长渲染、媒体、完整六类编辑、编辑删除、健康/通知/厂商服务等仍待实现，
  不能称为完整多端交付。各平台 README 列明官方文档、参考示例、版本、许可和借鉴范围。
- 视觉沿用原图及冰蓝 tokens，平台字体与渲染差异不能凭源码推定一致。导航普通入口
  等宽高、两字标签、5px 图文间距；320–430 宽预算保留中央圆盘至少4px避让。
  Android/Xiaomi 30份品牌源/转换资源与 Huawei 16份原图核验通过。完整登录/首页/记录/
  详情/设置/异常态的原生截图、键盘、200%字体和动效尚未验收；当前只是组件映射和
  可重复验收入口，不是伪造的原生截图证据。现有 Web/iOS CSS/组件样式没有重设计。
- 旧 Android hybrid 的 iOS 专用桥缺失已加运行时能力检查：NavaSpeech 不存在时仅在
  浏览器确有 SpeechRecognition 时使用它，否则 voice_unavailable；Apple/外部社交桥
  缺失时返回现有 SOCIAL_PROVIDER_UNAVAILABLE，不调用不存在插件。3个实际行为测试通过。
- canonical 复验：npm ci、Web build、lint、生产认证边界、iOS release合同21项、
  跨平台17项、Huawei18项均通过；portable OpenJDK17/Kotlin2.0.21 编译实际 API、记录、
  导航几何与会话操作，Android/Xiaomi各16个JUnit通过。源码/资源扫描1500文件通过。
  证据在 `NAVA-App/Build/TestRuns/platform-layout/platform-clients-*`、`huawei-*`、
  `native-jvm.log` 与 `NAVA-App/Build/TestRuns/native-jvm/evidence.json`。
- 全量37步发布门禁和530项历史测试本轮未重跑；上一节5项既有失败并未在这里宣称修好。
  Compose/ViewModel 未做 Android SDK 编译；Huawei ArkUI 未做 DevEco/Hvigor 编译。
  实际构建入口在缺 SDK 时退出2且不产出假APK/HAP。JDK和测试jar仅在项目
  `Caches/AndroidValidation`，通过进程级 `JAVA_HOME`/`NAVA_JVM_TOOLCHAIN_DIR` 使用，未改全局环境。
- 根入口新增 `android:native:build/test/visual`、`xiaomi:build/test/visual`、
  `huawei:build/test`、`platforms:jvm:test`、`platforms:assets:check`。
  `.github/workflows/platform-clients.yml` 是手动候选编译/测试，不签名发布；未绕过现有
  GitHub Billing 阻塞触发运行。下一步需安装 Android SDK35 或 DevEco/API12 后运行对应
  build，完成真实设备截图对照，再补齐矩阵中的缺口。
- 本轮没有新 TestFlight / 双站发布：最近确认 Apple 接收仍为61，62被GitHub账单阻塞；
  Sites写入凭据404及双站同步问题未解决。preview仓库保持原样，没有删除或覆盖历史。

## 当前追加：多平台 canonical 仓库迁移已落地（2026-11-27）

- 实现提交 `afcdb76`，已从隔离 worktree 快进合回本目录；原来的导航等宽等高、周报提前
  生成和 SwiftUI 工作均保留。没有使用每个平台一个长期分支，也没有另建共享 UI 大包。
- 唯一源码入口现在是 `apps/web-mobile`、`apps/ios`、`apps/watchos`、
  `apps/android`。iOS 必须保留 `apps/ios/App/{App,App.xcodeproj,App.xcworkspace,Podfile}`
  层级，这是已安装 Capacitor CLI 的真实要求；默认仍为 WKWebView，SwiftUI 为部分 opt-in，
  不能宣称纯原生重写完成。Watch 保留独立源码与构建命令，发布时仍是 iPhone companion target。
- `apps/huawei`、`apps/xiaomi` 只有明确的工程边界、doctor/build 入口与
  未实现状态；没有真实 ArkTS/独立 Xiaomi 客户端，build 明确退出 2，不生成假 HAP/APK。
- 后端在 `backend/supabase`，CLI 统一 `npm run supabase -- ...`，自动固定 `--workdir backend`。
  `contracts` 保存实际 API/数据/事件/功能矩阵；`brand` 保存品牌哈希索引、tokens 和设计参考。
  原 scripts 已迁为 `tools`；根 npm 命令保留为编排入口。根 dist 仅为可重建发布产物。
- 迁移前后库存：原 1,358 个文件无遗漏；359 个 Swift/SQL/图片等不可变文件逐一哈希一致；
  所有 Edge Function 文件与迁移前内容一致。没有上线函数、运行数据库迁移、改账号或密钥。
  canonical 目录中 303 个原有忽略文件已核对字节数与哈希：旧 iOS 生成物/Python/Vite 缓存
  保留在 `NAVA-App/Caches/PlatformMigration/711af21`；8 个 Supabase 本地链接状态文件迁至
  `backend/supabase/.temp`，没有丢失连接状态。回执在 `NAVA-App/Build/TestRuns/platform-layout`。
- 验证通过：Web/Sites/Pages/native-mode 构建、lint、后端检查与类型检查、60 个后端测试、
  46 个 mjs 测试、11 个跨平台/真实工具解析合同、iOS portable/project/release 合同。
  实际 `cap sync android` 成功；`cap copy ios` 后 328 个资源与 dist 逐字节一致。
  320–430px Chromium/WebKit 导航与缩放/减弱动效检查通过；外部事件/记录页 5 尺寸通过。
- 530 个既有 TypeScript 测试为 525 通过/5 失败，与未迁移基线完全相同：Journal 皮肤固定、
  衣橱 GLB 纹理 URI 不匹配，以及 CSS cache tag/SuccessMark/图片数量限制的 3 个旧断言。
  不可把这些写成全绿。完整 verify 曾在旧视觉脚本的 Vite root 处停止；已用
  `tools/web-server.mjs` 统一 100 个浏览器工具并通过实际入口转换、5 尺寸目标复测，未宣称
  37 步总门禁已从头跑至结束。本机无 Xcode/JDK/相应 SDK，没有编造原生编译结果。
- canonical Web CI 已建立，同一 SHA 生成 Sites/Pages 双产物与 source.json。
  本地候选包 `NAVA-App/Build/Sites/Packages/platform-layout-afcdb76/{sites,pages}` 的
  index.html 字节一致。preview 仍为生成镜像；没有删远端、改线上 URL 或覆盖其历史。
  GitHub Actions 计费阻塞和 Sites 写入凭据 404 仍未解除；新 CI 尚未在线执行，双站未发布。
  因而尚不满足删除 preview 仓库的条件。
- TestFlight 状态仍见下一节：62 没有上传，最近确认上传的是 61。恢复 GitHub Billing 后，
  迁移版本须先做真实 macOS/Xcode 验证再上传；旧 62 候选的代码提交仍可单独追溯，不能把
  本次 Windows 静态验证当成 Apple 已接收。参考 `docs/multi-platform-repository.md`。

## 当前追加：导航错位与周洞察提前生成（2026-11-27）

- 最终正圆比例源码已推送：`2ee9e499cb69edd138c7699d5c1bc53b3cf9d968`。TestFlight
  1.0.0（62）运行 `45988184522` 在启动阶段失败，GitHub注解明确为近期付款失败或需要
  提高支出限额；任务仅5秒，未启动编译、签名或Apple上传。需处理GitHub Billing & plans
  后重试同一候选。不能将该问题归因为代码或AI额度；最新确认上传仍为61。
- 同源Sites/Pages产物已保存于 `Build/Sites/Packages/testflight-62-circular`，各自source.json
  指向上述提交，尚未发布。Sites写入凭据404仍未解决，两站继续保留原线上版本以维持一致；
  未覆盖已有preview镜像中未推送的历史生成提交。恢复后以本目录替代旧testflight-62候选包。
- 导航已修复：旧版把按钮选中动画的临时transform矩形写进选择层，另叠加圆形边框和halo。
  现改为稳定offset布局坐标、缩放预览下的手指坐标换算和单一选择层；图标反馈不改变按钮位置。
  普通入口使用首页/报告/成长/我的两字标签、11px字号及5px间距；中央AI入口调整为76–88px，
  内部聊天图标调整为42%。浅蓝玻璃底座与单层移动高亮延续NAVA配色。
- 用户随后指出普通入口底形仍偏长：普通按钮和选择层已统一50–54px等宽等高，拖动时
  也不拉伸形状；两侧重新分配空间并维持至少4px的中央圆盘避让。新的宽高断言已通过
  320–430px双浏览器及缩放/减弱动效检查；200%文字24状态、导航16测试、lint、build通过。
- 双浏览器导航动效、四尺寸、缩放及减少动态效果均通过；额外320px双浏览器通过。
  检查选择中心误差≤1px、无双圈、44px目标、不重叠、图文间距、松手提交与取消、边缘返回。
  追加320px正常动效及可见高亮外沿与中央圆盘间距断言，修复用户再次指出的遮挡，不能只验hit box。
  证据在Build/TestRuns/App-Checks/navigation-gestures（包含compact子目录）。
  页面导航回归224项通过，导航单元与lint通过。
- AI修复原生验证45973997735大小屏均成功；包含登录软件键盘和iPhone/Watch原生编译。
  两次62上传45976021472、45985883834已取消，以纳入用户追加的导航和正圆比例要求。
  45985883834日志确认在Xcode资产编译阶段取消，没有完成归档或上传；取消回执与账单
  阻塞注解保存在Build/TestRuns/release62-cancelled.log及release62-circular-upload-annotation.txt。
  当前最新已确认接受上传仍为61。不要将已取消62称为已上线。
- 周洞察预生成已合入并挂载已登录App shell：保存/同步/补录/删除记录，以及个性化资料或
  授权变化后核对自然周；启动检查当前及前5周。5个真实记录日且获得同意后才发起请求，
  云端按数据指纹复用既有持久报告；打开页面优先peek已预热结果。未更改数据库或Edge函数。
  同一客户端按账号/周/语言串行不同数据版本，相同请求合并，失败不盲重试也不阻塞其他周。
  App关闭期间JS不执行，下次启动补齐；跨设备全局恰好一次生成需要另行服务端原子租约，
  当前不宣称该保证。已有云端缓存仍在服务端做数据指纹检验，不将旧来源报告当新结果。
- 全量发布检查已完成（release62-verify-final.log至第13项；两处旧名称断言更新后，
  release62-verify-resume.log完成第14至37项）。生产认证检查通过。最新正圆比例修正
  仅涉及导航选择尺寸与位置，另跑双浏览器视觉、导航合同、200%文字、lint和正式构建。
- 周洞察27项合同与真实hook运行夹具通过：5日且同意时后台生成并预热缓存，重复事件
  不重复请求，4日/未同意不调用；未访问报告页面、真实模型或生产写接口。

## 当前 AI 流程审计与修复（2026-11-27）

- 用户要求检查所有 AI 流程并区分代码、额度及其他原因；已明确授权仅部署七个函数修复，不改数据库、密钥或账号数据。本节覆盖下方较早发布状态。
- 已修复：语音取消被误报为流式失败、旧轮次污染新轮次状态、归档取消后重试、原生识别错误未清理、关闭朗读后仍播放、字幕自动跟随被平滑滚动打断。
- 看图/饮食/面部识别增加完整输出和有界响应检查，聊天多图按数量分配输出预算；服务商余额不足、额度耗尽、限流、鉴权、超时分别映射，前端保留安全错误原因。饮食短摘要不再截句，并限制修复调用次数。记录页结构化输出按六类真实字段校验，不把图片猜测当成主观或时间事实。
- 七函数最终部署与线上下载核验完成：ai-chat-reply v60、journal-assistant v17、ai-extract-data v39、diet-extract v39、face-analyze v36、ai-diet-report v35、admin-service-status v6，均 ACTIVE/JWT=true；39/39 bundle 文件与当前源码匹配。未改 ai-health-report、food-visualize、数据库和密钥。
- DeepSeek NAVA 专用持久环境变量与线上凭据摘要匹配（仅比较结果，不输出密钥/摘要）；官方余额查询可用，最小正常请求 HTTP 200，约两秒。本轮无 DeepSeek 充值依据。视觉密钥来源映射已核实，但 DashScope/Aidge 实时余额及完整付费图像生成未验证。
- 定向取消、输出合同及原生清理回归通过；七函数 Deno 检查、前端类型、生产认证合同、共享 Supabase 检查通过。真实语音组件 Chromium/WebKit 四尺寸滚动检查通过；截图是模拟安全区夹具，不是真机/麦克风验收。完整发布回归全部完成：旧后端测试原要求不完整输出返回400，更新为明确502/provider_incomplete_response后从失败项继续，原认证/隐私/多类别断言均保留。两段日志为 ai-audit-verify-final.log 和 ai-audit-verify-resume.log；最终 build 再次通过。
- 证据位于 `Build/TestRuns/ai-audit-*` 及 `Build/TestRuns/App-Checks/voice-caption-scroll`。本轮待上传1.0.0（62）；最新已确认的原生上传仍为61、源码7cff1403eab0279235149ba970db07859f59fdef、Actions45963987694，不能把本轮修复算入61。原生验证45973997735使用0265028，iPhone/Watch编译通过，模拟器键盘测试仍运行；之后的前端变化仅三个点按钮样式，已单独复核。最终提交跳过重复自动验证，签名上传流程仍会构建最终源码。
- 仍有边界：客户端取消无法回滚已提交的数据库写入；完整视觉生成和真实扬声器回声/插话体验需要实际服务/设备验证。不能据单元测试宣称所有模型服务均在线。
- Sites 平台读取原项目成功，但写入凭据接口连续返回 project_not_found（404），刷新同一项目后仍然如此。保留原项目和线上版本278；未新建替代站点或更改访问策略。双站同步发布目前被该平台问题阻塞。
- 用户追加移除语音页右上角三个点的方形背景：语音组件自身显式重置原生按钮外观、边框、阴影，默认/展开均透明，保留44px触控范围、按下反馈和键盘焦点。四尺寸双浏览器滚动复核及最终构建通过。

## 当前追加：语音插话与周节律可读性（2026-11-26，发布候选）

- 语音聊天在 AI 流式回答期间启用低延迟插话监听；只有识别出有效文字、音量达到上一轮用户说话响度附近且不是扬声器回声时才会中断。有效插话会立即取消当前模型流与朗读，并沿用原有静音终点提交为新一轮输入；轻微环境声不会触发。
- iOS 录音会话改为 `playAndRecord`／`voiceChat` 并启用系统语音处理；原生层向前端节流发送分贝值，用于动态音量门限。浏览器无电平能力时仍要求先识别到文字。
- 周节律图在 320、360、375、390、430 宽度把七个日期沿整幅图均匀展开，缩小日期字号并保留点值层级；视觉门禁会直接检查相邻日期不重叠。
- AI 周节律洞察移除小猫占位，五条各占一行。客户端不再截断长句伪装合规；服务端源码要求模型生成五条语义完整、每条十四个汉字的文本，并在失败时完整重写。该 Edge Function 代码尚未部署，需用户单独明确授权后才能让生产生成端立即采用新合同。
- 完整 `npm run verify`、生产鉴权合同、`build:native`、iOS release check/test、周报专项与语音插话专项均已通过。原生 Actions `45704307258` 的 iPhone SE（第 3 代）和 iPhone 15 Pro Max 最终均通过；小屏首次尝试是托管模拟器冷启动超时，重跑后通过，未把失败尝试记为成功。
- TestFlight 1.0.0（58）使用源码 `d5040f2e1f650a3011bcf117414a2abb791023c3`。上传 Actions `45709550201` 成功，Apple 于北京时间 2026-11-26 06:14:39 返回 `UPLOAD SUCCEEDED with no errors, 1 warning`；Delivery UUID 为 `3e07b874-0987-4f1c-9828-f2d825734fb6`。签名 artifact `15068255854` / `nava-ios-1.0.0-58`，SHA-256 为 `870186c113a7c2df48d81ca1a98156d8c698ad61a0c3aac83333c40e80f1c2ac`。Apple 处理完成及测试组可安装状态仍需在 App Store Connect 核实。

## 当前追加：稳定文件名与发布候选复核

- 用户要求 APP 源码、样式和素材不再用 `vN` 迭代后缀；修改既有功能时覆盖稳定文件，而不是保留平行旧版。当前运行时素材、Journal CSS、食物图合同模块、节律基准脚本和通知配图已改为语义化稳定名称，旧首页场景和旧图标候选移入项目 `trash`，不进入发布包。
- 仅保留不能安全移除的版本标识：数据库迁移、外部 API/依赖协议、已发布缓存兼容键、科学模型溯源及 Apple/TestFlight 构建号。该规则已写入仓库 `AGENTS.md`。
- iOS AppIcon 已由旧的蓝色 NAVA 文字图替换为蓝色纳瓦猫双伴侣图；源设计目录只保留无版本后缀的当前文件，旧图标保留在项目 `trash` 以便人工恢复。
- 本轮发布门禁在发现周报测试仍断言旧模型标识和旧组件 DOM 后，已将测试改为稳定无版本模型标识与 `AdaptiveWeeklyInsights` 组件合同；完整发布验证需在本段改名后重新执行。

## 当前追加：认证页统一锚点与单份背景（正在验证）

- 注册、重置密码、验证码登录统一到密码登录的字标大小／位置和首框基准；多出的字段仅在表单内滚动。
- 认证输入关闭灰色 WebKit 点击高亮、原生 inset 外观及阴影，保留连续焦点边框、选择和自动填充。
- 普通网页版只由整屏 stage 绘制纹理，消除内层窄容器重复背景形成的竖直接缝；桌面设备模拟器保持设备内独立画布。
- 背景专项20个窗口／输入设备／引擎状态通过并查看宽屏截图；认证键盘专项364状态通过（含中英文、四种模式共享锚点和末项滚动）。55包不包含这些新修改。
- 用户追加移除右侧所有外部环境模拟、引导／完成页／提醒测试入口以及机型选择。现固定iPhone 15 Plus，忽略旧本地机型偏好，居中并按浏览器宽高缩放；40组窗口/路由检查通过。真实手机浏览器仍为可用的全屏布局。
- 新发布回归正在复核；前次全量在小猫交互夹具未等待播放器ready而中止，现补齐ready和动作开始等待，未改变产品动画或跳过动作断言。
- 原生截图与xcresult分开保存，便于下载并逐张查看，测试内容及断言不变。

## 当前追加：双网站恢复、场景一致性与内部历史记录

- 用户于 2026-11-22 明确恢复两个网站发布，覆盖此前网站暂停要求。两个网站现已同步发布源码 f15d191de95bf7820cca8bf500c48afbdfe2f273；GitHub Pages镜像70abea8、Actions45025200650成功，Sites第278版、源码镜像6496b52a、部署appgdep_6b02e7c860888191a2466358f1adb8db成功。
- 实际公网检查通过：两个站点各6个关键资源哈希匹配、强制正常登录、同一canonical Supabase；另外逐站核对动态小猫/静态备用/记事册3个素材哈希。Pages source.json指向上述源码。最终lint及两种构建通过，证据位于 Build/TestRuns/shop-navigation-products/public 和 App-Checks/scene-public-assets.json。
- 用户指出首页预览小猫不同：截图脚本使用 reducedMotion=reduce，显示旧 home-mascot-v5 备用图；App 正常使用 home-idle.webp，未被替换。现从真实播放器画布提取 home-idle-poster.webp 作为静态备用，保留同一角色；正常截图另验画布 ready、clip 和静态图隐藏。
- 记事册缩小、靠近小猫左下方并降低透视；独立透明圆形点击区与小猫、快速记录分开，保持原待办入口。Web/iOS 共用素材与组件，设计记忆已加入 AGENTS.md。
- 场景专项复核：Chromium/WebKit 在320–430宽的10组正常动画/静态备用状态通过；记事册圆形点击区约65–88px、小猫约77–104px，彼此有间隔，不覆盖快速记录，透明角落不接收记事册点击。证据含真实命中几何，位于 Build/TestRuns/App-Checks/home-scene。此处为浏览器预览，非真机截图。
- Web/native模式在相同模拟安全区下，首页/日历/待办×三宽度×中英文18组几何和样式一致；证据位于 platform-parity。生产认证合同与共享Supabase核验通过。
- 发布回归已完成 verify.ps1 的全部检查：首次运行在静态备用图误放动画目录处中止，修正后从该项继续；六模块视觉检查另遇夹具访问生产Realtime的DNS错误，隔离夹具连接后该项及后续全部通过。原检查断言未减弱；三段日志为 release-web-sync-verify.log、release-web-sync-verify-resume.log、release-web-sync-verify-8.log。最终咪友38布局通过，记录页70动画状态、导航224检查、弹层70状态及200%文字24状态通过。
- 原生验证运行45023310138最终大小屏均通过：小屏首次冷启动simctl launch在180秒超时，尚未进入XCTest，重试该设备后通过；不把失败尝试计为通过。产品源码0d0e75ca773f8917e0719861dbe66c2c0b8909ca到发布源码f15d191仅修改检查夹具/证据文档，运行时代码完全一致。TestFlight55上传运行45025382057已成功，Apple于北京时间2026-11-22 21:19:36接受上传；Delivery UUID为375ea235-1a7d-473d-b17f-5bba3e83a22d，仅有既知SDK后续要求警告。Apple处理完成／测试组可安装状态未另行核实。
- 已人工查看该运行大屏模拟器导出的6张登录/验证码键盘/原生相册截图。完整artifact下载超时，仅保留收到的数据，并从中提取经CRC校验的完整PNG；不宣称完整原生截图归档已下载。证据在 App-Checks/release-55/large-screenshots。
- 用户明确授权向其既有账号增加待办，并向当前全部内部账号复制长期记录。已向模板账号新增22条测试待办（历史9天隔天分布，后续2天）；向另外8个既有账号复制1024条非面容日记、8条旧版饮食记录和192条待办，复制280张私有食物照片。没有新增账号、面容、11月22日记录，也没有改权限、认证、聊天或已有记录。
- 整天记录按账号在两个隔日组中重排，保持睡眠跨日时间和同日饮食/运动关联，并保持待办稀疏。数据标注模拟测试；校验字段合同、归属、照片数量及已有行不变。私人快照、计划、SQL及回执仅在 Build/TestRuns/App-Checks/internal-history，不进Git。
- 后续保存时间校正意外触发了既有食物配图钩子；270个相关任务已置为stale、轮换worker token并停止重试。已发出请求无法撤回，不宣称零模型调用/零费用。后续日期重排在事务内仅临时关闭配图触发器，提交前恢复，其他约束和权限不变。

## 当前追加：54 之后的日历安全区与咪友修正（已包含在55上传包）

- 日历绝对定位内容区域在滚动容器之外预留完整系统顶部安全区，覆盖周/月/统计及菜单；键盘规则不再覆盖该 inset。长期规则已写入 AGENTS.md 和 PRODUCT_SCREEN_ARCHITECTURE.md。
- 用户指出安全区修补后的背景接缝：日历背景现统一绘制在整屏 phone-frame，内层透明；没有用覆盖条遮缝。
- 首页连续切换中英文不再收起快捷图标列；新增小猫左下方场景记事册（透明 WebP，640×427，约52KB），点击圆形隐形范围进入原有今日待办，原待办图标保留。健康快捷盘/组件排序时隐藏记事册，避免抢占交互。
- 面对面内容组下移到中心偏上；单个标题原位切换闲置/发现状态，停止查找为小字操作；面对面及添加好友补齐语言/界面皮肤菜单。
- 管理员升级直接请求原有受保护后端，成功后刷新角色列表，不展示升级确认/成功横幅；失败提示和降级确认保留。没有变更真实账号权限。
- 原生分享邀请从纯文本改为 PNG 邀请卡（邀请码与步骤），复用临时文件分享与清理；网页版和通讯录仍使用文字。该入口不依赖微信 OAuth，微信登录配置未动；微信真机接收仍待验证。
- 已通过：日历 Chromium/WebKit 10 布局及三皮肤安全区背景连续性；首页/咪友/日历安全区、连续语言切换和记事册待办导航 12 布局；面对面 5 尺寸及模拟原生分享文件合同；管理员27设备组；原生分享清理/取消等4测试；lint、最终 build:native。附近无线电和微信发送仍非真机验收。
- 专项检查及截图见 Build/TestRuns/App-Checks/calendar-readability、home-navigation-insets、miyou-nearby，以及 Build/TestRuns/workspace-runs/admin-console-navigation。测试均使用本地夹具/隔离数据库，附近原生无线电桥为模拟。网站发布授权已恢复，以本文顶部最新发布状态为准。

## 当前发布：TestFlight 1.0.0（54）已获 Apple 接收

- 签名源码 `ffa6be05e2f41a5ff3e0a51ff035aa1fd651daea`，原生检查 Actions `44970929946` 大小屏全部通过。
- 上传 Actions `44972384595` 成功；Apple 于北京时间 2026-11-22 09:55:24 返回
  `UPLOAD SUCCEEDED with no errors, 1 warning`，Delivery UUID `67f335b0-4502-4677-99ec-d90138b47c70`。
- 签名 artifact `14733889542` / `nava-ios-1.0.0-54`。本地回执、截图和检查记录位于
  `Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/App-Checks/release-54`。
- 包含菜单精简、首页语言入口、首页/返回导航、安全区、个人健康提醒/APNs 客户端及 NAVA 视觉密钥配置接线。
  本轮修复小屏报告溢出、咪友照料入口可见性和记录换肤保草稿等问题。
- Apple 唯一警告为 2027 年 4 月起要求 iOS 27 SDK（90725）；本次上传已接受。
  Apple 后续处理和测试组可安装状态未单独核实；没有宣称 APNs 已送达真机。网站仍暂停。

## 当前追加：发布前逐页复核与菜单精简

- 用户明确授权检查通过后上传新 TestFlight，网站仍暂停。
- 页面更多菜单固定保留语言和界面皮肤；聊天保留新会话/历史/语音聊天，朗读开关归入语音页面；
  通知保留提醒设置/多选，多选仍可全选、已读、删除；详细资料保留数据与 AI 偏好。
  日历保留统计/当日报告，回到今天使用正文已有按钮；记录回顾移除重复动作，编辑从当日记录进入。
- 所有 React 页面菜单共享账号皮肤状态，记录页皮肤通过既有消息端口更新、不重载 iframe 草稿。
- 本轮修复窄短屏健康报告横向溢出；咪友小屏小猫展示区按剩余高度伸缩，保留三个照料入口。
  积分卡/添加积分卡原本未绑定操作的更多按钮已接入共享菜单，仅语言与界面皮肤两项。
- 发布检查：完整 `npm run verify` 已运行；最后的咪友隔离测试补齐 LocaleProvider 后，发现并修复
  320px 照料布局，专项补跑 38 布局通过。其余全套检查通过，最终 build/lint/shop:test 通过。
  菜单 12 页×中英×4尺寸及桌面设备、记录换肤保草稿8组、WebKit全页480状态、六模块24竖屏通过。
  Chromium全页发现的320px报告溢出修复后80状态补跑通过；production auth合同通过。
  证据统一在 `Build/TestRuns/App-Checks/release-54` 及各脚本指定输出。
- 原生认证/键盘检查 `44959113812`：大屏通过，小屏首次启动空 WebView，重跑在系统获取应用
  background assertion 时超时；`44962457279` 两端均编译成功，但首次 simctl launch 超时，未进入 UI 断言。
  `44963873123` 小屏登录/键盘全项通过，大屏照片/文件取消保草稿通过；另一项分别遇到
  PHPicker 远程 AX activation point 无效、首次键盘服务 10 秒内未出现。系统取消改为按已观测
  导航按钮位置点按并核对真实取消/草稿，首次键盘有界等待 30 秒，所有布局断言保留。
  `44965555496` 大屏首次键盘 AX 消失/Files 面板未完成加载，小屏长时间未完成检查，已取消该次
  剩余任务并保存日志。当前改用 macOS 15 Apple Silicon / Xcode 26.3（与分发工具链同代），
  `aa99bb1` / Actions `44967634516` 大屏两项原生 UI 全部通过；小屏在 NAVA 启动前的系统桌面
  截图 45 秒超时。该准备步骤改为有界 90 秒；`750d313` / Actions `44968671978` 小屏两项全通过，
  大屏照片/文件通过，登录反馈行与按钮比较失败。该比较原先跨多次 AX 查询（失败查询间隔 25 秒），
  当前改为同一 hierarchy snapshot 的密码、反馈、按钮几何比较，保持边界容差并在断言前截图。
  最终 `ffa6be05e2f41a5ff3e0a51ff035aa1fd651daea` / Actions `44970929946` 大小屏两项全部通过；
  已核对最终中文反馈键盘截图及小屏英文反馈截图。浏览器登录键盘追加 236 个字段状态通过。
  失败运行不计为通过。
  同一提交的 54 版签名上传任务 `44972384595` 已成功，Apple 接收信息见上方。

## 当前追加：个人提醒、APNs 与客户端修正（已包含在 54）

- 用户纠正：按昨日及往期记录决定提醒内容/时间；不采用每天最多平移 15 分钟的限制。
  该限制已移除，近期观测加权、工作日/周末、明确待办时间和个人照料习惯参与规划。
- 14 项提醒、具体建议、共享照料检查及后端到点重读已完成源码；详见 `NOTIFICATIONS_DELIVERY.md`。
  migration 202611220006 和 health-agent-notify/push-dispatch 已部署，cron 已启用。
  APNs 和内部派发 secret 已配置；目前有效 iOS token 为零，不能宣称已送达真机。
  用户提供的私钥已移出下载目录到项目 Documents/Private/AppleAPNs，验证指纹和受限 ACL；
  该路径不在源码仓库，秘密及移动收据不得提交。
- 首页快捷列新增中英切换；独立一级页左上角返回首页，详情/编辑仍返回上一层。
  修复咪友无键盘时顶部安全区；关键词搜索和键盘状态使用同一顶部 inset。
  专项导航/安全区 12 布局及导航视觉 224 检查通过；14 项提醒设置五窗口通过。
- 已获用户确认原 DASHSCOPE_API_KEY 为 NAVA 专用。canonical 项目必须显式设置
  NAVA_VISION_KEY_SOURCE 才可使用该既有密钥；其他项目和空的专用配置不会自动兜底。
  ai-chat-reply/journal-assistant/diet-extract/face-analyze/admin-service-status 已部署该映射。
  修复的是配置链路，不是已证明充值不足，也未宣称逐图真实识别准确率。
- 本轮客户端修改已随 TestFlight 54 上传；需要安装新版才能采用新客户端接线，两个网站继续暂停。
  无新增生产账号、健康记录或互相测试消息。后台和检查回执在 Build/TestRuns/App-Checks/health-agent。


## 当前追加：饮食成菜识别与参考库（后端）

用户最新食物例图要求已加入共享 `dish-identity.ts`，同时用于 `journal-assistant` 的 food 请求和 `diet-extract`。
一道复合菜保持一个菜名：牛排含配菜、披萨、手撕包菜、两种配菜的排骨汤；保留烤鸡/炸鸡腿等做法区别，品牌须有包装或用户说明。
麻辣烫内部配料不拆成菜名；火锅独立菜盘可分项，但整桌、骨头和未喝下的锅底不等于个人摄入。

迁移 `202611220005_food_composition_reference.sql` 已在 canonical Supabase 部署，导入官方 USDA FNDDS 2021–2023（2024-10-31 release）的 5,431 条含营养数据记录；1 条无营养记录未导入。
表只允许认证用户读取，客户端不可写、匿名不可读。保留每 100 g 营养、份量克重、FDC ID、来源链接；32 条通用参考用于无食物文字的照片。
两个入口已部署数据库参考读取，`journal-assistant` v12、`diet-extract` v33 均 ACTIVE 且 JWT 开启；2 秒超时后继续原有模型估算。中文关键词/英文文字可检索完整库；这不是对照片先识别再精确检索的第二轮模型流程，也不是完整中国菜谱或品牌营养表。
本次不修改 APP 包或发布网站；53 已安装客户端的服务器识别请求可使用这些后端变更。
检查：两端 Deno type check、4 条参考读取/超时/份量/命名测试及 4 条现有饮食展示测试通过。实际模型逐图正确率尚未测定，不承诺照片估算精确。
数据库部署回执：`Build/TestRuns/App-Checks/food-reference/receipt.json`。来源和导入方法见 `AI_KNOWLEDGE_HARNESS.md`。

用户明确授权的既有账号历史数据已写入：2026-11-04 至 11-21，共 18 天；新增情绪/睡眠/运动/专注各 18 条、饮食 53 条（35 个原图引用），总计 125 条。
数据按前端及服务器字段格式生成，标记模拟/估算；已有食物及面容记录保留，未新增面容或 11 月 22 日记录，未创建账号。
私人账号标识、逐条数据和执行回执仅保留本地 `Build/TestRuns/App-Checks/november-history`，不提交进 Git。

## 历史版本：53 版已上传 — 面对面、直接进入与日历

当前候选承接 52：移除咪友名字前置页，沿用现有账号资料，好友接受后自动创建「纳瓦咪」。
添加好友入口集中右上角，修复搜索框重复焦点背景及顶部底色；系统联系人选择后打开短信邀请。
新增面对面页面：CoreMotion 摇动 + Network Bonjour 点对点发现，90 秒临时凭据、认证解析与好友请求；
发现不直接建立关系，仍需对方接受。后台及离开停止发现，回前台重新监听摇动。
Apple Health 每次点按重新请求并同步，不将请求过视为授权成功；Watch 等 WCSession 激活后读取配对状态，
通过系统排队发送快照，不把未实时连通等同未配对。周报告固定「AI 周节律洞察」，缺记录同样三条 bullet。
侧聊追加的日历设计已实现：默认周视图、黄色选中日期、水平平台中央凹槽中的尖角原位展开整月；当天真实记录时间轴，统计与综合报告保留在更多菜单。
本轮新增迁移 003/004 已选择性部署，现为 8 张表、53 个字段，权限与 cron 元数据核对通过；未创建账号。53 版已获 Apple 接收，网站仍暂停；不创建生产测试账号。

本地完整 `npm run verify` 已通过（`miyou/release-53-stable-verify.log`），生产认证探针通过。
较早云端运行的系统相册等待超时；发现 Camera 7.0.5 在 PHPicker 前额外请求整个图库权限。
新增安装后受版本约束的补丁：直接打开 PHPicker，仅通过所选 item provider 读取，取消 PHAsset 标识符访问；相机与保存图库权限保持原实现。
补丁依据 Apple PHPicker 隐私文档。补丁源码 ccf3653 的原生工作流 44935820698 已成功：iPhone 15 Pro Max 和 iPhone SE（第 3 代）的 iPhone/Watch 编译及键盘、照片、文件系统 UI 检查通过；较早超时保留为失败历史。
日历最后修正采用真正的圆角矩形加中央减去蒙版，保留水平顶边及普通左右外圆角；中央槽平滑接边。Chromium/WebKit 共 10 种布局检查通过。

## TestFlight 1.0.0（53）已上传

- 签名源码：`5c846990a3edcbd7c1db69796a46314d6cbf401f`。
- 上传工作流 `44938556076` 成功；Apple 接收时间 `2026-11-21T19:14:59Z`（北京时间 11 月 22 日 03:14:59）。
- Delivery UUID：`ddbc5101-3366-4680-8aa6-54844424c55a`；日志 `Build/TestRuns/App-Checks/miyou/testflight-53-upload.log`。
- 签名产物 `nava-ios-1.0.0-53`，artifact ID `14720343933`，937,925,120 bytes。
- Apple 返回非阻断 SDK 提醒 90725，本次已接收；Apple 后续处理、出口合规状态和测试组可安装状态尚未单独核实。
- 该版本包含本节列出的咪友直接进入、好友自动共养、面对面发现、Health/Watch 重试、三条周洞察、系统相册权限修复及周/月日历。未发布网站。

## 52 版交付记录（下述行为已由当前工作更新）

旧开发原型已替换为真实账号 RPC 客户端和已部署 SQL。统一「咪友空间」命名，按用户聊天截图实现
头像/日期/引用/表情/输入栏；双方单独确认共同养猫，服务器保存名字、照料记录、计时和成长。
食物扩到 8 种、运动 6 种、休息 3 种；透明图标遵循报告页风格。最新反馈已移除照料菜单的说明句，
不展示「小猫正忙着，完成后再安排下一项」或同类操作引导。最新圈图要求进一步移除双人头像、
猫咪对白、照料倒计时、每日小圆点及底部照料记录；后台计时和记录继续保存。
随后用户明确圈内全部删除，白色成长进度条也已移除；保留成长文字和底部三枚大图标入口
「喂食／运动／休息」，并验证紧凑屏完整显示。英文目录改用 Pumpkin 等短名称，逐项验证单行。
最新头像反馈覆盖先前删除双人头像的要求：右上角恢复为两个重叠圆形图片、白色细边，不恢复
姓名首字或爱心。优先显示个人资料头像；无图或加载失败时按账号固定使用四款原创动物头像。
Sign in with Apple 不返回账户头像。好友头像只向已接受且未屏蔽关系开放当前图片，私有桶不公开。

用户明确要求完成 Supabase 后端后，已选择性部署 `202611220001_miyou_space.sql`、`202611220002_miyou_retention.sql`。
现有项目现含 7 张表、49 个字段、17 项照料目录及活跃消息清理任务。export-user-data 已为 ACTIVE v35，JWT 开启、导出格式 1.5.0。
网站继续暂缓发布；TestFlight 1.0.0（52）已由 Apple 接收，签名源码为 `78a1735de2af057feb93c8558da959203fc326f1`。
详细合同和研究依据在 `app-backend.md`、`PRODUCT_SCREEN_ARCHITECTURE.md` 当前章节。
用户随后明确：咪友空间属于同一 APP，沿用已有 NAVA 账号，不创建额外生产测试账号。
已核对客户端沿用现有 Supabase 会话、服务端使用 auth.uid()；join 只初始化该账号的社交资料。
取消先前提出的两个生产测试账号安排。本地隔离测试身份不是线上账号；双人线上验收如继续，
仅使用获得授权的现有用户，不能自动拿现有用户数据互发测试消息。之后用户已授权并完成上述后端部署。

已通过：类型检查、lint、隔离 PostgreSQL 17 项场景、两个浏览器会话互聊与共养、
Chromium/WebKit 五种屏宽 38 个布局及头像状态（含键盘/表情/猫房/中英文选择弹层）、生产认证契约探针。
截图和日志在 `Build/TestRuns/App-Checks/miyou`。最终签名源码的完整 `npm run verify` 已一次运行通过，
日志为 `release-52-verify.log`；生产认证探针通过。较早的失败和分段日志保留作为历史，
本地几何夹具已隔离外部 Realtime WebSocket，避免将网络波动当成布局错误。
当前不包含原生录音消息、附件聊天、蓝牙近距离加好友、好友健康资料分享或远程推送；语音按钮是转写。
后端已部署并核对表结构、权限、目录和 cron 元数据；遵循用户要求不另建生产测试账号，不把双人实测设为发布前提。

## TestFlight 1.0.0（52）已上传

- 发布源码：`78a1735de2af057feb93c8558da959203fc326f1`，沿用原 release 分支。
- 签名上传工作流 `44922342250` 成功；Apple 接收时间为 `2026-11-21T16:10:37Z`，
  Delivery UUID 为 `e2f1165a-bc95-46cf-956b-ff94d0e6fb23`。测试组可安装状态尚未单独核实。
- 签名产物 `nava-ios-1.0.0-52`：artifact ID `14714970241`，935,182,469 bytes。
  上传日志位于 `Build/TestRuns/App-Checks/miyou/testflight-52-upload.log`。
- 同一源码的原生验证工作流 `44920576500` 在 iPhone SE（第 3 代）和 iPhone 15 Pro Max 均成功。
- Apple 返回非阻断 SDK 提醒 90725：2027 年 4 月起需要 iOS 27 SDK，本次上传已被接收。
- 此版本包含真实咪友账号互聊、共养猫、重叠图片头像、精简猫房和短英文目录；生产后端已部署，
  不再是旧的本地社交原型。功能范围以本节前述限制为准，未发布网站。


## TestFlight 1.0.0（51）已上传（北京时间 2026-11-21）

签名归档使用源码 `467624ba2593bed3a5b09b4bf449db0469e5c630`。Apple 于 21:02:21 接收 IPA，
Delivery UUID 为 `0dfbfda5-130c-45c5-8865-0000026fa3c7`。上传任务为 `44904561303`。
签名产物 `nava-ios-1.0.0-51` 的 GitHub artifact ID 为 `14707934145`。测试组可安装状态尚未单独核实。
较早的两次签名任务均在打包前取消，未占用版本号。Apple 返回 SDK 提醒 90725，
2027 年 4 月起上传需 iOS 27 SDK。本次交付已被接收。

`npm run verify`（含更新过的浏览器断言）和生产认证探针通过。原生验证 `44904461628` 在
iPhone SE（第 3 代）和 iPhone 15 Pro Max 通过登录键盘、系统相册和 Files 取消后保留草稿。
此前候选的紧凑模拟器曾在等待登录标识和查找取消控件时失败，最终轮次已通过。浏览器回归验证
相机按钮直接调用 `source: "camera"`，并确认取消和迟到回调不会覆盖记录。真实相机取景、
麦克风、生产视觉供应商和微信分享目标需真机或已配置的生产环境验收。

签名回执与截图在 `App-Checks/release-51-visual`，原生截图在
`App-Checks/release-51-native/44904461628-*`。完整验证日志是
`App-Checks/release-51-final-467624b-verify.log`。周报五种屏宽通过 Chromium 与 WebKit，
截图在 `App-Checks/weekly-readability` 和 `App-Checks/weekly-readability-webkit`。浏览器验证
用于分享的 PNG 与预览匹配。咪有空间在双引擎的 320px 与 390px 验证聊天日期及 21 天到期，
只在开发演示启用。此后更新的演示 CSS 和验证脚本不在签名归档内。

## TestFlight 51 界面与 AI 改动

- 成长任务把火焰移到累计成长卡右上角，升级提示和勋章数量共用一行。展开内容合为一段，显示当前等级附近的三档。
- 登录等待期间保留登录表单，主界面首帧读取当前账号在本机保存的皮肤。快速记录扇形加高，保留六个按钮的位置。中文小猫气泡按分句设置换行。
- 健康报告首次进入默认显示「全部」和最近结束的自然周。周报三张卡片去掉外阴影，轨迹图可用高度增加，AI 洞察卡直接展示三条短摘要和放大的小猫。海报入口打开图片预览，并通过 iOS 原生分享面板发送。
- 切后台再返回时保留当前登录和原页面。用户主动退出、登录凭据失效及 iOS 终止进程后的冷启动仍走认证流程。小猫记录页的照片区直接打开 iOS 系统相机，表单内可另从系统相册选择。浏览器使用系统文件输入。
- iOS 聊天相册改用系统多选。相册、拍照和 Files 里的图片可以累计预览，每次最多四张。文本、Markdown、CSV 和 JSON 文件单独附加。点发送才提交，图片在同一条消息的文字上方。通用照片原始文件不会写入聊天历史。生产视觉服务仍需单独确认 NAVA 视觉凭据和真实设备验收。
- 两处估时统一使用已部署的认证 AI 入口。根据授权检查自己的实际专注计时，或向模型提供 ATUS 活动背景。AI 全链路盘点在 `AI_KNOWLEDGE_HARNESS.md`。
- 咪有空间是本地演示，顶部使用无底色图标，会话按时间分组，分享节律摘要在会话菜单里。演示按 21 天移除消息。真实账号互聊、近距离发现及服务端清理尚未上线。
- 网站继续按此前要求暂缓发布。没有数据库迁移或 Edge Function 部署。

## TestFlight 1.0.0（50）已上传（北京时间 2026-11-21）

最终构建源码为 `fb9e5f16b72c0974451be161fc6ccf50560d1459`。原生验证
`44813771542` 在 iPhone SE（第 3 代）和 iPhone 15 Pro Max 通过系统键盘、相册及文件
选择测试。已直接核对两台模拟器的中英文截图。登录壁纸由网页完整绘制，原生桥接报告键盘
边界并固定根视口。键盘开合前后的壁纸两侧采样平均通道差异最大为 0.059/255。
此前 SE 的首次截图纯色与 Xcode 启动超时是失败记录。最终轮次中 15 Pro Max 的 XCTest
界面查询超时，经单设备复跑后通过。浏览器仍按 8px 的品牌到表单设计间距检查，XCTest
按实际无障碍边界保留最少 4pt 的可读间隔。

签名归档任务 `44820661100` 使用同一提交，Apple 于 05:46:14 接收 IPA。Delivery UUID
为 `8101970f-184a-4ab1-85fe-524cec8363dc`。签名产物 `nava-ios-1.0.0-50` 的
GitHub artifact ID 为 `14672931729`。测试组可安装状态待核实，真机验收待进行。
`npm run verify` 在签名源码上完整通过，生产认证探针通过。日志为
`App-Checks/release-50-signed-source-verify.log`。截图汇总、壁纸采样和 Apple 回执在
`App-Checks/release-50-visual`，原生截图在 `App-Checks/release-50-native/44813771542-*`。
网页按用户要求暂缓发布。

## TestFlight 50 界面改动

- 密码登录键盘展开时，NAVA 居中在语言行与表单之间。空间允许时使用收起键盘的字号，
  紧凑屏按剩余高度缩放。Chromium/WebKit 236 项和上面两台 iOS 模拟器通过。
- 健康报告趋势卡与无饮食记录卡共用空态组件。正面只保留图标和「记下一笔，让趋势慢慢
  出现。」，组中心略低于卡片中心。真实零值和有记录的图表保留，48 个浏览器状态通过。
- 小猫情绪记录的 1–10 可选自评使用 26px 设计轨道和实际至少 44px 触区，
  同行右侧显示对应情绪词。拖动时暗色跟随，松手彩色充盈，减弱动态效果时直接显示最终色。
  未交互保持字段为空，辅助技术仍能读到值，保存合同及后端字段校验保持原样。
- 首页六个记录入口和健康报告在后台准备，原页面与底栏保持可操作，到目标页面和数据就绪
  才提交路由。小猫页复用 iframe 首屏 `ready`，换页或返回后丢弃迟到的打开请求。
- 首页四个次级底栏图标与成长任务页统一为 23 CSS px，中央图标与参考页一致。快速记录
  扇形与底栏共用边界，收起提示距中央按钮 12 CSS px。成长任务末卡到底栏留出约 17 CSS px。
  更多菜单随内容定宽，中文和英文的主要选项保持单行。
- 详细资料表单的最后一个按钮是保存。键盘打开时保持当前皮肤的全高背景，滚动由所在页面
  或弹层承担。末尾文字栏距键盘可见边界约 12 CSS px。iOS WKWebView 使用键盘桥接
  固定根视口。登录后的页面使用 Chromium 和 WebKit 复核键盘布局。
- 本地 Chromium/WebKit 合计通过 324 个键盘布局状态与 448 条导航断言，底栏和扇形
  也在四种屏幕尺寸通过，证据在 `App-Checks/mobile-layout`。双语菜单报告在
  `workspace-runs/menus-locale`，236 个登录键盘状态在 `App-Checks/auth-keyboard`。
  原生 Web 资源构建与 iOS 源码前置检查通过。

## 最新 iOS 和餐食验证（北京时间 2026-11-21）

登录源码 18adc5d：232 个 Chromium/WebKit 状态通过，生产认证检查通过。完整 verify
首轮运行至记录页预览的 networkidle 超时，从该步骤重跑至结束通过。日志
`App-Checks/release-18adc5d-verify.log` 与 `release-18adc5d-verify-resume.log`。
原生验证 44773749620 的 SE 3 与 15 Pro Max 均通过，人工核对首屏和反馈状态无裁切。
原始附件位于 `App-Checks/auth-keyboard/native-18adc5d/selected`。
TestFlight 1.0.0(49) 签名归档任务 44778076216 使用同一源码，上传步骤于北京时间
2026-11-21 01:08:37 成功。上传脚本要求 altool 确认成功。测试组可安装状态待 Apple 处理核实。
网页按要求暂缓。

`food-visualize` v7 部署自 382a734，补齐真实透明 PNG 的标准化，
不改变最终PNG或语义QA门槛。静态非交错RGBA/灰度Alpha 8/16位、索引+tRNS 1/2/4/8位
可在8MiB、4Mi像素、单边4096px范围内解码，完整主体等比居中到1024²；不造Alpha、
不删组件、不拉伸或修补裁断盘沿。保留Data.ImageUrl及Aidge原尺寸请求，具体格式限制、
安全`png_*`诊断和验证入口见`app-backend.md`开头。两条云端样本均未验收，已清理。
文字最终 `png_subject_clipped`；照片首轮 `quality_rejected`，第二次 `render_failed`。
下一次调试先查几何/语义拒绝原因。最新收据见 `App-Checks/food-render-live/receipt.json`。
Deno通过21项主测试/20个子步骤，相关8文件lint通过；合格的生成/抠图字节原样保留，
仅不符合尺寸/位置的真实透明图进入标准化，随后仍需原严格PNG和语义QA。

管理员「API 与服务」的 `admin-service-status` 已获授权发布。北京时间 2026-11-21 01:21:32，
Supabase 云端 v1 ACTIVE，部署源码 4cf7e23，JWT 校验开启。线上预检 200，缺失或无效 JWT
均返回 401。Deno 2 项测试、16 个步骤通过，包括普通账号 403。生产构建和 4 个 WebKit 屏宽
的合成样本已通过。证据位于 `App-Checks/admin-service-status`。前端已合入发布分支，现有
TestFlight 49 不含此页。生产管理员余额待登录验证。

## 当前新增候选与已完成后台操作（2026-11-20）

以下为早期候选和后台操作记录，当前版本以上节为准。网页仍因Sites
写入凭据404未同步。用户已明确“先完成TestFlight，网页稍后处理”，本轮优先原生发布，
不尝试单独更新一站。不能把本地截图或旧版原生结果当作新版本已上线。

当前追加：饮食卡片正面底部固定热量/蛋白质/碳水/脂肪四行，左标签右数值单位，真实0保留、
缺失—，四案12状态已通过。旧generic蔬菜大图已去掉，本地燕麦酸奶示意仅strict demo。
保存后生图已获用户单独授权部署：202611202300迁移、私有diet-renders、pg_net/pg_cron与
food-visualize。线上RLS/令牌列不可读/claim不可由客户端调用/单一调度器检查通过。
两条合成记录已完成真实调用并清理：文字样本needs_details，照片两次均透明PNG检查失败；
因此尚不能宣称自动配图可用。已明确文字confidence为0–1的食品身份置信度、无需份量，
补充命名食品示例并通过17步隔离回归后部署；第二轮两条均进入生成，最终文字quality_rejected、
照片aidge_nopermission。临时账号/记录/资产已清理，不能宣称配图可用。
已调研并接入Aidge智能抠图。早期版本4用通用凭据实测403/NoPermission，随后用户配置了
专用RAM最小权限及Supabase两项secret，权限错误已消失，最新验证见上节。
未改密钥、短信或IAM权限。matting签名/凭据隔离/错误脱敏测试通过；详情见app-backend开头。
原生44760568571（a697e1b）两台XCTest均通过，系统相册/文件取消与草稿保留通过；
但人工复核原始SE截图发现快捷按钮底部被裁约9.5pt，不能作为完整视觉通过。
原因是表单32px档需240px而降档阈值仅215px；44px档也有310–322px断档。
已将阈值改为323/275/241px；WebKit新增native-safe-top=20px回归先复现真实溢出。
增加DOM原始边界与所有祖先裁剪区域检查，原生要求快捷按钮完整控件高度，避免AX裁剪框假通过。
66ef6ad虽然通过228个几何状态，用户明确否决其拥挤外观；原生44765875911已取消，49未上传。
最新反馈要求品牌/语言分行，NAVA 居中靠近表单。取消同排 79a80f8 原生运行 44770152776。
依据实际可见高度划分三档。SE 的 339px 包含 20px 安全区、64px 页头、248px 首屏表单与
6px 间隔。主控件 36px，紧凑字段间 8px。大屏控件最高 44px，字段间 10px。
小于物理预算才内部滚动。收起键盘恢复原布局。生产构建和 64 个 Chromium/WebKit 安全区
状态通过，已人工核对小屏首屏和大屏截图。完整浏览器与原生复验以当前候选为准。
4345c90构建/lint/认证/产物与71项报告完成回归通过；另有生成图只读/等待态WebKit4案通过，
没有发出模型请求。真实生图收据：App-Checks/food-render-live/receipt.json（passed=false，cleaned=true），
首轮保留在food-render-live-initial。完整verify已分段完成：a697e1b的1–13阶段通过，
14旧报告入口断言更新后11项通过；d89e0ac的15–17及18–36通过，生产认证通过。
分段收据release-d89e0ac-15-17/remaining.json；曾因PowerShell误判Deno正常stderr中断，
修正运行包装后完整续跑18–36并退出0。66ef6ad仅追加登录密度CSS、回归测试和说明，build/lint通过。

- 登录键盘改为纵向单列，密码下预留反馈行、全宽进入按钮、辅助链接、分隔线和三快捷入口；
  账号/密码标签始终保留，连续圆角左右更直。浏览器168状态通过，当前原生验收待运行。
- 首页卡片短摘要保持一行；中央圆形小猫点击范围限制误触，位置不动；四个导航图标增大。
  非编辑内容禁用系统长按选字，复制走显式按钮；共享菜单保持Language/English一行。
  按路由控制底栏，日历/卡片等深入页面去掉无用途底部遮挡。
- 衣橱/弹窗统一静态2D，首页/记录保留互动。共享BottomSheet透明遮罩、拖柄下滑关闭，
  粗线成功对勾动效；聊天头像用用户资料，复制成功短暂变勾，历史可续聊且最新回复更新时间。
- 记录演出可点击完成、隐藏空字段、保留完成结果、修正猫尾/爪和长图高亮裁切；六类回顾
  使用四张横向滑动面板和圆点，保留小猫与语音入口，指标不混淆完整度与健康评分。
- 全屏完成页仅由六类记录首次新增成功保存触发，同账号本机每日合计一次；编辑、重复保存、
  聊天、任务和普通奖励不弹，奖励仍正常记账。已加载的当天云记录也抑制再次展示，但未新增
  服务端原子锁，不承诺两设备同时提交的全局仅一次。绿色完成背景已从候选移除，图片失败
  返回已保存回顾。Continue使用授权Nunito的静态600字重，修复WebKit可变字体computed600
  仍显示细体的问题；两引擎实际截图和每日流程证据在journal-daily-completion目录。
- 聊天语料331条，来自审阅后的生成候选和原创编写，不是331条“热门网络梗”。按意图、
  情绪、明确偏好筛选后用消息ID稳定随机抽2–4条；1–6文本气泡+至多1贴纸，先保存后渐显。
  38次真实DeepSeek调用（35回复+3路由）结构有效，57,073 tokens，provider耗时
  1.101–2.898s；对照仅部分场景改善，不宣称普遍胜出或完整生产账号端到端通过。
- 已按分别授权部署：ai-chat-reply版本50 ACTIVE、journal-assistant版本7 ACTIVE。
  后者仅purpose=review-conversation陪聊接入语气；提取/翻译/图片仍走原合同。
  证据在App-Checks的ai-chat-deployment-final.json、journal-assistant-deployment.json，
  真实模型评估在chat-tone-live-eval。生产认证检查通过；模型测试用NAVA专用密钥与合成场景。
  已核对本机NAVA密钥与云端旧项摘要相同，补齐程序读取的DEEPSEEK_API_KEY_NAVA名称；
  保留旧项、未换计费账户。新聊天图片按逐图food/fitness/face/generic/uncertain分流，
  用户原话同时进入视觉与最终回复，只有单张可信食物图可产生待确认草稿，不自动保存。
  用户明确将视觉专用Key配置延后，本轮未验证真实视觉模型调用。文件附件正文独立传递，
  不再撞普通消息600字限制，不作为用户健康记录提取；中英文否定/假设提醒不生成待办。
  部署证据ai-chat-images-deployment.json；密钥仅摘要核对收据nava-model-secret-alias.json。
- 发现并修复新增可选字段遗漏整理说明的真实问题：sport.intensity等10项已补齐，
  journal:voice:test 5项通过。报告新数据层读取journal_entries，避免小猫记录不在旧表时
  总报告缺失；同类同日新记录与旧汇总不叠加，未知留空，专注使用实际elapsedMs。
- 健康报告使用共享HealthReportExplorer：六类原创透明插画与名称横滑，中央高图表卡
  占用可用高度、主卡加宽，左右缩小只露8–12px净边；邻卡文字和图表隐藏，滑动/点侧卡切换，
  不显示圆点或箭头。前面只保留标题、值/单位与
  大图表，右上44px图标翻到真实记录明细、指标说明与补充入口；“查看全部”按钮及日期/图表弹层删除。
  背面/非活动卡不可获得焦点，循环回卷保留当前翻面和焦点，减动效模式取消旋转。
  六张分类与一张节律插画使用内置image_gen原创，完整prompt与原PNG留在apps/web-mobile/public/assets/health-report；
  生产加载384px透明WebP，六分类合计139KiB、节律27KiB，BASE_URL兼容Pages。分类保留白色
  圆角底板，仅卡片内翻面图标无底色；分类文字用对应插画深主题色。分类首项“全部 / All”显示原本周
  报告，分类栏始终保留，不再另放“返回图表”。全部使用独立组合收纳盒图标，与节律图标区分。
  下方“情绪记录”等标题与“我的节律”统一图标和文字左边线，左上返回不变。
  图表按实际布局尺寸测量，日期12px可读，隐藏纵轴
  数字并向左右扩宽。情绪强度1–10与旧自评分0–100仍各自固定映射，缺失断开、已记录0保留。
  正面顶部双tab移除。活动卡680ms从头描线、点依次显现、面积渐入，
  切卡/翻回重播；邻卡静态，系统减动效直接展示。仅真实Apple来源心率出现附加类，未编造健康评分。移除旧六卡各自请求
  AI摘要的加载。常规高度一屏，320×568内容区可滚动以保留图表与触控区。
  同日多个Apple来源按字段选择有效值，优先可用快照更新时间、再稳定来源，避免空值覆盖。
  WebKit正常翻面曾出现背面镜像叠字，已为非当前面显式设visibility:hidden；自然等待三态截图通过。
  饮食/能量已在本次候选分开：饮食展示已保存单菜或整餐记录，正面照片/名称，背面已知营养；
  整餐自由文本不拆成伪单菜，共享餐照明确标注，每道菜不分摊整餐/全天总值。能量展示近七天已记录
  热量、蛋白质、碳水、脂肪及饮水，不把缺失当零。能量汇总同日新日记优先，避免与旧汇总重复；
  菜品清单保留两来源的已存记录，不让新晚餐隐藏同日旧午餐，仅去除重复行ID。
  已找到docs/visual-prototypes/diet-photo-flow.html与food-visualize原生俯视菜品链路，但当前默认
  原生入口/视觉Key尚未接通，不宣称自动生成可用；新报告先复用已有diet-photos照片，无照片用明确
  装饰空态。新增全部/能量WebP合计43,462B，原图与prompt保留。
  7eab44a最终产品候选build/lint/artifact/认证及68条图表/完成回归通过；证据为
  feedback-meals-7eab44a-gates-status.json。新版48页面、独立8交互、22设备/入口通过，
  证据为health-report-explorer-interactions/0bb62eb-diet-energy-final/report.json及
  module-responsive-rings/5456037-diet-energy-22-report.json，以及
  health-report-explorer-flip/5456037-diet-energy-final-48-report.json。
  最终Safari菜品标题以内部span处理两行省略，外部h3仍flex居中；额外WebKit390/320三态通过。
  照片真实组件/resolver另用本地隔离媒体验证WebKit320/430共10场景：共享签名仅一次、长图、403、404、
  迟到结果不串卡均通过，见health-report-meal-photos/results.json；不冒充真实云端存储权限检查。
  原生候选785f590任务44751248521已进入两个机型的软件键盘验收，尚未完成。
  与785f590相比，最终产品差异仅HealthReportExplorer的h3内部span与meal标题CSS，登录/键盘/原生
  输入代码完全未改；该报告窄修由上述WebKit补验覆盖。其他后续提交只更新文档与测试脚本。
  旧原生任务44739913088与44748777064因新版报告反馈主动取消，
  不是当前源码的原生通过证据；TestFlight仍为已上传的48，49尚待原生验收后上传。
- 202611201200_journal_optional_review_fields.sql获单独授权，已选择性部署并登记，
  本地PostgreSQL56项、线上9项只读格式校验通过；不改表/RLS/旧记录。
- 用户明确要求重置所有内部账号的AI Chat。北京时间19:50已删除ai_conversations的12条
  消息、ai_conversation_archives的5个归档（22条实际消息），事务提交后两表均0。
  无依赖删除触发器或入向外键；未动账号、日记、健康、积分或媒体。加密恢复快照使用
  Windows DPAPI CurrentUser，位于Build/TestRuns/App-Checks/ai-chat-reset，正文未入日志/Git。
  新客户端云读取覆盖历史缓存，云删除后不能凭旧缓存重建已知归档，回前台刷新，迟到AI
  回复检查来源仍存在；旧版已打开客户端仍有重传/并发边界。新欢迎语/新测试消息不属旧记录。

完整verify已逐段执行，旧只读聊天/底栏断言和可选字段说明遗漏修复后相应门禁通过；当前
合并代码另跑最终build/lint/认证与完整interaction门禁。部分历史真实账号脚本仍保留旧
React模块深入选择器，不是当前journal发布门禁，也没有冒充今天生产账号AI逐入口验收。
最终原生截图、签名上传与双站同步要分别核验并在本节更新结果。不要把测试数量相加冒充
独立产品问题已全部解决。

## 当前发布：腾讯文档反馈与 TestFlight 1.0.0(48)

已登录并完整读取《客观问题》《主观问题》，逐项实现见 PRODUCT_REQUIREMENTS_CHECKLIST.md。
新增记录直达、返回历史、可选引导及跳过、首页快捷提示与可点击统计、猫头像、等级说明、
Enter 前进、照片选择弹层、面部观察入口、资料底部返回、点按展开总结及每日背景轮换均已实现。
四尺寸 Chromium／WebKit 交互检查通过，完整 verify 已分段通过。首页顶部共用边距与行高，
用户明确要求小猫位置和大小保持原样，已恢复并通过八组几何检查，不再移动它补空白。
首次录入已增加超时重试出口，没有将此等同于弱网性能问题全部解决。
布局基线源码 27d909c46c81b118a3eaaf810307f50e8b25a4d9，原生任务44682058403第二次通过；
此前9648b9f任务44680811816只作反馈修改基线，86e580c任务44681508342已被新提交替代取消。
最终源码64f8de913b3db9e6628b2787bed92036c24b574d的原生验收已通过；
TestFlight 1.0.0(48)签名上传任务44706777762全部成功，Apple于北京时间2026-11-20
17:10返回`UPLOAD SUCCEEDED with no errors, 1 warning`。唯一提示为2027年4月起需
使用iOS27 SDK，不影响本次上传；当前上传用Xcode26.3/iOS26.2 SDK。
回执在keyboard-shortcuts/testflight-upload-receipt.txt，运行元数据在testflight-run.json；
签名构建artifact14615304423保留到2026-11-27。Apple后续处理、测试组可安装状态和用户
真机更新尚未核实；未提交App Store正式审核。网页同步仍受下述Sites404阻塞。

用户补充要求文档每项包含网页/App的反应速度、相册及文件跳转。本轮追加：
快捷提示三次轻浮动后淡出（保护焦点、减少动态效果）；六卡片适量增高但不动小猫；
聊天伴侣按用户最新要求只显示“瓦咪儿”，40px透明全身小猫头像，无圆框、底色和阴影；
欢迎语、输入提示和语音称呼同步，自然成功语气保留。成长页说明 XP/积分/节律分数；修复320px双倍文字统计溢出。
记录页数据与资源加载并行，关键素材预加载；补上原生相册可见入口和迟到结果隔离。
聊天文件读取也按会话上下文隔离，浏览器选择/取消保留草稿。
新增 iOS 系统照片/文件选择器边界 XCTest：只在 simulator 编译，设备归档无测试入口，
不登录生产账号、不绕过生产认证；该测试验证真实系统弹层，页面流程另由浏览器测试覆盖。
上述追加源码已完成浏览器验收。当前最终提交64f8de913b3db9e6628b2787bed92036c24b574d，
原生任务44703199201的大屏/小屏两个独立job均成功：iPhone 15 Pro Max与iPhone SE
均通过四个认证模式的键盘检查，以及系统照片/文件窗口打开、取消与草稿保留检查。
最终源码的原始截图已下载核对，14个PNG保存在keyboard-shortcuts/native-feedback-verified
的large/compact目录，manifest保留XCTest原始名称和设备ID；validation.log保留通过记录。
大屏1290×2796、小屏750×1334，均为原生iOS模拟器截图，不是用户真机实测。
完整verify分段通过：verify-refinement.log中前置门禁通过（旧相机测试路径随后更新），
verify-refinement-remaining.log从相机测试到第36组全部通过；build-refinement-final.log、
lint-refinement-final.log、auth-refinement.log、feedback-lifecycle-final.log退出0。
后者覆盖Chromium/WebKit×普通/减少动态效果、慢资源握手、原生桥接取消/迟到结果、
真实浏览器文件选择/照片选择与取消、文件照片互换、新会话附件清理。
原生任务44693697404第一台手机键盘检查通过，但相册打开后没有找到取消按钮；
重查原始日志确认Photo library入口曾出现并被点击，不能把失败归因于入口未安装。
44696874683同样停在Opening photos，并有首个键盘等待超时，均不算通过。
44700373770大屏四模式键盘通过，系统截图确认照片首次权限弹窗出现较晚，
已将SpringBoard等待改为60秒并保留真实弹窗确认/取消/草稿断言；44703199201两设备复测通过。
用户要求最后复查：product-final-review.log八组、lifecycle-final-review.log四组退出0；
随后瓦咪儿修改的wamier-build.log、wamier-lint.log、wamier-ui.log八组均退出0。
浏览器截图product-feedback/wamier-chat.png已人工核对，原生系统测试不冒充完整账号端到端测试。
44695575092、44696359962被后续提交替代取消。

上一轮认证源码 e5a30ed3ed0ac2104cf8263001db9a40a566e967 的原生任务 44672100912 已成功；
该结果仅作为历史记录，最终合并源码的验收以上述44703199201为准，当前实际已上传为1.0.0(48)。

### 已完成的认证布局工作

用户要求键盘展开后密码登录所有入口直接可见、无需上滑；语言按钮在右上，NAVA在下方单独居中。最新反馈要求账号／密码标签一直显示，NAVA上下留白较大，表单内部间隔适中；已实现并通过168个浏览器状态检查。575e4db与c25650e两轮原生任务44666401570、44668889392因新要求替代而取消，不算最终通过；最终验收与已上传的48以顶部记录为准。

认证源码e5a30ed3ed0ac2104cf8263001db9a40a566e967的原生任务44672100912成功。
该轮完整verify退出0（verify-continuous.log）；CSS／标签的168状态、build-labels.log、lint-labels.log通过。
已完成顶部所列最终产品源码的原生验收与原始截图核对，随后签名上传1.0.0(48)成功。

随后用户要求复用成熟Apple UI资源。已安装skills：`Q:/Codex/Live/skills/swiftui-pro`（twostraws，核对6591 stars）、`Q:/Codex/Live/skills/apple-design`（dickwu，3609 stars）。仓库AGENTS已记录优先Apple HIG、Design Resources和系统组件；按实际技术栈应用，不擅改部署目标。当前认证页仍是React DOM/WKWebView。

新增ContinuousField使用MIT figma-squircle@1.1.0绘制输入框及聚焦连续路径。Figma兼容0.6平滑度是近似，并非Apple私有路径。构建、lint、168浏览器状态和该认证源码的原生验证通过。证据：`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/App-Checks/keyboard-shortcuts`。

完整verify此前通过，575布局168个Chromium/WebKit状态通过，不能替代新增圆角后的验证。
最终圆角/标签/布局已随44703199201双设备复验通过并进入1.0.0(48)；下方47为历史回执。

网页同步受阻：Sites项目appgprj_6a5de710811c8191af8ce2681358d518可读取，创建源仓库写入凭据返回404 Sites project not found；未创建替代站点。两公开站点仍保留此前版本，本次尚未同步。此问题不阻止原生TestFlight构建。


## 登录键盘固定背景（原生验收通过，已上传 TestFlight）

认证页现在使用独立 UIKit 纹理底层，保留原始全屏构图；系统键盘只改变局部表单可用高度。
登录、注册、验证码登录、重置密码复用相同规则，当前输入框在键盘及工具栏上方，收起后
恢复布局，点击 NAVA 标题可收起键盘。原生层保留 Capacitor 的 WKWebView 根视图，图片
放在 scrollView 后面；认证页禁止外层平移，离开后恢复原有行为。未修改生产后端、密钥、
微信/QQ 申请状态或 SwiftUI 默认开关。

原生验收源码 `73e156a1e6d47e5027745220898040131457be51`，Actions `43479481774`
成功。标准 Apple Silicon macOS 26 / Xcode 26.6，iPhone 15 Pro Max 与 iPhone SE
分别完成四个认证模式的键盘展开、后续输入框滚动、收起与标题位置恢复检查，0 failures。
40 张原始 XCTest PNG：大屏1290×2796，小屏750×1334，位于
`auth-keyboard/native-verified/`；`screenshots.json` 保存设备 ID、原始附件名与时间，
`native-validation.log` 保存运行日志，`background-stability.json` 保存32组背景采样比较，
平均通道差异最大0.256/255。视觉核对未见原来的纹理上移、纯色断层或标题进入状态栏。
部分安全密码键盘内容不出现在 XCTest 截图中，遮挡判断使用实际键盘及工具栏 frame。
不能把原生模拟器截图称为用户真机实测。

浏览器两内核、7组视口、4模式的168个聚焦状态、既有认证交互、生产认证合同、lint、
构建及 portable 原生检查通过。完整 verify 遇到 QQ 占用固定5283端口，测试改为动态端口
后导航及全部剩余门禁分段通过；未结束 QQ 或削弱断言。最终发布脚本21项检查通过。

签名上传完成：Actions `43484367053`，构建 `1.0.0 (47)`，使用同一验收源码。
签名归档、IPA 导出与整个工作流均成功，北京时间2026-11-14 02:50收到 Apple 的
`UPLOAD SUCCEEDED with no errors`。回执保存在 `auth-keyboard/testflight-upload-receipt.txt`。
Apple 后续处理、测试组可安装状态及用户真机更新尚未核实，不能宣称用户手机已更新。
专项合同见 `auth-email-flow.md`。后续文档提交不改变上述产品源码与发布产物。

此前失败证据保留：`43451970298` 的截图揭示 root 重设遮挡问题，产品已在 `ff2dcc5`
修复；`43459534900` 的重复 frame 查询超时及 unsigned Keychain fixture 问题已修正；
`43468401031` 手工补签名导致模拟器启动失败，已改用 Xcode 各目标签名；
`43472355933` 首张 XCUIScreen 截图超时，最终改用 ARM runner 与限时截图预检后通过。
失败日志位于同一专项证据目录，不得将历史失败轮次计为通过。

GitHub Pages 镜像 `17b688d`、运行 `43453230499` 已成功上线网页源码 `666a8e0`。
后续修改仅涉及原生实现、测试与文档，网页构建内容未变化。Sites 同源保存版本277；
最初两次因平台服务错误失败，约3小时后重试部署 `appgdep_6af759ae838c81919b6c7a2bedf738fb`
成功，现已双站同步。两站主要 JS/CSS 与本地构建的 SHA256 相同，匿名根入口及
`?demo=1` 均显示真实登录、独立背景层存在，实际加载模块均指向 canonical Supabase。
Sites project `appgprj_6a5de710811c8191af8ce2681358d518`；saved version
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_fea786ed2b0c81919feff8b0a033b29c`；
历史失败部署 `appgdep_6af72cda57488191aa72a6f32439c9b7`（Cloudflare unknown error）和
`appgdep_6af72d18ccc08191b389f40ed82a8b14`（Failed to publish the built site）。
线上复核证据：`auth-keyboard/public-release-check.json`。
本轮证据统一在 `Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/App-Checks/auth-keyboard/`。

界面验收输出统一保存在 `Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/App-Checks/<验收项目>/`；原目录迁移已逐文件核对。论文分享文件统一放在 `Q:/NAVA-Workspace/HNE-BIO/results/HNE/`，分享压缩包为同级 `HNE.zip`。不再生成分类导航文件。

## 微信／QQ 登录申请准备（2026-11-13）

用户确认两个平台的移动应用尚未创建，采用公司／组织主体。已核对应用名称、Bundle ID、
Apple Team ID 与应用图标，整理到 `auth-email-flow.md` 的移动应用接入准备章节。
现有社交登录是外部浏览器 OAuth；微信走网站 `qrconnect`，当前 iOS 未接入微信／QQ
原生 SDK。不能将既有三个登录按钮或 Apple 登录成功解释为微信／QQ 已可用。
下一步由用户完成企业资料与移动应用创建，再确认 AppID、登录权限和 Universal Link
配置；客户端 SDK、服务端授权校验及真机回跳仍待实现和验收。本轮只更新接入文档，
未修改 App 行为、密钥或生产后端，未新增 TestFlight 构建；最近上传仍为下文 build 38。

## 初见手记点按补全与专注页布局（2026-11-13）

本次修改当前默认混合版的真实页面：`journal/onboarding.html` 欢迎信书写过程中，点正文、
标题或其他非功能区域立即显示全文和落款，仍停留当前页；语言菜单、小猫互动、开始按钮
独立处理。开始按钮本来就不要求等全文，继续保留直接进入问题的行为。低帧率下，旧的
限步长累计时间会让翻页禁用状态拖长；现在用前台实时时间推进流程，猫咪插值仍限步长，
后台重置时间基准而不快进。宿主 iframe 资源 URL 使用语义缓存键 `welcome-tap-reveal`。

专注计时采用视口/安全区内容流、对齐工具栏、任务标题、圆环、小陪伴图、大暂停按钮和
重置/休息/结束次操作。只修改真实 journal 场景，不用旧 React 预览页替代。所有时长和
操作仍来自 FocusTimer；计时刷新不再重复替换暂停按钮 SVG，修复 WebKit 点击目标不稳定。
截图明确为 Chromium/WebKit 渲染应用代码：430×932 @3 输出1290×2796，与用户此前真机图
等比例；没有 Mac/Xcode 或真机截图证据，不能称作原生截图，也不能据此宣称 TestFlight 更新。

验证：`npm run verify` 已执行，初次在桌面同文档导航的 networkidle 等待超时；改为等待
实际页面控件后48状态通过，继续执行剩余门禁。还发现既有饮食中文 prompt 丢失短菜名
限制，已恢复与英文及既有测试一致的名称约束，4项复测通过；未部署 Edge Function。
其余门禁分段执行通过，包括当前交互、原生 portable/结构合同和两组小猫动画检查。
专注 Chromium/WebKit 各9组合通过，欢迎页两内核共12组合通过；最终 build、lint、生产
认证合同通过，SMTP 未检查。证据在 `App-Checks/focus-layout` 与 `App-Checks/welcome-reveal`。
桌面 navigation 测试只改就绪等待条件，页面断言未削弱。

发布源提交 `85904de04ce6a5f74cf0ee720c46151a09158076` 已推送。Sites 保存版本276，部署
`appgdep_6af6b942ffa48191b940319e4a12076f` 成功；GitHub Pages 镜像提交
`78864c3215976826d5b42c65bc2fb0a55f93f632`，Actions `43385120418` 成功。
双站匿名入口及 `?demo=1` 均显示真实登录，加载包中的 Supabase 项目标识正确；欢迎页及
专注相关6个发布文件与本地构建一致（统一换行，仅排除 Cloudflare 注入的验证脚本）。
线上证据：`App-Checks/welcome-reveal/public-release-check.json`。
镜像285个文件复制后逐个核对 SHA256；自动审批以 `blocked by policy` 拒绝包含删除的
旧产物清理命令，改用不删除的同步，因此旧哈希产物保留，未清理 Git 历史。
首次云端 Xcode unsigned validation `43384004147` 成功，但未签名上传。用户随后明确要求
同步 TestFlight，已补充执行 upload 工作流 `43398113138`，整体成功，构建 `1.0.0 (38)`。
签名归档和 IPA 导出通过；北京时间 2026-11-13 17:10 收到 Apple 的
`UPLOAD SUCCEEDED with no errors` 回执。上传源码 `b845bee01b3fbc28d047044474f979565b387015`
与双站产品提交仅相差发布记录文档，功能一致。回执保存在
`App-Checks/welcome-reveal/testflight-upload-receipt.txt`。浏览器工具因无法可靠识别当前
网址而停止页面操作，因此 Apple 处理完成及测试组可安装状态尚未核实；不能声称用户
手机已更新。本段为发布回执，不改变双站构建对应的源提交。

## SwiftUI 原生重写（2026-11-07，当前最高优先级）

用户已明确不再以“尽快维持混合版测试”为优先目标，改为按现有 NAVA 业务、真机问题截图
和新的高品质健康应用参考，逐页重建 SwiftUI 原生前端。当前不是完成状态，也不是把 React/
CSS 自动转换成 Swift；现有 Capacitor 版本继续作为功能合同和迁移期间的可回退实现。

已新增 `apps/ios/App/App/NativeUI`：原生设计令牌、TabView/NavigationStack、隔离的标签页返回栈、
登录与欢迎骨架、今日六模块、固定六模块换位、记录入口、AI 空态、回顾空态、个人中心入口，
以及饮食扫描相机/阶段动画/生成式盘装图接口/核对表。`NavaBridgeViewController` 仅在
`NavaNativeUIEnabled`、启动参数或进程变量显式启用时展示原生层；Info.plist 默认 `false`，
因此当前不完整骨架不会误进正式 TestFlight。原生图像资产复用既有 NAVA 背景、小猫和登录
纹理，未改变角色外形。

餐食扫描不把示例动画当识别，也不再采用前景分割或把原照片抠到盘子上的路线。相机使用
AVFoundation 拍摄原始证据图；`diet-extract` 先理解规范菜名、可见食材、外观和装盘特征，
低置信度时必须让用户确认或修改。之后 `food-visualize` 才调用 NAVA 专用生成模型，把同一道
菜重制为俯拍、干净白瓷盘、透明背景的 1024×1024 PNG。原图始终是识别与营养估算证据，
生成图只承担统一展示，不能反向成为营养依据。

生成素材采用两级硬门槛：服务端视觉复核比较原图与重制图的菜品身份、可见食材召回、意外
食材、伪影、白盘构图、文字水印、手和餐具；最多两次生成，失败素材立即从私有
`diet-renders/<user-id>/...` 删除。iOS 下载后再独立核验 PNG 尺寸、真实 alpha、透明像素比例
和主体安全边界，只有两级都通过才展示。新增的 `NavaSupabaseDietRecognizer` 和
`NavaSupabaseDishVisualizer` 已实现私有路径、用户 JWT 调用、错误清理与严格结果解码。
默认生成端已经切换为国内链路：首次使用北京区 `wan2.7-image`（0.20 元/张），候选失败后才
使用 `wan2.7-image-pro`（0.50 元/张）；语义复核使用 `qwen3-vl-plus`。万相输出 PNG 但不承诺
真实透明通道或严格像素，因此生成后的标准盘装图还必须经过显式配置的国内抠图/规格化适配器，
再进入 1024×1024/alpha 硬门槛。源照片不做抠图。默认链路只读取 `DASHSCOPE_API_KEY_NAVA`、
`NAVA_DASHSCOPE_WORKSPACE_ID` 和 `NAVA_FOOD_*` 专用配置，不使用国外生图模型，也不回退到通用
或其他项目密钥。

当前仍未把 Web 会话迁为原生 session provider，也未部署/实测新增 Edge Function，更未接通
最终饮食记录写入；默认服务会明确报“尚未接入”，核对页保存按钮禁用，不能宣称真实端到端
完成。`npm run ios:swiftui:verify` 检查 Xcode source membership、默认特性开关、独立导航栈、
生成阶段、两级质量门槛、私有 JWT 链路、密钥隔离、私有素材生命周期和 iOS 16.4 禁用项，报告输出到
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/App-Checks/swiftui-native-rewrite/`。

D01 饮食首页现已按 390×844 母版单独收敛：旧的九个 `RoundedRectangle`/随意椭圆定位已
替换为九段径向 Bézier 包块、可复算角度/中心/旋转和自定义 `Layout`；基准数据为 6 段
NAVA 蓝与 3 段浅灰。页面删除 Goal、目标千卡和百分比，重建 140 pt 餐食行的左图/中信息/
右千卡/右下编辑层级，并以可用高度和 Dynamic Type 决定固定一屏或单一纵向滚动。日期使用
设备当前日期；只有显式 `-NavaVisualTesting` 才读取固定日期和有数据/空数据/失败测试状态。
完整像素坐标、弧段参数和滚动阈值写入 `PHASE2_VISUAL_BASELINE.md` §4.2.1。

新增独立 `AppUITests` target 和
`.github/workflows/ios-diet-dashboard-visual.yml`。工作流在 macOS 15 选择 Xcode 26，覆盖 SE、
标准屏、15 Pro、16 Pro 与 Pro Max 的代表性中文/英文、默认/辅助功能大字、有数据/空数据/
失败组合；XCUITest 直接进入 D01，附加 full-screen screenshot 和关键 frame JSON。已批准
baseline 存在时输出 actual/diff/overlay/metrics；缺失时只上传 candidate 并故意失败，不能把
首轮 actual 自动批准。Windows 已通过 36 项原生结构检查、Xcode project parser、portable
preflight 和 21 项 iOS release tests；这些仍不是 Swift 编译或视觉通过。当前没有已批准 PNG，
因此 macOS 云端首轮 actual、人工基准批准以及后续 diff/overlay 仍待执行；在 D01 通过前不展开
D02–D09。

完整视觉、页面迁移矩阵、滚动合同和核心食物上盘工作流见
`docs/PRODUCT_REQUIREMENTS_CHECKLIST.md` 顶部；运动规则见 `docs/ios-motion-background.md`。
下一步顺序：Mac/Xcode 编译第一批骨架 → 原生 Auth/Keychain 会话 → 部署饮食识别/生成/复核
服务并用真实样本校准门槛 → 饮食保存/原图与生成素材生命周期 → 六模块真实记录 → AI/回顾/个人中心子页 → 四样本尺寸、
Dynamic Type、VoiceOver、键盘、动态岛、减少动态效果及真机逐页验收。Windows 静态检查不能
代替 Xcode 编译和 iPhone 验收。

## TestFlight 云端构建（2026-11-03，发布背景）

用户已开通 Apple Developer，Team ID `P9N6YYZ7Y9`；App Store Connect 已创建
“NAVA健康节律助手”（Apple App ID `6829876477`）。显式 Bundle ID 为
`health.nava.mobile`，Watch 为 `health.nava.mobile.watchkitapp`。发布源码已整理在
`release/testflight-cloud-20261103`，没有覆盖原有脏工作区；远端 main 的 32 个提交已合并。

GitHub Actions 的 macOS 15 / Xcode 26.3 已通过真实 Xcode Release 编译，run
`41514092275`；iPhone 与单 target Watch 均构建成功。工作流支持无签名验证和签名后
自动 archive、IPA 导出、App Store Connect API 上传。repo variables 与 `testflight`
environment 已建，依赖审计为 0 漏洞。当前仍未生成签名 archive，也未上传 TestFlight。

Apple Distribution CSR 已生成在
`Q:\NAVA-Workspace\NAVA-App\Build\AppleSigning\NAVA_Apple_Distribution.certSigningRequest`，
匹配私钥只在同目录本地保存。下一步由账户持有人上传 CSR、下载 Apple Distribution
证书，创建 iPhone/Watch 两份 App Store provisioning profile 与 App Store Connect API
Key，然后配置七项 GitHub environment secrets。完整名称和操作见
`docs/APPLE_HEALTH_WATCH_DELIVERY.md` §0A。不要把证书密码、私钥、P12、profile 或 `.p8`
写入仓库、任务消息或截图。

## 记录与回顾小猫动作优化（2026-10-30，当前任务）

沿用现有 Canvas/WebGL CatActor，不换素材、不改变身体或头部的原始缩放。新增
`companion-motion.js`，用保留速度的临界阻尼状态混合连接待机、倾听、思考和说话；
待机尾尖摆动更可见，倾听轻抬头，思考轻侧头，说话保留原 W 形嘴并间歇抬爪。
手臂始终使用同一肩部锚点，修复抬爪前后两次绘制的问题；原图逐字节比对未变。
进入倾听/思考或取消时清除旧对白动作，首次引导说话不能覆盖正在进行的倾听。
减少动态效果下画面静止；保留隐藏页面和弹窗暂停、CPU 绘制回退。

`journal:motion:test` 和 `journal:motion:visual` 已加入完整门禁第 36 项。专项覆盖
320、360、375、390、430 宽度、两页七状态、快速切换、静态降动效与 CPU 回退。
证据保存在 `Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/App-Checks/journal-companion-motion/`。
用户要求只保留动画，已将单独导出的“小猫动作预览.html”和旧“播放动画.html”
移入回收站，并移除清空后的 NAVA-Cat-Motion-Preview 目录。APP 动画代码、素材和验证记录保留。
NAVA-Cat-Animations 导出目录仅保留 GIF；这些 GIF 是旧版本，未随本次代码自动更新。
最终验证：两引擎各 70 个动画状态通过，实际 tick 快速连续切换、降动效、CPU 回退通过；
375 个单元测试通过，四尺寸中英文首次引导通过，完整 `npm run verify` 和
`auth:verify:production` 通过（后者未检查自定义 SMTP）。native 构建、cap copy ios、
portable/release/preview-exclusion 检查通过；六个动画入口/脚本文件的源码与 iOS 资源
SHA-256 一致。尚未发布网站或 TestFlight；真机帧率、原生语音和系统降动效仍待 iPhone 验收。

## 上传前继续深入检查（2026-10-30，当前状态优先）

**用户中途要求暂停审查，先提取记录/回顾顶部小猫 GIF。** 当前不得将审查称为最终完成。
用户已选择首版最低 iOS 16.4，Xcode 四项 deployment target、Podfile 和发布反例检查
已同步。新增原生分享、TAR 长路径及加密首次并发保存修复之后，完整门禁、单元全集与
native 构建/copy 已在上方小猫任务的最终回归中通过，日志在 journal-companion-motion 目录。
保留旧失败背景供追溯：前次 full-verify-final.log 通过，但后次
full-verify-complete.log 在本地动态导入 App.tsx 失败，独立 media-recheck.log 已通过。
未把这次局部重试当作完整门禁通过。加密并发问题已保留失败复现，并在两引擎修复复验；
文字放大含单列键盘排序的 WebKit 24 状态通过。恢复审查时先检查工作区状态和这些日志。

用户要求继续逐项检查，不能以几分钟局部测试宣称整个 APP 无问题。此次遍历 Git 管理和
未忽略的新文件，保存逐文件 SHA-256 清单，并扩大 Swift、strings、storyboard、隐私清单、
Xcode、Python、shell 文本检查。此清单是自动结构检查，不等于逐行人工审查或真机验收。
证据：`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/workspace-runs/full-file-audit/`；专项和完整门禁日志位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/App-Checks/mobile-layout/`。

已经修复并增加相应检查：

- 睡眠缓存不可读且清理也抛错时不再导致页面崩溃；路由拒绝运行时非法 tab/module/view。
- 账号导出按稳定列分页读取并核对 exact count，服务器分页上限不再静默截断；导出前
  补同步运动会话。共享分页逻辑覆盖前端和 Edge Function；旧后端响应没有分页标记时
  使用当前用户的 RLS 查询回退。Edge Function 只改本地，未部署；真实账号导出待验收。
- 饮食照片的 UUID 路径会超过 100 字节，旧 TAR 打包因此失败；现在使用标准 ustar
  prefix/name 字段，验证完整路径、内容、校验和，并用 Python 标准 tarfile 真实读回。
- iOS 导出/报告分享使用 Capacitor 7 官方 Filesystem + Share，通过系统面板保存文件；
  写入 app cache，分享完成、取消或失败后清理。取消不报成功；增加 FileTimestamp/C617.1
  声明、Pod 引用、生成插件注册检查。原生编译与“存储到文件”仍需 Mac/iPhone。
- 面部加密草稿统一缺失 MIME 的加密/解密参数，IndexedDB 等事务提交后才报告成功；
  Chromium/WebKit 实测账号隔离、事务中止、恢复与清理。
- 首页 200% 合成文字放大时改为单列滚动卡片，避免数值裁切；编辑方向键同步单列顺序。
  两语言、三宽度、四入口、两引擎检查；这不是 iOS Dynamic Type 实测。
- Watch 心情选择采用可滚动自适应网格；发送中禁用重复点击，区分排队、iPhone 收到及
  失败，不把桥接确认写成“云端保存成功”。Watch SwiftUI 仍待 Xcode/真机验证。

旧素材阻塞已查清：174 个既有删除中，143 个 reference 文件同样在 origin/main 退休，
31 个媒体文件在当前交接历史中记载已替换。`tools/retired-assets.json` 逐项记录路径、
原 HEAD blob 和理由；扫描仅允许精确匹配且无运行时残留引用的退休项，未知删除仍失败。
没有恢复过时素材、删除新文件或把所有缺失一概忽略；反例测试覆盖这三种失败。

完整 `npm run verify` 已突破旧素材阻塞并通过，新增文件退休/导出/路由失败路径及当前
交互检查已接入门禁。`interaction:test` 使用当前登录、笔记本引导、导航、弹层、草稿与
文字放大入口；历史 monolithic 脚本仍保留，但其旧 React 记录编辑器选择器不再适用于
现有 Journal，不应将旧脚本的失败当成当前入口通过，也不应宣称旧脚本全部通过。
最终逐项结果以 mobile-layout 下 latest/final 日志及报告为准。

没有 push、发布网站、部署后端或上传 TestFlight。主工作区仍有此前多项未提交变更且
落后 origin/main 32 提交，发布前需保留并审看整合，形成干净已推送源码。Mac 编译签名、
真实登录/OTP、健康/Watch/推送、原生分享、大数据导出和真机键盘/字体仍是发布验收项。

## 页面跳转与弹层继续排查（2026-10-30）

已将 AI 历史弹层补齐 Escape 关闭、Tab 首尾循环和关闭后焦点恢复；删除历史会话须先确认，
取消不发删除请求。日报链接在 shell 路由入口验证日期，格式错误或不存在的日期回到日历。
新增 `navigation:visual` 覆盖四尺寸/双语的五主入口、连续前进后退、刷新恢复、重复点击
不增加历史、提醒设置返回、直接进入子页返回与无效链接恢复。对应浏览器报告位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/App-Checks/mobile-layout/navigation-{chromium,webkit}/report.json`。
两引擎分别通过 168 项导航检查及 70 个弹层状态；历史弹层专项新增焦点、Escape、取消删除断言。
57 个导航/启动/媒体/提醒/隐私/iOS 单元
测试通过；最新原生网页构建、资源复制及 portable 检查通过。原生真机与完整发布门禁
的既有未完成项仍有效，不把这些局部测试称为整个 APP 无问题。

## 成熟规范与辅助技能（2026-10-30）

已按用户要求安装并使用 Vercel 官方万星仓库的 `web-design-guidelines`、
`react-best-practices`。固定版本、源码核对范围与官方依据见 `ios-motion-background.md`
开头；AGENTS 已明确“四尺寸只是回归样本”和 React/Capacitor/SwiftUI 的边界。
补齐 AI 历史关闭/返回按钮的 44 逻辑像素触控尺寸及列表滚动隔离。
当前仍沿用 React + Capacitor 与独立 Supabase 后端，没有改架构或上线后端。
保留此前完整发布门禁与原生真机验收的未完成项，技能安装不构成这些门禁通过。

## 自适应布局检查与修复（2026-10-30，本地待整合）

用户要求电脑端多尺寸检查，并明确先调研苹果机型适配。当前适配合同、修改与验收入口
见 `ios-motion-background.md` 开头“自适应布局与电脑端验收”。四尺寸是测试样本，
实际实现采用 CSS 逻辑尺寸、可用空间、安全区和内容流，不按机型逐个写坐标。

- 修复键盘可见高度、注册字段/协议重叠、小屏待办导航遮挡，收起键盘恢复原布局。
- 修复商城/积分卡/提醒/个人中心末项滚动预留；待办日期弹窗改为 phone-frame portal。
- 修复 WebKit 菜单按下时因空 relatedTarget 提前关闭，以及完成动画图片尚未解码就显示。
- 新增路由/键盘/末项检查、1,134 组合宽高扫描、当前实际入口的中英文弹窗测试；
  证据根目录 `Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/App-Checks/mobile-layout`。现有专项报告继续原目录。
- 保留工作区之前的 iOS 准备、衣橱与素材删除等修改。完整 verify 仍在 repository:scan
  因既有 tracked 素材缺失失败；没有打包这些未知更改整体提交，也没有发布或上传。
  电脑测试不能代替 iPhone 系统键盘、Dynamic Type、旧系统 WebKit 与原生功能验收。

## TestFlight 工程准备（2026-10-30，未上传）

用户要求检查并补齐 iOS 发布准备，随后确认尚无 Mac/开发者账户，先完成代码和交接。
当前操作和阻塞项集中在 `docs/APPLE_HEALTH_WATCH_DELIVERY.md` §0，不把历史网页发布当作
原生编译或苹果审核证据。本轮未 push、未发布网站、未修改后端/生产账户。

- iPhone/Watch 各自隐私清单已加入 Resources；补共享 Scheme/workspace；Release 独立
  production APNs entitlement、arm64 设备能力；语音权限如实说明 Apple 可能联网处理。
- `apps/web-mobile/.env.native` 和构建入口锁定生产认证/canonical Supabase，环境变量不能打开原生 demo。
  新增只同步 iOS 命令、结构化 PBX/plist/实际复制资源/归档检查、10 项发布反例测试。
- Mac 脚本要求 Xcode/iOS/watchOS SDK 26+；默认无签名编译，归档要求干净源码、真实
  Team/Bundle ID、版本与新构建号，两端一致；可导出 IPA，但不会自动上传或签协议。
- 原生网页构建、lint、两套 iOS 检查、发布与原生相关专项测试、公开认证边界、npm audit
  （0漏洞）通过。267 个复制资源逐字节一致、27个JS/CSS无桌面模拟层。Mac分支未执行。
- 完整 verify 在 repository:scan 被本轮前已有 tracked 素材删除阻止，保留未动；
  日志 `artifacts/test-runs/ios-release/full-verify.log`。主检出开始时落后 origin/main 32
  提交且有大量既有修改，未 reset/pull/整体提交。发布前须审看整合并重跑完整门禁。
- 待外部完成：开发者组织与身份、Mac编译签名、iPhone/Watch验收、生产APNs后端配置、
  真实隐私/支持联系人、第三方AI告知与同意审定、商店隐私/加密问卷、测试账户与邀请。
  **当前没有 .xcarchive/IPA 或 TestFlight 安装结果，不能称“已经可以直接上传”。**

## 工作区迁移到 Z 盘（2026-10-26）

- NAVA APP 的唯一可编辑源仓库已迁移到 `Q:/NAVA-Workspace/NAVA-App/nava-app`；GitHub Pages 镜像、
  `Build/Assets`、`Build/Reference`、`Build/Release-Staging`、`Build/Sites`、`Build/TestRuns`，
  以及 NAVA 专用 3D/发布工具和缓存同步迁移到 `Q:/NAVA-Workspace/NAVA-App`。
- 迁移前清单为 176,904 个文件、49,385,160,946 bytes。各目标目录按文件数与总字节核对；
  TripoSR 缓存中唯一的零字节符号链接因 Z 盘权限无法原样建立，已在目标位置物化为其
  454-byte `config.json` 内容，功能语义保持一致。
- 主仓库、预览仓库和三个发布工作树均可读取 Git 状态；两个位于 `Q:/Codex/Live/worktrees`
  的外部工作树已修复 `.git` 指针，并保留原有未提交修改。
- 所有 `rhythm-dnb*` 仓库、DNB 数据集、DNB 构建、DNB 缓存和 DNB 实验工作树继续留在
  `Q:/NAVA-Workspace`，本次没有移动或改写其内容。


## 衣橱 v5 当前状态（2026-10-24，双站 v268 已发布）

- 已纠正 v267 把 GLB 正面截图误称为二维素材的问题。衣橱 2D 模式现在直接读取最终 18 组四视图
  归档中的 18 张批准正面图：无配饰 1 张、单配饰 17 张。铃铛项圈恢复原图中贴着颈部、被颈毛
  遮住的下弯弧线，不再显示 3D 模型产生的胸前粗直带。
- `tools/prepare-wardrobe-2d.py` 只用分割模型生成 alpha；输出 RGB 逐像素复制原始正面图，
  不重绘小猫、配饰、打光或纹理。18 张输出逐一核对为 1254×1254 RGBA、角落透明、主体中心不透明，
  且与对应源图的 RGB 最大差值为 0。蜂蜜围脖因亮橙配饰干扰紧凑分割模型，使用同像素对齐的无配饰
  小猫 alpha 与其专用配饰 alpha 取并集，避免误删白色身体与尾巴。
- 2D 模式不再调用 `captureFrontFrames()` 或 `canvas.toDataURL()`，WebGL 渲染器也不再保留
  `preserveDrawingBuffer`。点击二维静态图不会伪造来自 3D 的挥爪帧；三维模式继续保留转身与三段
  局部动作。
- 视觉核查证据位于 `Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/wardrobe-v5-2d/`；应用内 390×844 的
  无配饰与铃铛项圈二维截图由 `wardrobe:layout:visual` 生成。`npm run verify`、
  `npm run auth:verify:production` 与 15 个衣橱布局场景全部通过。
- 功能源码 `70c973de3fdc6fcbf6b6b81023a5917990ec6907` 已推送并从干净发布工作树构建；
  ChatGPT Sites v268 为
  `appgprj_6a5de710811c8191af8ce2681358d518~appgver_df3e3da2b85c81919cce7fe918ffcf79`，
  deployment `appgdep_6adc9173f8d881919eb1b0b538ca85a9` succeeded。GitHub Pages 镜像提交
  `6b7a3ffa0e000dc62818352e02aabe230f9ded5f`，workflow `40088794832` success；
  `source.json` 指向同一功能源码和 v268。
- 发布后两个公开入口均停留在真实登录页，Supabase 项目仍为 `wxteapvwagvhhtrjrbim`，未启用
  demo 绕过。线上铃铛项圈二维 PNG 在两站均为 1,451,489 bytes，SHA-256 均为
  `0eb706f294d271e1421e87f6b1d58c7fb9379938aee028c19366a8516c0cf9f4`，与本地产物一致。
  没有数据库迁移、Edge Function 部署、生产数据写入、密钥或访问策略变化。

## 衣橱 v4 当前状态（2026-10-24，双站 v267 已发布）

- 登录成功后不再经过只显示浅色背景的重复 authenticated readiness gate；已有会话直接进入
  `AuthenticatedApp`，恢复与分包加载期间显示明确的 NAVA 加载界面。新用户仍在应用内部完成引导。
- 衣橱左上角的“正在试穿 / 未拥有”文字胶囊已替换为单一 3D/2D 图标开关。2D 正面图从当前
  GLB、当前皮肤和正面相机直接抓取透明 PNG 帧，因此静止帧与所选 3D 小猫完全同源；点按小猫播放
  同一模型的挥爪帧序列，首尾恢复静止帧。切回 3D 后保留原转身与三段局部动作。
- 珍珠领结 v5 将颈带从肩部水平线降到颈胸交界，形成前低后高的包覆曲线；背面只出现细带，
  蝴蝶结保持前胸中央。已检查静态多角度、20 张绑定变形视图和真实浏览器正面/侧面/动作画面；
  canonical 小猫未覆盖区域几何差异为 0。
- 本地专项验证通过：`npm run wardrobe:test` 15/15、`apps/web-mobile/tests/auth-bootstrap.test.ts` 1/1、
  18 个运行模型加载/动作复位、透明 2D 帧 alpha 检查、390×844 手机与 1440×900 桌面布局。
  证据位于 `Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/wardrobe-v3/pearl-bow-v5`、
  `wardrobe-v3/runtime/renderer`、`wardrobe-v4-ui` 与 `wardrobe-v4-ui-alpha`。
- 发布门禁发现 `nodemailer 10.0.16` 的新中等级地址解析公告，已在同一主版本内升级到
  `10.2.1`；未改变邮件业务合同，`npm audit` 恢复为 0 漏洞。
- 功能源码 `b789f85967e58fd0ae3191cefc6ae327259feffa` 已推送并从干净发布工作树构建；
  ChatGPT Sites v267 为
  `appgprj_6a5de710811c8191af8ce2681358d518~appgver_73a75bba8fdc81919444bc4fb9d37c26`，
  deployment `appgdep_6adc6db55ef48191a7987b77d2f36bd8` succeeded。GitHub Pages 镜像提交
  `f22925306767be0878467f0f209031946c604a95`，workflow `40078682350` success；
  `source.json` 指向同一功能源码和 v267。
- 发布后两站真实入口与 `?demo=1` 都保持在登录页，旧空白 gate 不存在；入口 JS、APP chunk、
  衣橱 chunk、WebGL 场景 chunk和珍珠领结 GLB 共 5 项逐字节 SHA-256 与同一本地产物一致。
  没有数据库迁移、Edge Function 部署、生产数据写入、密钥或访问策略变化。

## 衣橱 v3 当前状态（2026-10-24，双站 v266 已发布）

基础 v9 与 17 个单饰品完整猫体已在 Blender 完成统一制作、关节绑定并接入本地 APP。
猫体仍共用 `base-cat-v9-shadowless/nava-cat-base-v9-shadowless.glb`（SHA-256
`504086dddef9e97eebcdd296a3c9724e9e86f5cfa40752cbc5e90b8a8cdb2797`）。
原毛发/脸/尾巴保留；只允许压缩各件明确覆盖的耳朵/颈毛区域，保留证据见逐项 manifest。
原猫脸部近看仍有少量贴图杂点、背部较平滑，不能声称图片逐像素三维复现。

- 造型：披肩 cloth09 使用连续领口、收肩裁片、35 帧布料松弛、软褶和下缘缝线；
  动作时开口布料随前腿变形，修复前伸穿插。背包 v3 改为绕肩与前腿的带子，取消旧腰圈；
  云蓝围巾 v4/极光围巾 v1 有宽度、厚度、结和下垂尾端。贝雷帽、水手帽、夜航帽将耳朵收在帽内。
- 17 件均做实际 GLB 全周/高低视角检查：贝雷帽 137 帧，其余各 41 视角。
  18 个模型各 20 张 Blender 变形视图和各 5 张实际浏览器截图已逐板查看。
  这是内部检查，不等于用户已经批准所有最终造型。用户只明确认可此前背包设计图。
- 三段局部动作：挥爪 3.2 秒、滚入/拨弄/推出毛线球 5 秒、坐姿伸前爪 3.5 秒；
  Root/Body 不动，肩/前腿/腕爪与头部协同。没有制作站立或行走，不能描述为起身动作。
- 新 `wardrobeScene.ts` 为基础/单饰品共用同一尺寸、中心、骨架播放路径；支持换皮肤、
  手动转身、动作中换款和精确复位。待新模型完成才切换，最多保留 4 个解析/GPU 模型，
  两条并发预取当前页模型，去重下载和解析请求；失败保留旧款并提示。
- `pack_wardrobe_runtime.mjs` 使用 Meshopt 几何/动作压缩；18 个 GLB 合计约 21.1 MB，
  单件约 0.8–1.6 MB，共用约 0.98 MB 的原始 4K 小猫 JPEG（直接复用、不二次压缩）；配饰运行贴图 1K/质量94，
  2K 制作资产与自包含 GLB 保留于 Build。Blender 帧1动画时间在打包时归零。
  发光烘焙材质的 emissiveMap 正确转为运行时无投影颜色，防止配饰变黑。
- 本地通过：`npm run wardrobe:test` 15/15，18 模型骨骼/权重/动作首尾解码验证，
  浏览器 18×3 动作精确复位，4 手机尺寸 UI 动作、动作中换款/转身、减少动态效果，
  9 个移动端/安全区/降级布局场景，build、lint、production auth contract。
  延迟下载保留原帧、预取与选择请求去重、连续选择防回切、失败保留当前模型均通过。完整发布门禁已通过，见下方双站发布结果。
- 证据：`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/wardrobe-v3/runtime/`；
  制作清单 `tools/mascot-models/wardrobe-production.json`，可编辑资产在
  `Build/Assets/Mascot/wardrobe-v3` 和 `beret-fitted-v2`。无新 Meshy 消耗，无密钥读取。
- 初始工作区 main 落后 origin/main 6 提交且有既存删除；未 reset/clean/覆盖它们。
  主工作区完整 verify 曾在 repository scan 被既存未提交删除阻止；已在同一源提交的
  干净发布目录完整重跑通过。原有 Vite 高危公告导致 audit 门禁失败，已只更新 Vite 兼容版本（8.3.5），
  npm audit 为0漏洞。干净构建目录完整验证及双站发布均已完成。

### 双站发布结果（2026-10-24）

- 已发布 Sites **v266** 和 GitHub Pages，运行源码同为
  `a11078987438f92bf39c6736df889b4401a07bc4`；Pages 镜像提交
  `3545be81a3e23e3d0e6c0bd9c5f873f7cfea13e7`。
- Sites version ID：`appgprj_6a5de710811c8191af8ce2681358d518~appgver_21ec214650b08191a5823eb807ce9093`；
  deployment `appgdep_6adbc16a2c348191a084a9f8dc0934a2` 返回 succeeded。
- 干净源提交构建通过完整 `npm run verify`、`npm run auth:verify:production`；
  独立衣橱测试 15/15，最终浏览器 18×3 动作复位和加载边界通过。
  `runtime/public/report.json` 记录两站各 22 个相关运行文件 SHA-256 一致（18 GLB、共用纹理、相关入口/运行模块），
  两站真实登录页可达且 `?demo=1` 无法绕过登录；canonical Supabase 项目不变。
  本轮没有使用真实账号完成一次新登录或写入生产数据。
- 最终 GLB 合计 **21,033,768 字节**；共用 JPEG **979,073 字节**，与 v9 原始贴图字节完全一致，
  SHA-256 `929f35e7652230270d75d75b44f7e7d2e493976fb982926cd7dffb35eddc3046`。
  修正过扩展名与内容不符的打包错误；原图没有二次有损压缩。配饰纹理实际为 1K WebP。
- 发布源由 canonical 主工作区的本轮文件与 origin/main 合并为干净构建提交；
  主工作区既存删除、Meshy 脚本修改和旧 HEAD 均保留，未 reset/clean。
  生成构建目录为 `Q:/NAVA-Workspace/NAVA-App/Build/Release-Staging/wardrobe-v3`，仅用于构建和验证，不能作为新的编辑源。
  完整 verify 自动更新的 Deno lock 已保存差异证据并恢复到已提交输入，未部署后端变化。
  Pages 使用增量复制，保留旧的带哈希资源；新入口只引用本轮构建。
- 新造型是内部验收后交用户检查的版本；不把用户认可背包设计图写成用户认可所有最终模型。
  本阶段完成基础＋单饰品模型和三种坐姿局部动作，未启用多饰品组合、站立或行走。

以下为历史记录，不要用旧动画/部署结果替代本轮证据。

## 历史补充： 仓库过时文件与可重建产物的可恢复隔离（未删除、未发布）

按用户要求对仓库逐项做只读引用核对后，将确认可删除的内容移动到
`Q:/NAVA-Workspace/NAVA-App/Build/Cleanup-Staging/nava-app-cleanup-2026-10-17/`；没有直接删除任何文件。
隔离区保留原仓库相对路径并分三类：

- `tracked-obsolete/`：31个已被当前WebP/动画/纹理/图标替代且正式代码零引用的旧媒体，
  共33,124,927字节。包括完成页9张未使用PNG原图、旧小猫sprite/PNG、4张旧认证纹理、
  Option Two原始切图/旧home图标，以及被`printer-cat-press-sprite.png`替代的打印小猫sprite。
- `regenerable/`：13,272个可重建文件，共612,942,849字节；包括`node_modules`、`dist`、
  Capacitor复制到Android/iOS的Web产物、原生插件生成目录、Supabase CLI临时状态、TypeScript
  build info和由TS配置生成的JS/d.ts。
- `historical-evidence/`：原`artifacts/`的4,602个本地截图/测试文件，共2,700,383,611字节。
  删除此组不会改变APP运行，但会失去这些本地历史验收截图；当前正式交接和Git历史仍在。

隔离合计17,905个文件、3,346,451,387字节。移动前后逐组核对文件数与总字节完全一致。
活动中的未跟踪目录`apps/web-mobile/src/assets/mascot/reference/meshy-worn-catalog-v2`（本轮最终复核为72个文件、
115,138,912字节）、
17个当前穿戴GLB、模型生成母版、设计参考、迁移、兼容逻辑和仍被测试引用的v260组合资产均未移动。

在隔离旧媒体后，`npm run build`通过；`completion-scenes`、`mascot-webp`、
`reward-shop-contract`共17项专项测试全部通过。随后才隔离`dist`与`node_modules`；若要继续本地开发，
先从隔离区恢复`node_modules`，或执行`npm ci`重新安装。此次是仓库整理，不改变运行行为，未发布双站。


当前新增：18组最终小猫四视图统一归档与旧稿清理见§178；雾紫贝雷帽双眼修正、基础猫尺寸和模型无空白快切见§177；重新校正四视图后生成的17套v2完整佩戴模型见§176；原v261模型记录见§175，v260提取/组合资产仍保持撤回，见§174。

更新时间：**2026-10-17**（最终72张四视图归档见§178；衣橱纹理、尺寸与快切修复见§177；v2完整佩戴模型审看见§176；原v261审看模式见§175；v260撤回见§174）

## 178. 18组四视图统一归档与旧稿清理

最终给 Meshy v2 批次使用的18组图片已统一整理到
`Q:/NAVA-Workspace/NAVA-App/Build/Reference/小猫多视角图_18组_72张/`。目录为单层结构，文件名采用
“两位序号_中文名称_方向.png”；无配饰1组和单配饰17组均包含正面、背面、左侧、右侧，合计
72张、115,138,912字节。72张图片逐一与`meshy-worn-catalog-v2/api/*/journal.json`保存的实际
API输入SHA-256核对一致，不混入3D渲染截图、联系表、设计板或失败修补图。

旧`accessory-worn-multiview-v1`、`meshy-accessory-pilot-v1`、`meshy-worn-catalog-v1`、
`meshy-worn-pilot-v1/v2`以及两张已被最终批次替代的贝雷帽概念图已从源码参考区移除；本机主检出与
当前发布工作树合计清理314张重复/旧图、358个文件、504,526,264字节。角色基础多视角母版和两张
动作关键帧不属于本批配饰制图，继续保留。整理清单与删除回执位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/cat-multiview-image-cleanup/`。本轮不改APP运行资产、交互、后端或公开部署。

## 177. 贝雷帽脸部纹理、基础猫尺寸与模型快切修复

用户在公开衣橱指出雾紫贝雷帽模型脸上出现第三条眼睛状白弧，同时无配饰骨骼猫明显小于完整佩戴
模型，逐件切换还会先隐藏当前小猫并显示“小猫准备中”。最终修复没有继续覆盖原三眼贴图，而是将
同批次干净双眼基础猫主体与原紫色贝雷帽表面重新组合：鼻子两侧只保留两条对称闭眼弧，最左侧多余
眼睛随原错误主体一并移除，脸部没有局部补丁色块。fresh-import技术检查及正/背/左/右/透视/顶部
六视图保存在`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/wardrobe-full-worn-v264/repair-v3/final/`。

基础骨骼猫、其动作道具和本地配饰现在放入同一个1.24倍显示组，完整佩戴模型的既有尺度不变；
390×844实机像素检查中两种状态的可见主体高度均为222像素。完整模型切换改为后台加载完成后再
原子替换，加载期间保留上一只可交互小猫，不再隐藏画布或显示等待文案；进入衣橱100毫秒后三路低
优先级预取17个GLB到浏览器HTTP缓存，解析与GPU上传仍仅发生在被选中的模型，解析缓存仍限制
为最近3件。当前本地预热后切到贝雷帽实测95毫秒，该数值只代表本机门禁，不作为公网延迟承诺。

专项门禁已通过：`wardrobe:fast-switch:visual`验证加载期间帧不变、无等待提示、基础猫/佩戴猫高度
一致；17件×四方向、360°闭环和点击动作端点全部通过；四个目标手机尺寸及安全区15/15通过；
四尺寸×四动作、准确回静止和减少动态模式通过。旧动作门禁中的“两件饰品同时存在”断言同步改为
当前完整单饰品模型合同。发布信息在双站完成后补入本节。

## 176. v2完整佩戴模型替换衣橱审看资产（双站已发布 v263；保留已知生成伪影）

用户要求先把重新生成的模型放进衣橱逐件查看。本轮将
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/meshy-worn-catalog-v2/api/<slug>/assets/model.glb`
中的17个“完整小猫＋单件配饰”模型替换到`apps/web-mobile/src/assets/mascot/models/worn`；没有从模型提取配饰，
没有重新定位饰品，也没有启用多饰品组合。选择逻辑继续保持全局单件：点击新饰品会替换上一完整模型。

运行资产统一减到约60,000三角面并使用1536 JPEG贴图，17件合计36,763,028字节；完整模型只做
统一运行时居中与缩放，猫和饰品的相对关系保持不变。`build_full_worn_catalog.ps1`同时修复Blender
5.2把成功进程的Python弃用警告写入stderr而被PowerShell误判失败的问题；任务名白名单增加`base`，
支持无配饰模型的API回执恢复与验证，但无配饰v2模型本轮没有替换APP原骨骼猫。

已知视觉缺陷必须保留在验收结论中：雾紫贝雷帽输入图只有两条闭眼弧线，但Meshy输出纹理把多视角
五官重复烘焙，衣橱正面可见第三条眼睛状白弧。该异常存在于GLB本身，不是衣橱叠加五官。其他任务
也会因分别重建整只猫而产生脸宽、耳形、毛面与纹理落点的轻微差异；当前发布目的为逐件审看原始API
结果，不代表这些模型已通过最终角色一致性验收。

本地真实衣橱逐项检查覆盖17件×正/右/背/左四方向、0°/360°闭环、点击动作首末端点，以及
360×740、375×812、390×844、430×932四种视口；证据位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/wardrobe-full-worn-v262/`。API原始18模型及六视图验证仍保存在
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/meshy-worn-catalog-v2/`，不进入Git。

发布门禁：`npm run verify`全33组通过，`npm run auth:verify:production`通过，干净工作树中的真实衣橱
逐项复测通过。两个公开站点由同一推送源码提交构建；ChatGPT Sites沿用既有public项目发布v263，
GitHub Pages镜像的`source.json`记录同一源码与Sites版本。此次发布是视觉审看入口，不改变Supabase、
登录策略或后端函数，也不把上述可见伪影标记为已验收。

## 175. 完整单饰品佩戴模型审看模式（双站已发布 v261）

用户暂停“从完整佩戴模型提取配饰再组合”的路线，要求先在真实APP中逐个查看全部单饰品3D模型。
本轮直接使用17个Meshy生成的**完整小猫＋单件配饰**GLB；帽子、围巾等均未从猫体分离，
没有独立缩放、重新定位或本地拼接。原始文件保留在
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/meshy-worn-catalog-v1/api/<slug>/assets/model.glb`。

网页资产位于`apps/web-mobile/src/assets/mascot/models/worn`。可复现脚本只把每个完整模型从约2,100–3,600万
字节/约36万三角面压到约194–248万字节/约6万三角面，并将不可变8K源贴图另存为1536 JPEG；
17个原文件共628,687,800字节，运行GLB共37,314,056字节。压缩不改变猫与饰品的相对变换。
`wardrobeWornModels.ts`显式映射全部17件并按点击懒加载；模型加载期间上一模型立即隐藏，完成后
只保留最近3件解析缓存，避免用户逐件审看后占满移动GPU内存。运行时只对完整模型做一次统一等比缩放和居中，继续使用无方向光、无投影的
MeshBasicMaterial。横向拖动/方向键仍连续转身；静态完整网格没有骨骼，本轮点按动作使用整个模型的
克制位移/倾斜/缩放，首末TRS完全相同，不宣称有局部肢体变形。

选择合同暂时改为全局单件：点击任一饰品会把`accessoryIds`规范化为只保留最后一个有效ID，
因此头饰、颈饰、眼镜、披风等互相替换；再次点击当前项可取消。既有数据库数组结构和兑换接口未改，
也未执行迁移、Edge部署或生产账户写入。选择皮肤时，单饰品完整模型仍显示其生成时烘焙的奶霜猫；
取消饰品后回到原骨骼猫并继续支持17套运行时皮肤。多饰品组合保持停用，待用户逐件审看后再定。

验证证据根目录为`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/wardrobe-full-worn-v261/`：真实APP逐一加载17件，
每件保存正/右/背/左四方向共68张；17/17的0°/360°画面逐像素一致，17/17点按动作结束画面
逐像素等于起点。360×740、375×812、390×844、430×932四尺寸专项通过；衣橱15个手机、
安全区、桌面壳及WebGL降级场景通过。`npm run verify`完整通过，`npm run auth:verify:production`
确认canonical Supabase项目、公共demo旁路关闭、浏览器会话仍限当前标签页、Phone OTP函数可达；
SMTP严格配置未检查。

功能源码提交为`f4f72878262612b4cd63412587eb209ec9509b9f`，已发布到ChatGPT Sites v261
（version ID `appgprj_6a5de710811c8191af8ce2681358d518~appgver_7c74597746748191bfd5ef8063d93b27`，
deployment `appgdep_6ad3084dbcb081919437b5d1be7f2c6d` succeeded）和GitHub Pages
（镜像提交`ba4caef890e5353f33bd3302eab628cb1b4475a9`，workflow `39006695326` success）。
Pages `source.json`指向同一功能源码与v261；双站发布后门禁通过58个结果、381项检查、56张截图。
两站各17个单饰品GLB共34项逐文件SHA-256均与本地发布产物一致。公开验收没有使用生产账号，
没有写入用户数据。

## 174. 全量单饰品建模、可复用组合与衣橱运行时（v260已撤回；修复中）

2026-10-17发布后，用户在真实衣橱组合中发现薄荷耳罩横向悬空、云蓝围巾呈硬带并覆盖身体，证明本段原有“人工八方向板未见明显穿模”的结论错误。原门禁只证明资源可加载、槽位逻辑、动作端点和截图稳定，没有证明饰品与猫体的视觉接触正确。ChatGPT Sites与GitHub Pages已立即回退到v259；Pages回退提交`41a8f76`且Actions成功，线上`source.json`恢复为v259/Sites version ID `appgprj_6a5de710811c8191af8ce2681358d518~appgver_b1d815c40c9c8191b8ac4e866d210400`。v260资产不得再次发布。

根因已量化：旧`fit_worn_accessory.py`用整猫外包围盒分别缩放X/Y/Z；不同生成模型的尾巴、鬃毛和体宽误差导致横向比例从约1.06到1.49，耳罩实例被拉到X=1.28而高度仅0.92。修复流程改为让“完整猫+饰品”作为一个整体做统一比例和上半身局部标记配准，随后只隐藏重复猫体；禁止非均匀缩放破坏佩戴关系。固定猫四视图也必须由同一标准母版编辑饰品，不能分别重新生成猫体；送API前叠图检查耳尖、耳根、面罩中心、颈根、前爪、体宽和尾根。围巾生成表面若隐藏猫体后出现孔洞/断片，必须拒绝，不能用连续底衬掩盖后上线。

下面记录保留v260生成和测试事实，但不再代表视觉验收通过或当前线上状态。

用户确认的长期目标已按“完整小猫佩戴单件饰品”执行。17件饰品各自完成一张大多视角设计板、
正/左/背/右四张独立输入图，共85张核心参考，均位于
`apps/web-mobile/src/assets/mascot/reference/meshy-worn-catalog-v1/<slug>`；每个目录的`generation.json`
记录提示词、视图、物理约束和来源。所有视图坚持同一只标准猫、同一静止姿态、同一饰品位置，
背面不会复制正面的蝴蝶结/胸针等细节。

17个Meshy Multi-Image任务全部使用latest模型、2K geometry、8K texture、remove lighting、
no remesh并成功下载完整“小猫+单件饰品”GLB；每件40 credits，共680 credits。原始结果、任务
journal、8K贴图、请求回执、独立Blender硬门禁和六视图证据保存在
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/meshy-worn-catalog-v1/`，不进Git。journal会在POST前锁定名称，
同一批次不会重复收费；密钥仍只从Windows Credential Manager目标`NAVA/Meshy/api-key`读取。

原始模型全部通过invalid coordinate、degenerate face、材质、UV与贴图硬门禁，但单件约28–50MB、
30万–85万面，不能直接给移动端。根据固定猫体做稳健坐标拟合、颜色与物理区域分割、移动端减面、
隐藏回边和1K运行贴图。10件颜色边界清楚的饰品使用生成结果直接提取；云蓝/蜂蜜/极光三围巾、
铃铛、水手帽、胸针和斗篷在自动分割中会混入猫毛或出现断片，因此保留完整生成模型作为造型证据，
运行资产采用本地连续几何精修，避免把已知碎片、白丝或双层穿插上线。三围巾已重建为抬高到颈根、
闭合厚实、非水平垂坠并带可形变尾端的v260结构。

最终候选`apps/web-mobile/src/assets/mascot/models/nava-wardrobe-accessories.glb`为17,533,312字节，SHA256
`5EEEBDC4B7E5BE249741CD819243977A079839D02A0A9AC0D3D64BA512F370D5`；17个
`accessory-*`组齐全。可编辑母版同步到
`tools/mascot-models/nava-cat-rigged/nava-accessories-editable.blend`。fresh-import技术检查通过：
374,086 triangles、27 materials、11 images，0 invalid vertices、0 degenerate faces、0 zero-length edges。
Meshy重建面是多连通开口表面，边界/非流形数量不作为移动端外壳失败；人工八方向板未见残留猫脸碎片。

组合不再调用Meshy。内部槽位为head/neck/face/chest/body/back，同槽新选择替换旧选择，跨槽保留。
8个头饰×5个颈饰共40组已由真实`createWardrobeScene`逐组渲染0/90/180/270四方向，40/40通过；
六槽所有863个非空选择状态已程序枚举，均无同槽冲突。动作运行门禁覆盖5套代表组合×4方向×4动作：
80/80首尾RGBA一致、20/20单件→组合→单件精确恢复，动作中换装、取消、起点和终点合同均通过。
完整手机动作脚本首跑在软件GPU出现一次snowfall截图差异，立即独立复跑后4尺寸×4动作全部精确回静止；
保留首跑证据，不将一次复跑替代连续真机碰撞证明。

四要求视口360×740、375×812、390×844、430×932，加安全区、桌面手机壳与无WebGL回退共15/15
布局场景通过。34种皮肤/饰品×8角度、0/360像素接缝、拖后点击、WebGL丢失/恢复也通过。
新增`verify-wardrobe-combinations.mjs`和863状态单测；证据根目录为
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/meshy-worn-catalog-v1/`。`npm run verify`全33组通过；
`npm run auth:verify:production`通过，确认canonical Supabase项目、公共demo旁路关闭、会话仍限当前标签页、
Phone OTP函数可达；SMTP配置和真实短信送达未在本轮重测。

功能源码`5b57b950d61543e9c7c5abc94b97654e0224bb12`已推送GitHub main与原Sites源仓库，
两站均从该干净提交构建。ChatGPT Sites v260版本
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_4b151c3779e48191b0245680689f7ad8`，
deployment `appgdep_6ad293c386448191a7f962c909392546` succeeded；原public访问配置不变。
GitHub Pages镜像提交`bbdb1cb1dc0e251c0bb32dadda0fad438afa827d`，Actions
`38968159728` success。271个当前生成文件单向复制并逐文件SHA-256一致。

发布后两站入口、canonical Supabase身份资源和未登录边界通过；带`?demo=1`仍显示真实登录表单。
两站线上饰品GLB均为17,533,312字节，SHA256与本地最终资产相同；Pages `source.json`含完整
v260/Sites版本信息，Sites `source.json`确认相同功能提交。未使用生产账号兑换或修改用户数据。
发布包为`Q:/NAVA-Workspace/NAVA-App/Build/Sites/Packages/nava-wardrobe-catalog-v260.tar.gz`；线上回执为
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/meshy-worn-catalog-v1/release/public-wardrobe-v260.json`。

当前新增：三套其他饰品的佩戴四视图见§173；雾紫贝雷帽多视角设计见§172；围巾柔软厚度/褶皱/动作精修见§171；饰品贴合与一屏兑换修复见§170；小猫衣橱四段点击动作与连续立体转身见§169；小猫自然招手透明动作母版见§168；小猫动画前置五视图母版见§167；全仓文件门禁、手记真实加载修复与专注纯背景见§166；小猫衣橱一屏式试穿、三列两行横滑目录、饰品多选与原子积分合同见§165；九套完成页统一绿色无框按钮与原子预加载见§164；AI对话底部专用输入栏、详细资料字号与周报一屏洞察见§163；饮食识别按餐次与逐项食物重排见§162；九套完成奖励场景的桌面逐页入口与桌面小猫加载/手写节奏修复见§161；重复“功能导航”删除与全语音AI链路上线前核验见§160；全页面逐张视觉复核、新手引导交互锁与完成页去叠层见§159；详细资料下拉浮层几何与遮挡修复见§158；详细资料设置全层级换肤与逐层颜色门禁见§157；个人资料扩展、自绘选择器与“我的”标题精确统一见§156；管理员与积分商城全层级换肤及底部中心入口去重层见§155；备用联系方式OTP与首页同构浮动导航见§154；常规页面紧凑顶栏与“我的”模块标题节奏见§153；账号安全弹窗居中与未接通入口禁用见§152；设备连接与账号安全的内部去叠层见§151；25个常规页面的连续画布与浮动导航见§150；皮肤选择页的顶栏同步换色与三套独立候选色板见§149；三套皮肤的全层级Figma配色与浅色中心入口见§148；首次登录可选授权的可见选择控件与说明排版见§147；月历与“我的”加载骨架逐模块同构及季度星期对齐见§146；个人资料单列紧凑布局与全APP隐藏滚动条见§145；设备连接与账号安全的内部去叠层见§144。

更新时间：**2026-10-17**（其他饰品佩戴四视图及自动化生成资料见§173；围巾柔软精修见§171；饰品与一屏衣橱见§170；连续立体转身与点击动作见§169；其余早期段落为历史记录）

这份文件是新 Codex 任务接手 NAVA 时的第一入口，也是当前项目状态的
**独立、可直接使用的交接文档**。它不依赖这段很长、曾多次出现界面回退的
聊天记录。新任务必须以代码、数据库边界和本文件为准，不要根据旧聊天画面
推断进度。

## 173. Meshy 佩戴模型与隐式装备槽（进行中，未发布）

2026-10-17新增三套可直接放入Meshy多图槽位的完整佩戴参考，每套均为四张独立图片，
顺序为正面、左侧、背面、右侧：樱桃蝴蝶结、薄荷耳罩、珍珠领结。文件位于
`apps/web-mobile/src/assets/mascot/reference/accessory-worn-multiview-v1`，`generation.json`保存逐图提示词、
来源和视图顺序。三套均只含单一饰品：头侧蝴蝶结在反向侧视中按遮挡隐藏，耳罩保持同一根
头带连接两侧耳垫，珍珠领结背面只保留颈带，避免模型误生成背面第二个领结。本批只调用内置
image_gen生成参考图，未调用Meshy API、未消耗Meshy credits，也未接入运行时或发布。

本段覆盖§172的后续计划。用户已将Meshy key存入Windows通用凭据 `NAVA/Meshy/api-key`，
真实连接已验证；客户端仅读取此目标，禁止打印key、header及含签名下载URL的任务原文。
安全脚本位于 `tools/mascot-models/meshy`，日志/原始模型在Build目录，不进Git。

用户再次明确主流程：先画**完整小猫戴一件饰品**的多视图，再API生成完整佩戴模型；
本地对齐、提取及修整后组合多件，组合不调用生成API。原猫GLB、脸型和四动作保持。
初轮两个独立饰品任务均已完成、各40credits；后补完整戴帽猫任务
`01a14510-0bfb-74d9-a97b-ecdf299e5a6d` 完成、40credits。已确认累计120，余额2940。
初轮原始资料 `Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/meshy-accessory-pilot-v1`；
完整佩戴批次 `Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/meshy-worn-pilot-v1`。

完整戴围巾任务在2026-10-16 22:26:07本地时间POST后超时，journal保持
`SUBMISSION_UNKNOWN_NO_RESUBMISSION`，没有task ID。两次官方列表查询无新任务、余额未变，
不能据此宣称明确未受理；禁止删journal、换root或盲目重提。需核对官方请求日志，
有ID则恢复查询，明确未受理才能在保留原记录的恢复流程中重提。
Windows Computer Use因无法可靠确定浏览器URL被安全检查停止，未取得该日志；不得绕过检查。

用户否定新戴帽v1图：帽冠对称、水平帽圈像硬圆盘。该图及对应raw模型不算接受结果。
已重新以用户认可的原 `nava-beret-worn-turnaround-v1.png` 为准，内置image_gen画出
`apps/web-mobile/src/assets/mascot/reference/meshy-worn-pilot-v2/beret-{front,left,back,right}.png`；
提示词/来源在同目录generation.json。弧形帽口贴额头、两侧下包、前高后低、偏心后垂为美术要求。
新3D帽子正按此在本地修形，尚未通过美术/动作验收；不能因数值不穿体就判完成。
围巾初轮独立fit存在布料本体长孔、展翼和扁尾，只有结构参考价值，禁止上线。

源码工作区已有未提交的装备槽实现：head/neck/face/chest/body/back，同槽新件替换旧件，跨槽保留；
读取旧数组采用同槽最后一件，不隐式写账户。UI、运行场景、保存调用统一规范化；后端未改。
新增同槽测试；19项wardrobe单测及tsc曾通过，但新资产尚未集成，完整最终门禁未跑。
其他改动含真实动作换装验证、带猫深度遮挡的饰品fallback图生成、两件资产本地合并脚本。
源码仍基于e5990f1，全部改动未提交/未发布；线上仍v259。下一步先完成视觉修形与请求恢复，
再整合最终GLB/可编辑母版、缩略图、四尺寸真实场景验收、全verify和双站发布。

## 172. 雾紫贝雷帽多视角设计（概念图；后续进展以§173为准）

用户认为当前配饰佩戴不够自然，要求先画多视角，再尝试3D API生成；本轮重点是帽身加大并包住耳朵。
已用内置image_gen生成两张1536×1024设计板：`apps/web-mobile/src/assets/mascot/reference/nava-beret-worn-turnaround-v1.png`
（正面、左右前斜、左右侧、背面）及 `nava-beret-isolated-turnaround-v1.png`（独立帽子四面、顶部、帽口内腔）。
完整提示词、模式及来源保存在同目录 `nava-beret-concept-v1.json`。首版重复正面的两处45°视图已专门重画。
设计方向为柔软大帽冠容纳双耳、帽沿贴额头但不遮面罩、轻微侧垂和宽缓压褶；保持现有小猫身份。
这些是美术概念图，尚非几何一致性得到验证的3D模型；未调用付费Meshy任务，未替换生产配饰，线上仍v259。
后续使用四张独立帽子单视图作为Meshy输入，佩戴图用于校准比例与位置；内腔/帽口/厚度需导入后检查。
官方多图接口当前支持1–4张同一物体参考图，隐藏结构仍需推断；具体链接见提示词JSON。

### 用户确认的下一阶段流程（尚未实施到APP）

- 先跑贝雷帽、再跑围巾的图片→API建模→本地贴合流程；第三步将两件已有资产组合到同一基准猫，组合不调用生成API。
- 后续批量流程自动上传、查询、下载、检查和有限重试；缓存已完成资产/任务，避免重复付费与组合数量爆炸。
- 用户已明确头饰、颈饰互斥分组；建议拓展为隐式装备槽：头饰、颈饰、面部、胸前、身体、背部。
  每槽最多一件；同槽新选择自动替换旧选择，跨槽保留。
  帽子/耳部蝴蝶结同为头饰，围巾/颈部蝴蝶结同为颈饰；前端不要求新增显式分类区。
  当前代码仍是v259多选规则，尚未实现该互斥合同；后续需覆盖试穿、保存及恢复，按实测处理跨槽碰撞。
- 已准备本机密钥配置工具 `Q:/NAVA-Workspace/Tools/meshy/Configure-MeshyKey.ps1`：Store隐藏输入后通过
  Windows CurrentUser DPAPI保存到同工具private目录（仓库外），Check只请求官方HTTPS余额端点并禁止重定向。
  仅输出状态与余额，不输出key/header/响应原文。SelfTest用假数据验证磁盘加密往返和当前用户/SYSTEM ACL通过。
  本轮未取得真实key、未发起真实认证或付费生成。用户应自己在本地终端输入key，不发聊天/截图。

## 171. 围巾柔软厚度、褶皱与随动（已发布 v259）

用户接受v258一屏布局，要求云蓝围巾摆脱硬带和扁平垂尾，精修厚度、柔软弧度、褶皱以及转身/动作贴合。
采用本地Blender精修；小猫、布局、17物品ID、多选兑换、积分和认证合同均未改。

### 资产与运行时

- 云蓝/极光/蜂蜜三条重建软圆矩形截面、局部不等宽斜褶、不对称自然前垂。
  云蓝和极光垂尾使用S弯、轻微扭转、主折线和圆边；云蓝连接处增加覆盖折片及圆润流苏。
  保留无阴影效果，颜色使用真实COLOR_0顶点色呈现克制的纱线明暗；MeshBasicMaterial保留vertexColors。
- 原14件基形保留，铃铛的叠穿形状重拟合。叠穿内外表面共用径向推移，保持厚度；
  修掉早期逐顶点夹紧后内外面共面导致的侧后方闪点。
- 新GLB：10,030,304字节、51 primitive、17组；SHA256
  `c70f7d1ab4df92c87116f61bc29874dda80dd794a0ef71b66bff3db15119bfab`。
  原小猫SHA256仍为 `63c1c1bca3a99018c519195d025c96989b20cd4f07798db1f211f48c02194d2d`。
- 保留stack_1/2/3；三围巾新增cloth_relax/cloth_lift，蜂蜜没有垂尾因此两通道不位移。
  云蓝/极光尾部最大单通道位移分别约0.0222/0.0316模型单位，根部固定，动作权重有界。
  `wardrobeClothMotion.ts`首末权重与速度均为零；同一canvas保持连续，动作中setLook恢复缓存布料姿态，
  隐藏组归零，取消后换装不会复活旧形变。
- 正式editable.blend独立重导与生产GLB逐字节一致，全部默认morph权重为零。
  `tools/mascot-models/nava-cat-rigged`增加可移植build_soft_scarves.py及surface-envelope.json，
  从最终母版自身即可重建，导出器不依赖外部研究目录；具体使用见该目录README。
  可移植重建对照17组/51 primitive/91个POSITION与morph数组，共1,093,920个数值完全一致。

### 已完成验证

- 16项衣橱合同通过；真实运行场景5组合×4方向×4动作的80组首尾RGBA一致，20次叠穿恢复一致，
  20次动作中换装恢复一致，60次取消/起点/终点精确回静止。脚本直接观察实际camera/材质/挂点/形变。
- 四手机尺寸×四动作、34外观×8角度及0/360接缝、交互/减少动态/WebGL边界通过。
  动作首跑有36个卡片外侧圆角像素相差1个色阶，小猫区域一致；保留失败证据并复跑，整预览首尾精确一致通过。
- 原15布局场景全部通过，手机兑换底部余量34px、安全区额外12px，桌面iPhone14壳按钮与手势区间隔6px。
- 实际APP正面/45°/桌面三图逐张打开，无route override；实际加载最终SHA，未见新增明显穿模或面罩白丝。
  多角度三单件、72动作图、最终128叠穿图及12上下角度图已人工复核；细褶在手机尺寸较轻，
  圆边、中央前垂和S形尾部可辨。低角度局部留有动作包络余量，不宣称处处贴肤。
- 最终GLB新导入后，41真实骨骼姿态×3围巾×4层=492组，检查全部顶点和三角面中心；
  另测60组双cloth权重[1,1]极值（每4点采样），共552组无超过0.0015模型单位的确认穿体点。
  属于有限姿态采样，不是连续碰撞证明；14件旧Basis世界坐标与面数逐项相同。
  技术硬门禁通过；8退化面/4零长边均来自未修改的旧星星眼镜，新三围巾均为0。
- `npm run verify`全33项一次通过（最终运行时代码、旧饰品资产），最终资产接入后另跑上述全部衣橱门禁、lint及文件扫描。
  生产认证合同通过，Supabase项目正确、公共demo旁路关闭、Phone OTP函数可达；未重新实测短信送达或SMTP配置。
  最终干净已推送源码的Sites/Pages构建均通过。

### 双站发布

- 功能源码：`efe9eadf473738ab6df88013ee3304befdd7b73c`，两站均从同一干净已推送源码构建。
- Sites v259：`appgprj_6a5de710811c8191af8ce2681358d518~appgver_b1d815c40c9c8191b8ac4e866d210400`；
  deployment `appgdep_6ad21343f820819198261736771b25d0` succeeded，原public访问配置不变。
- Pages镜像：`fee3c25be5a92012a7162b11dadf96805a3e6077`；Actions `38898249446` success。
  271个当前生成文件单向复制并逐文件核对，历史未引用产物保留。
- 两站source.json均为功能源码；每站25项模型/模块/缩略图/入口与本地产物SHA一致。
  四尺寸×两站共8个未登录入口真实登录路由通过，公共demo旁路关闭，无横向溢出或页面异常。
  报告：`release/public-report.json`。未使用生产账号执行兑换或修改用户数据。
- 包：`Q:/NAVA-Workspace/NAVA-App/Build/Sites/Packages/nava-scarf-softness-v259.tar.gz`。
- [ChatGPT Sites](https://nava-app-preview-cz.chizhang1031.chatgpt.site)
  / [GitHub Pages](https://chizhang-805.github.io/nava-app-preview/)。

证据根目录：`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/wardrobe-scarf-softness-v259`；
`qa/final-v9-app-report.json`为真实APP截图报告，`release/`为最终运行时门禁。

## 170. 衣橱饰品贴合与一屏兑换（已发布 v258）

用户本轮认可小猫整体，要求修饰品穿体，尤其云蓝围巾，并移除转身提示、缩短预览，保证兑换一屏可见。
采用本地Blender修复。小猫GLB未改，仍为§169的SHA256；无阴影材质及四段骨骼动作保留。

### 修改范围

- 重建三围巾的连续厚度、圆边、自然前垂与相连垂尾。17件饰品重新复核，另修帽子耳孔、
  耳罩接触、星月发夹、背包共面碎边与披肩硬筒形状。下胸衣物改按Body动作包络拟合，
  避免随Head的Anchor_Chest与真实胸部蒙皮分离。运行时读取GLB的followAnchor。
- 颈饰每个网格保留stack_1/2/3，替代旧整体y位移；铃铛stackOrder=4保持在围巾外侧。
  换装清空旧形变再应用新层级，原17物品ID、多选、兑换与积分合同未改。
- 饰品GLB 5,559,856字节、55 primitive、1张内嵌颜色图，SHA256
  `6cf00f58eb4cf4d967f85ec37da502e18fc5ab3b077d9ddaa8b802c6012d96f3`。
  可编辑母版及独立export_accessories_from_blend.py位于`tools/mascot-models/nava-cat-rigged`，
  不依赖外部贴图/研究文件，独立重导与正式GLB逐字节一致。
- 衣橱screen-panel使用真实受限高度，预览弹性压缩；目录、分页、标签与48px兑换按钮不收缩。
  改用衣橱容器宽度判断卡片尺寸，移除基于外层窗口dvh的预览最小高度。
  底部保留至少34px或原生safe-area+12px；删除可见操作提示，保留无障碍标签与加载反馈。
  无WebGL时静态图片contain，最小屏安全区下也不被摘要遮脚。

### 验证与边界

- 原问题已量化复现：1440×900桌面+iPhone14壳，旧预览460px使内容溢出72px，兑换仅露10px。
  新版预览404px，兑换底838、手势区顶844，中心与四角均命中。15布局场景通过：四裸手机尺寸、
  59/34安全区、三种桌面手机壳及无WebGL边界；不使用自动滚动掩盖裁切。
- 衣橱15项单元合同通过；四尺寸×四动作整预览首尾逐像素一致；34外观×8角度、0/360接缝、
  拖后点按、换装/转动、减少动态效果与四种WebGL边界通过。
- 新真实运行时门禁直接使用createWardrobeScene及其相机/材质：5组颈饰×4方向×4动作，
  80组首尾RGBA一致；20次单件→叠穿→单件恢复一致。实际检查挂点矩阵及各子网格形变。
- Fresh GLB中17单件及4颈饰的层0–3，各采样41个真实骨骼姿态；顶点与三角中心检查、三射线确认，
  在0.0015模型单位容差下未发现确认位于猫体内的样本。这不是连续碰撞零穿透证明；内层布料
  被外层覆盖的接触仍存在，不能声称所有衣料数学上完全互不相交。
- `npm run verify`已执行；第8项出现networkidle超时、第33项出现Supabase临时DNS失败，
  两项单独重试成功；按原verify.ps1继续执行剩余门禁，所有检查项完成。最终新增脚本lint通过。
  最终干净源码构建与生产认证合同通过；Supabase项目正确，公共demo旁路关闭，Phone OTP函数可达。
- 团队实际打开全部17件静态与动作检查板，含修正查看器后的四动作关键姿态；未发现新的可见发布阻塞。

### 双站发布

- 功能源码：`5bc911d06b1e50c154fc22418b325e2d92b85980`，先提交并推送，再从同一干净源码分别构建两站。
- Sites v258：`appgprj_6a5de710811c8191af8ce2681358d518~appgver_bb1a09c8f6488191a7cec5ac686ef4df`；
  deployment `appgdep_6ad1f9b990b08191892a0ad50f172a9d`，状态succeeded，原public访问配置未改。
- Pages镜像：`273b1e8ac58d479f79e27613714ba317b219149c`；Actions `38886362617` success。
  271个当前生成文件单向复制并核对，历史未引用文件保留。
- 两站`source.json`均指向功能源码；每站25项模型/衣橱模块/缩略图/入口与本地产物SHA一致。
  四尺寸×两站共8个未登录入口均走真实登录，`?demo=1`不能打开衣橱，无横向溢出或页面异常。
  线上报告：`release/public-report.json`；发布包：
  `Q:/NAVA-Workspace/NAVA-App/Build/Sites/Packages/nava-wardrobe-accessory-fit-v258.tar.gz`。
- [ChatGPT Sites](https://nava-app-preview-cz.chizhang1031.chatgpt.site)
  / [GitHub Pages](https://chizhang-805.github.io/nava-app-preview/)。

证据根目录：`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/wardrobe-accessory-fit-v258`；最终APP报告/截图在`release/`。
旧scratch查看器的AnimationMixer根节点曾错误指向loader容器，其旧动作图已作废；
`motion-final`与`stack-final`使用修正后的scene，APP门禁始终调用真实运行代码。
未做真实生产账户兑换或真实iPhone GPU/功耗测量，认证、后端及数据库没有修改。

## 169. 小猫衣橱无阴影模型、贴图修复与骨骼动作（已发布 v257）

用户否定的 v256 草模已被新资产取代。当前生产版本以用户提供的 Meshy
`E:/D/DirMove/Downloads/model.glb` 为基础，保持已选择的无阴影外观；原件 SHA256
`ECC582E973FD29A417E83619C76E522568C0593C1597451AB979F10E3A34EACD` 未改。
早期失败草模、多视图推断、Meshy 原件检查与精修证据保留于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/mascot-rebuild-research`。角色身份基准仍为 v5 正面原图；
侧背面来自参考重建，不能宣称等同于不存在的原始设计模型。

### 当前实现

- 面罩及爪尖白丝的根因是碎片化 UV 在 mipmap 缩小时采样到相邻白色区域。已重新展开 UV、
  重投射原始颜色并补足边缘，保留眼弧与鼻子；最终使用连续 4K atlas 和正常 mipmap。
  关闭 mipmap 的颗粒候选已淘汰。用户截图中的白丝版本不是当前候选。
- 尾巴收窄前后深度、圆润底面和尾端，保留正面长度与角色头身比例。统一无光照颜色材质，
  关闭投影、接触阴影和 CSS drop-shadow，不随转身产生黑色毛槽。
- GLB 为 9,569,944 字节、123,764 三角面、87,032 导出顶点、1 材质、14 骨骼、4 动作；
  SHA256 `63c1c1bca3a99018c519195d025c96989b20cd4f07798db1f211f48c02194d2d`。
  动作为轻碰泡泡 2.6s、接住星光 2.8s、闻花 3.0s、迎接雪花 2.8s，含局部爪、头、耳、尾变形。
  Root/Body 不做整层位移。道具位于同一 3D 空间，随视角发生正确深度遮挡。
- 静止、点击和转身始终使用同一 canvas、模型、材质、相机；动作首末恢复保存的骨骼 TRS，
  道具消失。播放中换装或转动不重启动作，结束保留用户转到的角度。快速连点不跳段，拖动不误播。
  减少动态效果、隐藏页面或 WebGL 失效会回到静止。WebGL 不可用保留同模型新缩略图的降级呈现。
- 17 种皮肤重新校色，17 张目录/降级图由实际运行模型渲染。17 件饰品重新贴合，并随头/胸/背
  挂点运动；多选保持原有 ID、选购和积分合同。饰品 GLB 1,405,308 字节、57 primitive。
- 静止时按需绘制，像素比最高 2；退出释放骨架、网格、材质、纹理及 ImageBitmap。
  本轮没有认证、后端、数据库或积分写入合同变更。

### 可编辑来源与验证

`tools/mascot-models/nava-cat-rigged` 保存最终 .blend、4K atlas、饰品 .blend、独立导出脚本与
README。导出可得到同哈希的 GLB；旧脚本仅作历史研究，不能覆盖当前资产。

模型验证：重新导入 GLB 的技术硬门禁通过；4 段动作 × 3 角度首末 PNG 一致；
关键帧和连续视频检查了单爪离地、另一爪承重、头耳尾变形与侧背遮挡。
APP 验证：`wardrobe:test` 15 项；四手机尺寸、34 种外观 × 8 角度、0/360 完全一致、拖动/点按及
4 个 WebGL 边界通过。四档 16 次点击动作已通过整预览首末逐字节一致；换装、转动后保留姿态、
连点和减少动态效果另验。严格截图基线等待页面 540ms 入场结束；关键姿势使用受控测试时钟，
避免软件 GPU 截图耗时越过动作，交互边界另以真实时间执行。

最终静态视觉复核实际打开奶霜 8 角、夜墨/暖橘和四手机尺寸共 18 张图，面罩/爪尖白丝消失，
尾巴有厚度，未见新明显贴图缺陷。证据在 `wardrobe-rig-v257/turntable`、
`wardrobe-rig-v257-final/motion` 及研究目录各专项。
软件 WebGL 检查不等于真实 iPhone GPU 帧率/耗电验收；用户尚未对最终版本给出美术验收。

### 发布与交接

`npm run verify` 全部完成并退出 0；`auth:verify:production`、`profile:visual` 和衣橱专项通过。
最终花朵位置下移至鼻边，补拍真实 APP 四段中段与侧面，运行无错误。
功能源码 `7dadacc18f94e9b2cc3b559b6994de7f1a794075` 已干净推送 GitHub main 与既有 Sites 源仓，
双站均由该同一提交构建。发布后仅补记交接文档，不改变运行资产。

- ChatGPT Sites v257：版本
  `appgprj_6a5de710811c8191af8ce2681358d518~appgver_45863c9f881c81919139382bd49d69b5`，
  部署 `appgdep_6ad1e3828dfc81918e121eae84c0358c` 为 succeeded；原公开项目和 URL 保持不变。
- GitHub Pages 镜像提交 `9b32a3e1988c352e6b14dbeefe61c97fabbb785c`，
  workflow `38875601411` success。271 个当前生成文件复制后逐项 SHA256 一致，旧未引用文件保留。
- Sites 归档 386 个文件核对通过：hosting manifest 按 JSON 语义比较，其余逐字节一致。
  打包工具的 Windows 兼容设置为 Git Bash 优先 PATH、`TAR_OPTIONS=--force-local`；
  `build-site.mjs` 的 npm.cmd 入口失败后，使用现有 PowerShell `npm run build`，然后 source helper
  以空 commands 推送/打包。没有修改插件代码或项目依赖。
- 两站线上共各 25 个资源（模型、衣橱模块、17 张缩略图、入口及认证配置）与本地同 SHA256；
  两站 `source.json` 都指向同一源码。四尺寸 × 两站共 8 个公开登录边界截图通过：`?demo=1`
  不绕过登录，无横向溢出或 pageerror，canonical Supabase 项目保持 `wxteapvwagvhhtrjrbim`。

最终证据：`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/wardrobe-rig-v257-final`，包括完整 verify 日志、
动作门禁、归档清单、Pages 复制清单、线上资源/登录报告。衣橱交互是在本地隔离 demo 中验收，
未用真实生产账户执行衣橱写入；SMTP 投递和真实手机 GPU 性能未测。原模型检查服务器 5277 保留；
本轮 APP 开发服务器 5283 已停止，用户可从公开站点进入衣橱审看最终外观。
## 168. 自然招手透明动作母版（待用户审看，未接入 APP）

唯一角色身份以`apps/web-mobile/src/assets/figma/home-option2/home-mascot.png`为准。正式五视图只作体积参考；
旧版黑白挥手猫和现有透明WebP只用于技术审计。内置imagegen生成多个抬爪关键姿势及前斜视肩部
结构研究，选择与v5一致的高位爪，经透明清边和v5外轮廓校准后制作固定肩点挥摆。尝试过完整
双爪落地→抬起→放下过渡，但中途前臂长度和肩点不稳定，未将该方案放入仓库。探索性前斜视图
存在边缘瑕疵，仅保留在过程证据中，不替代唯一身份图或正式五视图。

- 动画：`apps/web-mobile/src/assets/mascot/animated/nava-natural-wave.webp`，768×768 RGBA，36帧×55ms＝1.98秒，
  968,788字节。画面左前爪从已抬起姿态绕固定肩点连续往返两次；爪长和渐变保持一致，右前爪承重，
  身体微移重心、耳尖和右侧低位长尾延迟跟随，三层侧毛主体轮廓固定。未导入`homeMascotClips`，
  未改页面，未部署。
- 关键姿势：`apps/web-mobile/src/assets/mascot/reference/nava-natural-wave-keyposes.png`，3×2透明检查图；
  同目录`nava-wave-raised-keypose.png`是最终动画的单帧代表图。没有制作场景背景或衣橱变体。
- 验证：逐帧解码36帧，均为55ms、RGBA、透明四角；每帧只有一个主体连通域，耳、身体、爪、尾
  均未裁切，首尾可见像素和透明度接缝完全一致。独立目检浅深底下的内外摆、肩毛与尾耳跟随，
  未见额外肢体或透明碎屑。内摆极点的浅色近端仍较淡，小尺寸下幅度克制，需用户审看。
  专项过程证据在`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/mascot-wave`。本循环不含中立坐姿起落，
  未来若要接入APP须另做起落过渡和四档手机尺寸验收。

## 167. 小猫动画前置五视图母版（当前版本）

动画制作前先固定角色结构，不再直接让单张正面图做僵硬位移。当前唯一身份基准仍是
`apps/web-mobile/src/assets/figma/home-option2/home-mascot.png`：白色蓬松梨形身体、三层脸颊／肩毛、冰蓝边光、
深蓝柔边面罩、闭眼白弧、白色小三角鼻嘴、深蓝渐变前爪和长尾。仓库中的黑白扁平挥手猫不是本轮
造型基准，不得在后续动画中混用。

正式多视图母版保存为`apps/web-mobile/src/assets/mascot/reference/nava-character-turnaround.png`，2079×756、
1,183,194字节，使用统一浅灰蓝底、统一比例和地线，依次表达正面、前向过渡、正侧、后45°和背面。
它是后续动画聊天的结构参考，不是直接上线的精灵图，也尚未接入APP。透明八方向初稿因毛边碎片未
进入项目；补画的左右前45°稿旋转幅度不足，同样未进入项目。§168已制作首个近正面招手循环；
后续侧身、转身等动作仍需进一步锁定左右前45°、肩到前腿关节和尾根，避免比例漂移。

## 166. 全仓文件门禁、手记真实加载修复与专注纯背景（当前版本）

上线前检查不再抽查局部页面。新增`repository:scan`并接入`verify.ps1`首段，对源码仓库全部已跟踪及
未忽略文件逐个读取和SHA-256散列，检查空文件、UTF-8、JSON语法、合并冲突、未解析LFS、大小写冲突，
并校验PNG/JPEG/GIF/WebP/SVG文件签名。当前全量结果为898个文件、124,523,891字节、650个文本、
12个JSON和219张图片，零错误；清单与报告位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\workspace-runs\full-file-audit`，后续发布级验证会自动重新执行同一门禁。

本地真实手记页曾因demo仍请求受RLS保护的`journal_entries`而显示“记录未能加载，请重试”。现仅在
localhost/127.0.0.1/::1且显式demo环境使用隔离的localStorage记录与设置；公开Sites和Pages仍必须
经过真实Supabase认证，`?demo=1`不能绕过登录。当前六个数据记录模块和编辑器均改用实际Journal iframe
逐页门禁，覆盖360×740、375×812、390×844、430×932，检查空／有数据、必填项、画布、操作按钮、
横向溢出及底部导航遮挡。记录网格补12px安全间距。重复来电、消息和切后台改为由iframe回传实时
专注活动状态，连续打断不会误保存；demo奖励账本把既有完成项作为基线，避免刷新后重复弹历史奖励。

根据用户提供的专注／短暂停息参考图，使用内置图像生成器提取视觉语言并重新生成纯9:16背景：移除
手机外框、状态栏、计时器、圆环、文字、按钮和面板，只保留粉蓝、淡紫与薄荷的柔和渐变以及极轻的
几何光面。生产资源为`apps/web-mobile/src/assets/focus/focus-ambient-gradient.png`，Journal镜像资源为
`apps/web-mobile/public/journal/assets/focus-ambient-gradient.png`；当前Journal专注场景和React兼容场景均已使用该图，
旧的额外色块层在当前场景被禁用。专项门禁要求图片实际加载完成，并在桌面及四档手机视口验证计时、
暂停／恢复、常亮开关、无溢出和外部打断。

依赖安全审计已升级四个补丁依赖并达到0漏洞。完整`npm run verify`已执行至明确输出
`Verification completed.`，包含构建、lint、全仓扫描、48个桌面状态、22个纵向记录视图、六模块四档
视口、AI／语音、相机／媒体、完成页、专注背景、20个Edge Function类型检查、45条迁移合同、18项Deno
测试、iOS、通知与云数据门禁。`auth:verify:production`和`supabase:verify-shared`通过，确认canonical
Supabase项目`wxteapvwagvhhtrjrbim`、公开demo禁用和两站共享身份；因当前环境没有
`SUPABASE_ACCESS_TOKEN`，自定义SMTP配置不能在本机读取，不能把它写成已验收。

发布：功能源码`753a30d615cbac80dde0484e53666fb69be5d243`已干净推送。ChatGPT Sites沿用原公开
项目发布v254，版本
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_5e36d0d23a0081919c866e8319fabbfd`、部署
`appgdep_6ace418d811c8191bfcf27711a7a5e79`均为succeeded；Windows本地归档器仍不能正确转义反斜杠，
因此由同一已推送提交远端构建，没有创建第二个Sites项目。GitHub Pages镜像提交
`2ea7a3d632ee266afaa9dd5b45aae1c70d469128`，workflow`38414968752`成功；266个生成文件、
80,657,367字节与本地Pages制品逐文件SHA-256一致，`source.json`指向同一源码与v254。两站根页面和
专注背景资源在线均返回200，背景字节数1,415,891；发布后门禁通过58个结果、381项检查和56张截图，
确认四档公开登录门、`?demo=1`拒绝、canonical Supabase身份、两站资源同源和零运行时错误。

## 165. 小猫衣橱一屏式试穿与原子积分合同（当前版本）

“我的”快捷入口新增“小猫衣橱”，实现Figma C01–C08八个状态所表达的皮肤、饰品与背景三类
试穿流程。预览采用角色皮肤、多个透明饰品和场景背景分层合成；目录不再显示“不佩戴”商品，清空
饰品通过再次点选已选条目完成。角色资源以现有NAVA小猫为唯一造型基准生成，不用占位图替代。
页面固定为一屏式：预览区随较高设备增高，小猫以底边为锚放大并始终与说明条保留间距；目录改为
每页三列两行六槽位，后续条目整页左右滑动。每个商品只保留一层半透明白底和边框，缩略图无内底，
选中态只加紫色边框，不再叠蓝底、偏移阴影或第二层卡片。分类栏和底部操作容器完全透明无阴影，
独立主按钮贴近页面底部。饰品支持同时选择多个已拥有条目，再以一次“穿戴”原子保存整套搭配。
360×740、375×812、390×844、430×932四档均要求无页面纵向溢出、无底部主导航、首排不裁切、
角色完整可见，且确认购买、取消、多饰品预览与整套穿戴流程可操作。

生产数据合同写入迁移`202610130001_mascot_wardrobe.sql`：公开目录、账号解锁账本和账号当前
穿戴偏好均有RLS边界；解锁RPC使用账号级事务锁、条目与幂等键唯一约束及服务端积分余额计算，避免
重复扣分或超卖积分。账号导出schema 1.4.0包含衣橱解锁和偏好两张账号表。用户于2026-10-13明确
授权后，只应用并登记`202610130001`；历史未授权的`202609270001`仍未应用。远端读回12项目录、两张
账号表和三个RPC均存在，数据库lint零错误；`export-user-data`已部署为ACTIVE v28并保持JWT校验。

功能源码`d7b2bdbf242023bc3d81b338fdc87cc34e899dfe`已干净推送并发布双站。Sites v249版本
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_b5897c48d4a48191ae8f06d502a9c576`，部署
`appgdep_6acd9b4d0b1881919384907208e9c79e` succeeded；本地约104MB归档连续两次在对象上传五分钟
上限处超时，确认未产生半成品版本后使用同一已推送提交远端构建成功。Pages镜像提交
`3d95f0bd2f45e7a418c8f0a073366d41f8bf00b6`，workflow`38339126478`成功，224个当前生成文件与
本地逐文件SHA-256一致，`source.json`指向同一功能源码与v249。发布后门禁通过58个结果、381项
检查和56张截图；两站公开登录门、`?demo=1`拒绝、canonical Supabase身份以及衣橱JS/CSS/角色
资源在线200并字节一致。没有为验收创建真实解锁、修改用户穿戴或消费账号积分。

多饰品持久化追加迁移`202610130002_mascot_wardrobe_multi_accessories.sql`：保留旧`accessory_id`
兼容字段，新增有界`accessory_ids`数组并将既有非空单饰品偏好无损迁入；新RPC
`nava_select_mascot_wardrobe_look`在服务端一次校验皮肤、全部饰品和背景均免费或已解锁后，原子保存
整套搭配并写最小化分析事件。前端只在整套已拥有时允许穿戴，仍通过原有幂等解锁RPC逐件兑换，
不伪造拥有状态或积分。用户先前对本衣橱迁移的明确授权继续覆盖本次同一功能修订；生产只选择性应用并
登记`202610130002`，远端读回数组列、新RPC和迁移记录均存在，历史未授权的`202609270001`仍未应用，
schema lint零错误；验证没有读取私密行、修改穿戴、创建解锁或消费积分。

功能源码`b7b8462ea1be49289ce386dd9f55009a92519795`已推送并发布为Sites v250，版本
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_41ad388ed2e48191b6290d7c6875507f`、部署
`appgdep_6acddaadb31481919587972ea850cbf0`均成功；官方本地打包脚本仍受Windows反斜杠路径问题影响，
故使用同一已推送提交的远端构建回退。Pages镜像提交
`138b5ae5d41b41eafe1d7f2db2805c33b643b75c`，workflow`38361945498`成功，224个生成文件、
71,639,604字节与本地逐文件SHA-256一致，`source.json`指向同一源码与v250。发布后双站门禁通过
58个结果、381项检查和56张截图。`wardrobe:test`7项、lint、build、`profile:visual`四档、
`integrated-shell:visual`三皮肤312状态、生产认证和共享后端目标检查均通过。完整`npm run verify`在
既有`media-feedback:visual`等待完成页iframe内Continue按钮时连续两次30秒超时；失败路径不包含本轮
衣橱代码，未放宽或跳过该门禁，也未把完整verify伪记为通过。

## 164. 九套完成页统一绿色无框按钮与原子预加载（当前版本）

九套完成页共用的Continue按钮不再使用场景主题色、投影或蓝色焦点内框：按钮统一为
`#79bda4`纯绿色，普通态与自动聚焦态都没有外框／内框／阴影；键盘焦点改用整体亮度变化，
保留可见反馈而不再围出一圈边框。按钮左右边距由8%收紧为12%，实际宽度为画布的76%，字号由
21–25px提高为23–27px；按钮仍保持至少48px高和原有安全区距离。该规则来自共享组件，因此01–09
全部完成页同时生效，不是只修用户截图中的晨间页。

九张887×1774背景新增同尺寸WebP版本并切换生产引用，总体积由21,831,140字节降至2,182,528字节，
减少90%。共享资源层按scene提前以高优先级请求并等待背景和角色解码；独立完成页通过URL scene hint
在父层握手前启动预载，父层在收到ready前保持原页面，避免先露出空色块再补背景；手记内嵌完成页则
在记录确认阶段预载，资源就绪后再一次性隐藏旧内容并呈现完整场景。iframe加载事件增加已完成文档的
兜底启动，避免资源很快时错过load事件。四秒安全兜底只防异常资源把界面永久锁住，不改变正常路径。

`completion:test`5项和生产构建通过；`completion:visual`逐一渲染9个场景，在18种目录化iPhone、
320×568、375×667及360×740、375×812、390×844、430×932共24种尺寸生成216张截图，逐张断言
统一绿色、0边框、0轮廓、无阴影、76%宽度、23–27px字号、背景覆盖、角色／标题／按钮顺序、无横向
溢出及按钮可点击。每页还要求背景与角色全部解码后才建立场景；本机冷加载整体显现为83–147ms。
Chromium门禁通过；本机未安装Playwright WebKit运行时，WebKit同规模门禁没有伪记为执行。

发布级`npm run verify`执行至既有`external-preview:visual`时停止：本地demo的`loadJournal`仍请求
Supabase `journal_entries`并收到401，页面显示“记录未能加载”，旧脚本因找不到
`.sports-plan-actions`失败；原样单独复跑也稳定复现。这一失败早于本轮完成页断言，未修改demo数据合同、
未放宽旧门禁，也未记作通过。生产认证合同通过，确认公开站demo不能绕过登录。

发布：功能源码`5f5f2f2b6aca0f8a4033abe876ec707fdf358de3`已推送。ChatGPT Sites沿用公开项目发布
v248（version ID `appgprj_6a5de710811c8191af8ce2681358d518~appgver_04603899472c8191b74669e0034df5dd`，
deployment `appgdep_6aca0fa47dfc819181ccf10edb03aa5c`，succeeded）。GitHub Pages镜像commit为
`f4253aced16f5317a25189731307e0a95c14612a`，workflow `38044256859`成功；212个Pages生成文件共
68,648,833字节，与本地构建逐文件SHA-256一致，`source.json`指向同一功能源码和v248。

发布后首次双站门禁的资源、版本和公开登录检查均已通过，但脚本只在1.4秒内寻找每日签到完成页；
原子加载修复后该完成页会稍晚可靠出现，遮挡随后皮肤点击，故首轮为34/58结果。只把QA等待改为最多
5秒并在看见真实完成页后按Escape关闭，不改APP、不跳过完成页断言；完整重跑通过58个结果、381项
检查和56张截图，确认双站资源同源、四档公开登录门、`?demo=1`不绕过认证、canonical Supabase项目
和零运行时错误。

## 163. AI对话底部专用输入栏、详细资料字号与周报一屏洞察（当前版本）

AI对话页不再重复渲染五项主导航，页面底部只保留文字／语音输入组件；输入组件同时拥有页面安全区和
自身14px保护间距，在真实移动仿真与普通浏览器布局中都不会贴住Home Indicator。消息列表继续独立
滚动且不会被输入组件覆盖。专项门禁在360×740、375×812、390×844、430×932四档验证底部导航为
0、输入组件与页面底边保持16–50px间距、列表不重叠；综合门禁另对25个真实路由、三套皮肤和四档
视口共300个状态复核，根页面导航与子页面无导航规则没有被误改。

详细资料设置把身份与阶段、节律与生活方式、目标与压力等区块的左侧图标改为24px裸图标，不再叠加
圆形或方形底板；模块标题统一16px，说明11.5px，字段标签12.5px，输入／选择值14px，偏好标签12px，
并同步扩大触控高度。专项截图和几何门禁逐一检查四档视口的全部区块标题、说明、标签、输入值和偏好
标签，要求图标背景／阴影透明且页面无横向溢出。

本周报告继续是一屏构图：洞察卡提升到254–260px，AI图标改为22px裸图标，洞察文字统一14px，
小猫图放大并占据更宽的右栏，使左侧每行文字自然变短；有数据、空状态、雷达图与英文状态都不会和
小猫重叠或落到卡片外，430×932下最后一张卡也保持在浮动导航之上。四档截图位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\App-Checks\weekly-readability`，详细资料截图位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\workspace-runs\advanced-profile-readability`，AI截图位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\workspace-runs\ai-composer-only`。

本轮已通过lint、生产构建、15项周报单测、周报四态视觉门禁、详细资料视觉门禁、AI底部布局门禁和
300状态综合皮肤／路由门禁。旧`icons:test`仍会在进入本轮AI页断言之前，因首页胶囊左右边距
15.875px与内部9.5625px不相等而停止；该失败属于既有首页导航几何合同，本轮没有放宽断言，也没有
把它记作通过。

发布：功能源码`525d3eebb05c1341793a01b7bcddd02768d0f218`已推送；ChatGPT Sites沿用原项目发布
v247（version ID `appgprj_6a5de710811c8191af8ce2681358d518~appgver_0e3ff02ee22c81919b8fd8c9d27e9f81`，
deployment `appgdep_6aca0695f1b48191ad41a51fa9ff51d6`，succeeded）。GitHub Pages镜像commit为
`c84879b1a8048c0b5a84bb9ebeb1771eb9f751f2`，workflow `38041971051`成功；203个Pages生成文件
共66,464,911字节，与本地构建逐文件SHA-256一致，`source.json`指向同一功能源码和v247。
发布后门禁以正确v247参数通过58个结果、381项检查和56张截图，确认双站资源同源、四档公开登录门、
`?demo=1`不绕过认证、canonical Supabase项目和零运行时错误。

## 162. 饮食识别按餐次与逐项食物重排（当前版本）

AI对话的饮食结果不再显示“识别结果”标题，也不再把食物名称、每项热量和整餐营养混成一列键值行。
卡片左上角只显示餐具图标和早餐／午餐／晚餐／加餐，日期仅保留在待保存数据中、不在前端重复显示；
右上角为无背景关闭叉，点击
即丢弃本次待确认记录。模型识别出的每一种食物各占一个连续条目：名称与右侧热量严格同一水平线，
下方按四等分显示份量、碳水、蛋白质和脂肪。整张卡与其上方AI回复气泡使用完全相同的宽度合同。
多个食物仍属于同一餐次卡，不拆成互不关联的保存动作；视觉沿用NAVA冰蓝体系，
不复制参考APP的绿色边框、广告或素材。

真实照片结果的克重、文本份量与热量都可逐项编辑；此前仅有“1份/1杯”等文本份量时没有可编辑字段，
现已补齐`items.N.amount`路径并保持原热量和营养来源不变。未知的单项或整餐营养只显示`—`，不会把
`null`误转成`0g`，也不会为排版伪造宏量营养。生产照片分析合同已明确要求每种食物返回碳水、蛋白质、
脂肪及整餐合计。底部“总计”改为热量、碳水、蛋白质、脂肪四行左右对齐，不再使用额外底板；照片
估算、待确认、编辑后更新等说明句全部删除。操作区只保留铅笔和纯文字“确认保存”，确认前仍不写入。

专项门禁实际上传演示照片并产生两种食物，验证餐次、两个食物条目、八个四等分单项指标格、名称／热量
水平对齐、卡片／AI气泡等宽、四个整餐总计行、四个逐项编辑字段、无前端日期、无说明句、无确认图标、
右上角关闭和确认操作，在360×740、375×812、
390×844、430×932四档竖屏均无横向
溢出。`nutrition:confirmation:test`、`structured:test`、lint与生产构建通过，截图和JSON收据位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\workspace-runs\nutrition-confirmation`。功能源码commit为
`3ba1e5de03c6316410748b02ac59aa34707e9b8c`；ChatGPT Sites已发布v246且部署成功，GitHub Pages
最终镜像commit为`a71a3a834e0fdcc412d2d4e5cd346cb22a414aad`、工作流`38038013356`成功。
发布后皮肤／路由门禁通过58个结果、381项检查并生成56张截图，当前完整公开锚点见§2.2。

本轮同时重新核对饮食AI工具链并做一次真实联网探针。文字饮食抽取在`ai-extract-data`中会把模型初稿
送入`runKnowledgeTools`，可调用NAVA常见份量参考与USDA FoodData Central后再做证据校准；真实
`DEMO_KEY`探针成功返回原味酸奶等营养证据，后端18项工具测试、21项AI提示合同和40项结构化确认
合同均通过。生产只读清单显示`ai-extract-data` v28与`diet-extract` v26均为ACTIVE且要求JWT。
但餐照链路当前只把私有图片交给视觉模型，所有条目标记为`vision_estimate`，并未再次调用USDA或
NAVA常见食物参考；因此不能宣称照片结果已经由食物数据库校准。探针还发现酸奶英文查询中的
`whole milk`会让本地模糊匹配额外带出牛奶候选，属于现存检索噪声。此次用户授权覆盖前端发布，
不覆盖Edge Function部署，故未擅自修改或部署这两项后端行为；若后续修复，应为照片结果增加按
食物逐项的数据库校准与来源合并，并把本地匹配改为逐个原始食物查询而不是拼接串子串匹配。

前端最终门禁：lint、生产构建、生产认证合同、2项饮食确认单测、4档饮食实图、9项营养完整性、
18项后端工具、21项AI提示及40项结构化合同均通过。完整`npm run verify`继续在既有退役运动页
脚本寻找`.sports-plan-actions`处失败；失败发生在本轮饮食断言之外，未放宽或伪记为通过。

## 161. 九套完成奖励场景的桌面逐页入口（当前版本）

桌面浏览器右侧预览栏的“完成页”已从单个“微风桌面”入口扩展为代码中实际存在的全部九套场景：
01通用晨间、02专注阅读、03任务／AI、04面部记录、05饮食记录、06运动记录、07睡眠记录、08情绪
记录、09通用夜间。每个入口直接打开生产使用的同一套完成页iframe和对应scene ID；“继续”只关闭预览，
不会写记录或发放积分。右栏保留自身滚动，九个入口在不同桌面宽度下不会挤压手机画布或裁切名称。

场景03此前把英文标题的笔迹时长单独设为10秒，明显慢于其余完成页；现已统一为3.2秒。桌面小猫主图
改为eager、高优先级加载，不再出现背景和接触阴影已经显示、主体仍为空的阶段。专项门禁逐一渲染
九套真实场景，在18种目录化iPhone、320×568、375×667及四个规定视口共24种尺寸下生成216张截图，
并逐张自动检查小猫资源有自然尺寸、角色动画持续、手写完成后停止、按钮可点击、无积分伪展示和无
横向溢出；全部通过。桌面预览栏另在四档桌面与四档移动宽度下通过48个状态检查，确认九个命名入口
均存在、文字完整且栏体可滚动。发布信息在双站完成后补入本节。

## 160. 重复“功能导航”删除与全语音AI链路上线前核验（当前版本）

右上角三点菜单中的“功能导航 / Utilities”入口、整页侧抽屉组件、状态、样式、截图步骤与旧测试引用
已全部删除。待办、商城、首页编辑、新手引导、管理员端和通知仍由首页右侧快捷入口或各自独立路由
承接；管理员入口继续只在服务端权限为真时出现。中英文、360×740、375×812、390×844、
430×932和18种目录化iPhone画布均验证三点菜单不再出现重复入口，独立“今日待办”仍可新增、完成并
进入带预填内容的专注页。

本轮对所有语音位置按“识别→传递→真实模型→可编辑结果”逐项核验，不以按钮或静态import代替可用性：

- 情绪、饮食、运动、睡眠、面部、专注六个记录页均使用同一认证父层语音桥；本地六页真实语音识别
  fixture逐页产生即时可编辑草稿，耗时349–362ms。线上临时真实账号逐类请求canonical
  `journal-assistant`，六类全部返回`deepseek-flash`，并各写入一条仅供验收的模型来源记录；账号和
  关联数据随后由`finally`删除。
- AI对话输入与AI语音通话各自启动真实`startVoiceInput`，识别文本分别进入同一个受认证
  `sendAiMessage`边界；线上文本与voice模式均返回`deepseek-flash`。记录回顾页的语音也复用
  独立听写后再请求AI，不发送原始录音。
- 今日待办语音会把最终转写送入时长估算。线上`ai-chat-reply`确实返回
  `deepseek-flash`，但本次模型没有遵守`DURATION_SECONDS=整数`格式；客户端现有严格解析会拒绝
  该回复并显示“智能兜底估算”，不会把不合约的模型文本伪装成AI结果。此项是受控降级，不记为
  “模型估时格式通过”；若上线要求每次都必须使用模型时长，需要后续新增专用结构化Edge合同并单独授权部署。

生产Supabase只读清单确认`journal-assistant` v3、`ai-chat-reply` v43均为ACTIVE且JWT校验开启。
`build`、生产认证合同、六类语音合同/视觉、菜单四视口、18机型首页入口、管理员、周报、皮肤、待办
时长、朗读与语音端点测试均通过。完整`npm run verify`仍在仓库既有退役运动页脚本寻找
`.sports-plan-actions`时失败；`interaction:test`仍在旧`gender` onboarding步骤失败，均早于本轮相关
断言，未放宽或伪记为通过。

功能提交`7b4b6988b7008b477a0da4557e36e778f0dac811`已推送源仓库并以同一提交发布双站：ChatGPT
Sites为v244（deployment `appgdep_6ac9e310f1dc81918ba6f95779c8e79f`），GitHub Pages镜像提交为
`b5bd673eec2c2083fb6dcb9d5678643535b746f6`，Pages workflow `38033177383`成功。发布后皮肤/认证回归
报告位于`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\skin-v244-regression\report.json`：58个结果、381项检查全部
通过，含双站公开路由、四个规定视口、真实登录边界、资源一致性和零运行时错误。

## 159. 全页面逐张视觉复核、新手引导交互锁与完成页去叠层（当前版本）

本轮不再用用户指出的一张截图代替全局检查。当前连续画布的25个真实路由——首页、记录中心、NAVA
对话、成长任务、我的、个人资料、界面皮肤、账号与安全、Apple健康、Apple Watch、隐私与数据、
我的月历、每日记录、详细资料设置、通知中心、提醒设置、首页组件、今日待办、管理后台、积分商城、
商品分类、商品详情、购物车、积分卡、添加积分卡——已按三套皮肤和四档要求视口全部渲染，形成
25×3×4共300个独立路由状态。390px下75张当前截图逐张组成联系表并人工查看；新手引导、记录完成、
通知九状态、完成动画九场景、周报、相机、组件、待办、商城、管理员等不属于25个路由静态矩阵的
状态另用各自专项逐张检查，证据统一保存在`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns`，不写入源码仓库。

逐张检查发现并修复一个此前断言没有覆盖的真实问题：360×740下周报最后一张洞察卡不能滚动到浮动
导航上方。周报容器现在用自身的底部弹性留白承接浮动导航和安全区；专项门禁会把滚动区推到底后读取
最后卡片与导航的真实边界，若仍被遮挡就失败。首页顶部能量/积分数字自身的矩形底板与阴影已删除，
只保留所属大胶囊；年度足迹月份和星期文字的行高也已校正，避免小字号上下切边。

新手引导现在是严格的单步交互：每一步只允许高亮字段接收指针、键盘、焦点和输入，所有暗区按钮与
字段都使用`inert`和捕获层双重锁定；最后提交按钮只有全部必填步骤完成且当前引导语播完后才解锁，
退出或异常恢复时会逐项还原原控件状态。自动化在每个引导步骤枚举所有可见控件，要求高亮控件可用、
暗区控件全部锁定，并验证最终按钮不会提前开放。

记录完成阶段不再保留空白记录卡/纸张遮住躺卧小猫；小猫对白位置按站立、书写、睡眠状态分别计算，
保存失败提示会移动到睡眠小猫旁。记录完成页补回右上角无背景三点菜单，完成态只提供语言和数据回顾，
不显示不再适用的日期入口。`cold-start:test`、8个中英双语新手引导全流程、`completion:test`、216张
完成场景、36张通知状态、25页×三皮肤×四尺寸的300状态矩阵、个人资料、换肤、商城、相机、首页
组件、待办、管理员、菜单、月历与周报专项，以及`lint`、生产`build`、生产认证合同均已通过。

完整`npm run verify`仍会停在仓库既有的退役记录模块视觉脚本：它寻找当前架构已不再渲染的
`.sports-plan-actions`；旧`interaction:test`也仍期待已替换的`gender` onboarding步骤。这两项没有
被改断言或伪记为通过；本轮使用当前App实际路由与独立沉浸式记录流程的专项门禁完成覆盖。发布信息
如下：功能源码`81f05c93cc06e10acd9890ae257de40c5df765ab`已干净推送；ChatGPT Sites沿用既有
公开项目并成功发布v243（version
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_2e18669eae188191995bbe0766a6fe48`，
deployment`appgdep_6ac963d1c22881919a84eccc7d9d376a`）。GitHub Pages镜像提交
`d11c75dbadf57b3b7597a0b39d4eae8edcd29cb0`，Pages工作流`37996936191`成功。Pages的204个生成
文件共66,465,260字节，与镜像逐文件SHA-256一致；另有`source.json`，因此镜像共205个文件并指向
v243和上述源码。发布后`skins:deployment:audit`通过58个结果、381项检查和56张截图，双站公开登录
边界、canonical Supabase项目、版本/资源与四档视口均已核验，收据位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\skin-v243-regression\report.json`。Sites官方源同步已推送同一
源码；Windows Bash打包器仍不能解析盘符路径，随后用系统tar归档同一构建产物，Sites验收为310个
文件。

## 158. 详细资料下拉浮层几何与遮挡修复（当前版本）

详细资料页四张磨砂分组卡各自使用`backdrop-filter`，因此都会建立独立堆叠上下文。旧实现只把下拉
菜单的`z-index`设在第一张卡内部，没有抬高这张卡本身；展开年龄阶段时，后面的“节律与生活方式”
卡会绘制在菜单上方，导致菜单下半截被遮住。§157的门禁只读取颜色指纹、数量与横向溢出，没有
检查`elementFromPoint`实际命中、选项可达性或箭头，因而此前所谓“逐层”并没有覆盖这个视觉错误。

现在任一自绘下拉展开时，所在分组卡整体抬到其他分组卡之上；浮层采用不透出后方文字的实底皮肤面，
并依据触发器上下可用空间自动向下或向上展开，保证菜单留在当前视口内。四个触发器统一增加右侧呼吸
空间明确的箭头，展开时旋转，`prefers-reduced-motion`下不播放过渡；点击外部或Esc均关闭，Esc将焦点
归还触发器。未改字段、枚举、保存服务、数据库或认证合同。

`skins:visual`现对三套皮肤×四个要求视口中的四个下拉逐一实际展开：检查箭头存在、右侧内距和垂直
居中，菜单三处采样点都真实命中该菜单而非后续卡片，所在卡层级高于其余卡，菜单上下边界留在视口，
最后一个选项可滚到、可点击且回写触发器，并验证Esc关闭。该门禁会直接复现并拒绝本次截图中的遮挡。
`lint`、生产`build`、`skins:test` 9/9、`profile:visual`、`skins:visual`和25页×三皮肤×四尺寸的
`integrated-shell:visual` 300状态已通过。`menus:visual`一次运行被与本改动无关的完成庆祝层拦截月历
三点按钮，未把该次运行记为通过，也未为此放宽断言。

发布：功能源码`bacedc1a73a1b93d888e8b7149412443cbb3589e`已干净推送。ChatGPT Sites沿用
既有公开项目并成功发布v242（version
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_38ec1ed9c6748191b0ab15410eae54e5`，
deployment`appgdep_6ac9452f0a808191844d3e67978e4468`）。GitHub Pages镜像提交
`224adb209f482a26d5ad0b1d130c81a624cb18cc`，Pages工作流`37983176645`成功。两站来自同一功能源码；
Pages专用产物的205个文件与镜像逐文件SHA-256一致（66,461,790字节），`source.json`指向v242和上述
源码。发布后`skins:deployment:audit`通过：58个结果、381项检查、56张截图；双站公开登录边界、
canonical Supabase项目、版本/资源和四档视口均已核验，收据位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\skin-v242-regression\report.json`。Sites官方工作流已推送同一源码；
Windows Bash打包器仍不能解析盘符路径，随后以系统tar归档同一构建产物，Sites验收为310个文件。

## 157. 详细资料设置全层级换肤与逐层颜色门禁（当前版本）

“详细资料设置”此前只让普通`input`和`textarea`命中全局皮肤规则；页面自身仍用固定冰蓝背景，四个
资料分组、自绘下拉触发器和浮层、饮食标签、开关、图标底板、保存按钮、头像选择弹窗及加载骨架也
各自保留固定冰蓝/青色，因此切换星河暮紫或晴空微澜后出现同页混色。现在这些层全部消费统一皮肤
令牌：画布、标题和返回操作、身份卡、头像、四个资料分组、说明与标签文字、字段、占位符、聚焦态、
下拉选中态、标签默认/选中态、开关默认/开启态、保存反馈和按钮均随皮肤切换。

四个资料分组不是重复使用一张近白卡，而是分别取当前皮肤的身份/生活方式/目标压力/数据偏好浅色
模块面；同一皮肤内保持可区分层次，跨三套皮肤又各有独立色相。头像选择弹窗的面板、关闭操作和
拍照/相册按钮，以及详细资料加载骨架，也继承当前皮肤，不再在交互或加载时退回固定冰蓝。

`skins:visual`新增真正的逐层计算样式门禁：在360×740、375×812、390×844、430×932和三套皮肤
共12个组合中，分别读取页面、标题、返回键、身份卡、头像、四张分组卡、四个图标底板、三类字段、
下拉浮层与选中项、标签两态、开关行与控制器、保存按钮和头像弹窗的实际背景/描边/文字色；要求四张
模块面在每套皮肤中互不重复、三类字段严格同合同、浮层与字段有层级差、标签两态可区分，且三套皮肤
的完整颜色指纹不同。390×844留存每套皮肤的主页面和头像弹窗截图。`lint`、`build`、`skins:test`
9/9、`skins:visual`、`profile:visual`及25页×三皮肤×四尺寸的`integrated-shell` 300状态全部通过。

发布：功能源码`112fa823ea842d3167ef9756b5963f3ee0ad0824`已干净推送。ChatGPT Sites沿用
既有公开项目并成功发布v241（version
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_6031e7aa052c8191bc25f6acbfbdca05`，
deployment`appgdep_6ac93ba1e70c8191995565c30b66aa7b`）。GitHub Pages镜像提交
`478385acd22a0540778ea5d0d509b9f728c8cffd`，Pages工作流`37978372797`成功。两站来自同一源码提交；
Pages的205个生成文件与本地产物逐文件SHA-256一致（66,460,674字节），`source.json`指向v241和上述
源码。发布后`skins:deployment:audit`通过：58个结果、381项检查、56张截图；双站公开登录边界、
canonical Supabase项目、版本/资源和四档视口均已核验，收据位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\skin-v241-regression\report.json`。Sites官方工作流完成源码校验和
源推送；Windows Bash打包器仍不能解析盘符路径，继续使用系统tar归档同一构建产物，Sites验证归档
含310个文件。

## 156. 个人资料扩展、自绘选择器与“我的”标题精确统一（当前版本）

个人资料页不再显示“BMI参考”或数值卡。身高和体重继续作为真实源字段保存；报告或后台服务需要BMI时
按两项源数据即时派生，不新增可被误认为诊断结论的持久化BMI字段。页面现为九条单列资料：昵称、
身高、体重、年龄阶段、职业、MBTI、每日睡眠时长、每周运动和目标。其中MBTI提供16种类型，新增项
直接复用`profiles.mbti`、`sleep_schedule`和`exercise_frequency`，未新增数据库迁移或后端写入旁路。

年龄、职业、MBTI、睡眠和运动不再使用浏览器原生`select`。五项共用应用内自绘选择器：触发器与输入框
同宽同高，箭头距右边14–22px；列表与字段等宽、使用当前皮肤表面/强调色、圆角和磨砂阴影，长选项在
内部无滚动条滚动，靠下字段向上展开。支持点外关闭、Escape关闭、listbox语义、选中标记和减少动态
效果偏好。390×844与430×932保持一屏完整，360×740与375×812允许自然滚动但不显示滚动条。

“我的”页的账号、记录足迹和快捷入口标题字号/图标尺寸改用同一组基于视口高度的变量，避免季度卡
自身container query令中间标题被算成不同字号；三组标题统一字重760。账号标题与头像内容之间保留
8–14px明确呼吸间距。专项门禁要求三组字号和图标尺寸差不超过0.25px，并覆盖四档视口、九条资料、
五个选择器、上下展开、箭头内距、保存后重进页面仍保留MBTI/运动值，以及三套皮肤中的列表表面。
`profile:visual`、`skins:test` 9/9、`skins:visual`、`lint`、`build`、生产认证合同及25页×三皮肤×
四档视口的`integrated-shell` 300状态全部通过。

发布：功能源码`6d08744c1e7cc3693da521bc1eb5c4dcbb9039a1`已干净推送。ChatGPT Sites沿用
既有公开项目并成功发布v240（version
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_c03ad0d5a9748191805e54fb921ab1cf`，
deployment`appgdep_6ac934d9af5481919d6df6d54e302344`）。GitHub Pages镜像提交
`822b46270c01093a4b96898e77233faf1f5394c3`，Pages工作流`37974990200`成功。两站来自同一源码提交；
Pages的205个生成文件与本地Pages产物逐文件SHA-256一致（66,456,617字节），`source.json`指向
v240及上述源码。发布后`skins:deployment:audit`通过：58个结果、381项检查、56张截图；两站公开
登录边界、canonical Supabase项目、版本/资源和四档视口均已核验，收据位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\skin-v240-regression\report.json`。Sites官方工作流已完成源码
校验与源推送；其Windows Bash打包器仍不能解析盘符路径，因此按既有恢复方案用系统tar归档同一
构建产物，Sites验证归档含310个文件。

## 155. 管理员与积分商城全层级换肤、底部中心入口去重层（当前版本）

管理员端此前在三套皮肤之外自行绘制固定冰蓝页面底、近白功能卡和固定蓝色图标面，因此切换到
`星河暮紫`或`晴空微澜`时只有少数强调图标变化。现在管理员首页、商品管理、商品编辑、通知发布、
最近发布、管理员权限、空状态和确认弹窗统一继承页面背景、模块面、字段面、描边、文字、强调色与
按钮令牌。首页三个功能入口保留独立色块方向，并以稳定的`data-admin-action`标识防止以后退回三张
同色占位卡。

同轮审查发现积分商城也存在固定页面底和固定白色商品/购物车模块。商城首页、分类、详情、购物车、
积分卡和添加积分卡现均继承皮肤画布；英雄模块、分类模块、搜索字段、商品卡、详情卡、购物车、结算
条、积分卡摘要及结算完成体验分别使用当前皮肤的模块、表面、字段和操作令牌。商品照片和积分卡原始
设计图保留自身内容色，不被皮肤滤镜破坏。

底部导航的中间AI入口现在只有`.ai-nav-orb`一个可见圆。外层`.ai-nav-button`在选中与未选中状态下
均为透明、无边框、无阴影且无模糊；`::before`、`::after`选中光环与`.ai-nav-glow`全部禁用。五按钮
共享的磨砂长胶囊继续保留，但外层全宽导航板在三套皮肤中都完全透明，不再在圆或胶囊下方叠第二层。

验证：管理员专项在四档视口与三套皮肤检查首页、商品、通知、权限、编辑器和弹窗，共27个设备/
皮肤组；`integrated-shell`扩展为25页×三皮肤×四档视口共300个路由状态，逐页断言外层导航透明、
单圆中心入口、无伪元素/发光层、五圆圆心共线、相邻净距一致、无横向溢出且无可见滚动条。
`npm run skins:test` 9/9、`npm run skins:visual`、`npm run lint`、`npm run build`与
`npm run auth:verify:production`通过。完整`npm run verify`仍在既有且与本轮无关的
`external-preview:visual`停止：记录iframe进入“记录未能加载，请重试”，随后找不到
`.sports-plan-actions`；本轮专项和300状态换肤门禁均独立完整通过。

发布：功能源码`ecd3e43c6b1b72a0fd7b0da1feb9996d74e9bb4c`已干净推送。ChatGPT Sites
沿用既有项目并发布公开v239成功（version
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_e0a25119e3008191a4d393e9a91157ea`，
deployment`appgdep_6ac92563522c8191b761bff3d086fdc8`）。GitHub Pages镜像提交
`2509d7811b4f54e3667911760f892da510bd8a56`，Pages工作流`37967499714`成功。两站来自同一
源码提交；Pages的205个生成文件与本地Pages产物逐文件SHA-256一致（66,450,971字节），
`source.json`指向v239及上述源码。发布后`skins:deployment:audit`通过：58个结果、381项检查、
56张截图；两站公开登录边界、版本/资源和四档视口均已核验，收据位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\skin-v239-regression\report.json`。

## 154. 备用联系方式OTP与首页同构浮动导航（当前版本）

账号与安全页的备用邮箱和备用手机号不再允许直接写入用户元数据。两个居中弹窗均包含联系方式、
验证码和“验证并保存”：邮箱使用8位验证码，手机号使用6位短信验证码；联系方式发生变化后，之前
发送的验证码立即失效，只有当前联系方式对应的验证码校验成功后，Edge Function才能由服务端写入
当前登录用户的`backup_email`或`backup_phone`。前端旧的`updateBackupContacts`直接写入旁路已经
删除。验证码只保存HMAC摘要，10分钟过期、60秒冷却、最多错误5次，并具备用户、目标和IP小时限流。

用户已于2026-10-09明确授权本项后端操作。迁移`202610090001_security_contact_otp.sql`已通过
独立临时迁移清单选择性应用到canonical Supabase；dry-run与应用后历史均确认旧的
`202609270001_journal_growth_rewards.sql`仍未应用。现有NAVA Auth SMTP配置在不显示凭据的情况下
复制为六个Edge secrets，`security-contact-otp`已部署为ACTIVE v1并启用JWT验证；未登录POST实测
返回401。真实邮箱/短信送达仍需要用户使用自己可接收的地址完成一次端到端验收，不得仅凭模拟测试
声称送达成功。

25个常规页面的底部导航继续复用首页同一个五按钮DOM。本轮把非首页的几何也改为首页合同：中心AI
入口直径为`clamp(86px, 23.2cqw, 100px)`，四个侧钮为`clamp(44px, 11.3cqw, 49px)`，五个圆心和
磨砂胶囊水平中心线重合，相邻圆的边缘净距一致。整页底部托盘彻底透明，只由内部70px磨砂胶囊绘制；
滚动内容通过内部bottom padding预留可达空间，不再用`margin-bottom`截断画布，因此Apple健康等末行
可以滚到导航上方且页面背景始终连续。

验证：`npm run profile:visual`覆盖备用邮箱/手机号“未发送、已发送、正确长度验证码”状态和四档视口；
`npm run integrated-shell:visual`覆盖25页×4尺寸，逐页比较首页与非首页的中心/侧钮直径、圆心共线、
边缘净距、胶囊中心线、连续滚动画布和透明外层。后端源码由`backend:verify`、`backend:typecheck`与
`backend:test`检查；生产迁移、函数ACTIVE/JWT状态和未登录401边界已验证，真实送达仍待人工验收。

发布：功能与后端源码提交`d3d5d7a`、部署记录提交`d7ac2f23f76e63fb0462ddeb80f943b86eee0cba`
均已推送。ChatGPT Sites **v238**
（`appgprj_6a5de710811c8191af8ce2681358d518~appgver_7e4efd1d9ccc81919ed07c1ce65caa6b`，
部署`appgdep_6ac8e7846bb481919cb1b5df5d25eea9`）与GitHub Pages镜像提交
`db63f2d751a8bb74987557473624ff3ec7c27508`、工作流`37935284095`均已成功发布。Pages的205个生成
文件共66,441,157字节，复制前后逐文件SHA-256一致；`source.json`指向v238和`d7ac2f2`。发布后门禁
通过58项结果、381项检查与56张截图，证据位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/skin-v238-regression`。Sites官方工作流完成源码校验、构建和源
推送；其Windows Bash打包器仍无法解析盘符路径，按既有恢复方案用系统tar归档同一构建产物并由
Sites验证为309文件。

## 153. 常规页面紧凑顶栏与“我的”模块标题节奏（当前版本）

25个连续画布页面共享新的紧凑顶部合同：外层导航高度使用`clamp(48px, 6dvh, 52px)`，40px返回与
更多操作触点保持完整；首模块顶部间隔使用`clamp(5px, .8dvh, 7px)`。由页面内部拥有的日历、通知、
提醒、组件编辑、待办、管理员和积分商城顶栏使用`clamp(42px, 5.5dvh, 50px)`及4–7px后间距。
安全区本身不压缩，避免侵占灵动岛和系统状态栏；压缩对象只限标题栏额外上下留白。

“我的”根页的账号、记录足迹、快捷入口三组模块标题统一使用19–21px标题、20–22px线性图标、8–18px
视觉顶部内距。账号卡顶部内距改为9–11px；记录足迹卡顶部内距改为6–8px，季度箭头保持无底并使用
38px触点；快捷入口标题行保持42–46px。快捷入口标题下方分隔线已移除，各入口行之间的细分隔线继续
保留。加载骨架继承同一组变量，模块数量和高度仍与真实页面逐项匹配。

验证：`npm run profile:visual`覆盖360×740、375×812、390×844、430×932，断言三组标题字号、图标
尺寸、顶部内距、标题下无分隔线且入口行分隔仍存在；`npm run integrated-shell:visual`覆盖25页×4尺寸
共100个路由状态，断言全局/局部顶栏高度、首模块间距、连续背景、无滚动条和底部导航几何；
`npm run skins:visual`覆盖三套皮肤，`npm run lint`与`npm run build`通过。人工复核360、390、430三档
“我的”截图，顶部标题与首卡间距显著收拢，三组模块标题节奏一致且无文字截断。

发布：源码提交`93d6f756e298525810641ba7740ff296d07af67f`已推送；ChatGPT Sites v237
（`appgprj_6a5de710811c8191af8ce2681358d518~appgver_3eaceaa6d2a48191814123e586383f2b`，
部署`appgdep_6ac8d22194b481919394f96d44ab47eb`）与GitHub Pages镜像提交
`26f3f0dba96fa55ff016bb0b232289b1659e2474`、工作流`37925082600`均已成功发布。双站皮肤发布门禁
通过：58项结果、381项检查、56张截图。

## 152. 账号安全弹窗居中与未接通入口禁用（当前版本）

账号与安全页的修改密码、备用邮箱和备用手机号继续调用真实已实现能力，但弹窗从底部抽屉改为手机
画布正中心。每个弹窗顶部统一为“业务图标＋标题”和右上角裸露关闭键；两侧中心线严格水平对齐，
关闭键保留38px触点但不绘制底色、边框或阴影。修改密码只保留新密码、再次输入和保存；备用邮箱、
备用手机号各只保留对应输入框和保存。旧“保存后会写入……”等说明段落全部移除，只有真实校验失败
时才显示错误文本。

找回密码、关联微信、关联QQ和APP手势密码当前没有完整生产能力，因此入口保留在列表中但使用原生
disabled状态，点击不会打开任何“尚未启用”或跳转说明弹窗。密码不能从Supabase或任何正常认证系统
读取并展示明文；后续找回能力必须复用当前认证合同的邮箱8位验证码或手机号6位验证码，并让用户设置
新密码，而不是显示旧密码。本轮不改登录页既有找回流程、不部署认证后端，也不伪造验证码或绑定成功。

验证：`npm run profile:visual`与`npm run skins:visual`在360×740、375×812、390×844、430×932
四档视口及三套皮肤通过；门禁断言弹窗相对手机画布水平/垂直居中、标题与关闭键中心线偏差不超过1px、
关闭键完全透明无边框、三个可用入口字段正确、四个未接通入口均disabled且不能产生弹窗。
`npm run skins:test` 8/8、`npm run lint`、`npm run build`与`npm run auth:verify:production`通过。
全量`npm run verify`仍在无关的`external-preview:visual`因记录iframe返回“记录未能加载，请重试”而
停止；本次账号安全专项门禁已完整通过，未修改记录iframe。

发布：源码提交`93cc74f8f26ec52a4820104af899c36e12a5b962`已推送；ChatGPT Sites v236
（`appgprj_6a5de710811c8191af8ce2681358d518~appgver_0c33aecc98148191a17c6343e137beee`，
部署`appgdep_6ac8ccc86aec81919503c7d9b493e974`）与GitHub Pages镜像提交
`75159f30a5adbfb74744ca4543ceb573cac7ed30`均已成功发布。双站皮肤发布门禁通过：58项结果、
381项检查、56张截图。

## 151. 设备连接与账号安全的内部去叠层（当前版本）

Apple健康与Apple Watch保留页面连续背景和最外层模块面，但中央设备舞台不再绘制第二块矩形底、
边框、阴影或模糊层。中央操作仍是唯一有实体底色的圆形按钮，两个同心圆仅作为圆形状态动画；
下方三行状态直接排在模块面上，状态容器、每一行以及伪元素都没有底色、边框或分割线。

账号与安全同样只保留最外层模块面。页面顶栏已经显示“账号与安全”，因此模块内部不再重复图标加同名
标题，账号头像、当前用户名与入住天数改为放大的模块主信息。七个入口继续一行一个、同宽纵向排列，
但列表容器和每个入口都取消独立底色、圆角框、边框、阴影和行间分割线，仅以一致的垂直留白组织
图标、标题、说明和裸露右箭头；旧“备用联系方式仅作为安全联系资料……”默认尾注完全移除，只有真实
操作结果需要反馈时才临时显示反馈。三套皮肤只能替换页面、模块与强调色，不能再通过皮肤覆盖给上述
内部结构恢复卡片底或分割线。

验证：`npm run profile:visual`和`npm run skins:visual`在360×740、375×812、390×844、430×932
四档视口通过；新增门禁直接读取computed style，要求设备舞台、状态组、状态行、账号列表和七个入口
全部透明、无边框、无阴影，并要求中央实体面保持正圆。`npm run skins:test` 8/8、`npm run lint`、
`npm run build`与`npm run auth:verify:production`通过。`npm run verify`运行到无关的
`external-preview:visual`时连续两次因记录iframe返回“记录未能加载，请重试”而停止；本次改动涉及的
专页与皮肤门禁均已独立完整通过，没有改动记录iframe、认证、数据库、Edge Function或生产数据。

最终功能源码提交`8a79c0abb73c7f98935c17eb92137ec13c5624f7`已推送，并由同一提交生成双站。
ChatGPT Sites **v235**版本
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_c97d5311a64881919220e6bc7b226e76`，部署
`appgdep_6ac8c574905c8191a5cf7c375a8cbded` succeeded；制品含309文件。GitHub Pages镜像提交
`2385c4aa2ecea459493fc719eb3cf227a18f9ba8`，workflow `37919641079` success；204个生成文件
复制前后SHA-256一致，`source.json`指向v235、上述功能提交和Sites版本。发布后门禁通过58/58结果、
381/381检查与56张截图，证据位于`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/skin-v235-regression`。Sites官方
工作流完成源码校验和源推送；Windows Bash打包器仍无法解析盘符路径，按既有恢复方案用系统tar归档
同一构建产物并由Sites验证为309文件。

## 150. 二十五个常规页面的连续画布与浮动导航（当前版本）

常规APP页面不再把状态栏、标题栏、内容区和底部导航分别画成横向矩形。页面根节点现在先把当前路由
归入25个明确的视觉模板，再由同一连续画布从安全区铺到Home Indicator；全局顶栏与首页子页自有顶栏
均取消独立底色、下边线、阴影和模糊托盘，右上角图标以及记录足迹的季度左右箭头继续保持无底。
底部导航取消贴边的整页矩形，改为悬浮圆角磨砂长条承托五个触点；五个圆心与长条水平中心线严格
重合，中间入口只放大直径、不再上移，四段相邻圆边缘净距保持相等。因此内容与导航之间没有硬横向
分界，同时五个操作仍由同一个轻盈底座承接。

纳入合同的页面为：首页、记录中心、NAVA对话、成长任务、我的；个人资料、界面皮肤、账号与安全、
Apple健康、Apple Watch、隐私与数据；我的月历、每日记录、身体档案、通知中心、提醒设置、首页组件、
今日待办、管理后台；积分商城、商品分类、商品详情、购物车、积分卡、添加积分卡。动态日期、分类和商品
ID按页面模板计数，不重复扩大数量。首次登录、记录编辑、专注沉浸与完成动画继续使用各自沉浸式画布，
不会被常规页面外壳误覆盖。

三套皮肤共用同一空间合同；`冰川晨雾`、`星河暮紫`和`晴空微澜`仍保留各自的页面渐变、卡片层次与
按钮配色，但顶栏和底栏不再重新叠加另一条渐变。路由根节点增加可审计的`data-shell-page`标识，
`integratedShellPage`集中维护25个模板，避免以后新增视图时靠宽泛选择器误伤沉浸式页面。

验证：25页合同单测3/3、导航单测11/11、皮肤单测8/8、`npm run lint`、`npm run build`、
`npm run auth:verify:production`、`npm run profile:visual`、`npm run skins:visual`以及
`npm run integrated-shell:visual`通过。新增总门禁在360×740、375×812、390×844、430×932四档
视口逐页检查100个路由状态，验证无横向溢出、无可见滚动条、顶栏/局部导航/底栏容器无独立背景和阴影；
底栏伪元素另行断言为左右内收、圆角、24px模糊的悬浮胶囊，且高度不超过74px；五个按钮还必须通过
圆心共线、圆心与胶囊中心线重合、四段边缘净距相等三项几何门禁，避免回退为整页矩形或错位排布；
25张390×844逐页截图与JSON报告位于`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/workspace-runs/integrated-shell`。

功能源码提交`dcfc8df1690ff8ee4025f6c7092ab6a20ac725a9`已推送，并由同一提交生成双站。
ChatGPT Sites **v233**版本
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_33ffa8fc867c8191b9d2aaa3563093c9`，部署
`appgdep_6ac8b4e373c08191a506c4185078bb19` succeeded；制品含309文件。GitHub Pages镜像提交
`9914b040780139caf87417d891e123ec361d54ad`，workflow `37912242113` success；204个生成文件复制前后
SHA-256一致，`source.json`指向v233、上述功能提交和Sites版本。发布后门禁通过58/58结果、381/381
检查与56张截图，证据位于`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/skin-v233-regression`。Sites官方工作流
完成源码校验、构建和源推送；Windows Bash打包器仍无法解析盘符路径，按既有恢复方案用系统tar归档
同一构建产物并由Sites验证为309文件。没有数据库迁移、Edge Function部署、生产数据写入、密钥或
访问策略变更。

## 149. 皮肤选择页顶栏同步换色与三套独立候选色板（当前版本）

`我的 → 界面皮肤`不再只让选中框与左侧小预览变色。选中`星河暮紫`后，安全区和标题栏同步切换为
浅紫、柔蓝、青雾渐变，页面主容器也继承暮紫表面；选中`晴空微澜`后，标题栏与主容器同步使用
雾蓝、青绿、淡紫层次。切回`冰川晨雾`则恢复原版冰蓝系统，解决了选中暮紫后顶部仍像原版浅蓝的
视觉误判。

三张候选卡现在始终独立展示自己的色系，而不再全部使用同一块白蓝底：每张卡的整块背景、描边、
左侧预览和顶部三枚色块分别对应冰蓝、暮紫与晴空配色。候选色板与当前已选皮肤解耦，因此无论
页面当前是哪套皮肤，用户都能在一屏内真实比较三套颜色分布。紧凑右上角菜单继续保留原有结构，
共用同一皮肤状态和持久化逻辑。

验证：`npm run skins:test` 8/8、`npm run lint`、`npm run build`、
`npm run auth:verify:production`、`npm run profile:visual`与`npm run skins:visual`通过；四档视口为
360×740、375×812、390×844、430×932。跨浏览器门禁在Chromium、Firefox、WebKit完成168个
状态、1080项检查与168张截图；专项证据位于`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/workspace-runs/app-skins`和
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/skin-cross-browser-quality`。Figma两组参考稿的四张单屏裁图位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/skin-figma-reference`，裁图仅放大用户提供的原始总览，不重绘。

功能源码提交`bd562f73a2fede9985ad44c006f9a9dedb3ae8a1`已推送，并由同一提交生成双站。
ChatGPT Sites **v230**版本
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_dfa978320b9481918c19bcdd459fdf6a`，部署
`appgdep_6ac871d55c5881918c8f8f8ec431bee2` succeeded；制品含309文件。GitHub Pages镜像提交
`b81090a6a315ee4fc8ac24439bd1a805826c0906`，workflow `37885670829` success；204个生成文件复制前后
SHA-256一致，`source.json`指向v230、上述功能提交和Sites版本。发布后门禁通过58/58结果、381/381
检查与56张截图；没有数据库迁移、Edge Function部署、生产数据写入、密钥或访问策略变更。

## 148. 三套皮肤的全层级Figma配色与浅色中心入口

`星河暮紫`与`晴空微澜`不再只替换手机画布背景和少量强调色。重新按Figma移动端并排稿
`NAVA Mobile · Style F Bold Violet / 19 States`与`NAVA Mobile · Key Screens / V1.8`逐层核对后，
皮肤合同现覆盖页面背景、状态/标题栏、普通模块卡、记录模块卡、输入面、列表行、弹层、侧边抽屉、
月历/季度热力格、加载骨架、底部玻璃导航、导航小按钮和中心AI入口。`我的`页账号、记录足迹、快捷
入口，以及记录中心六类模块卡不再共享同一块纯色；睡眠、运动、情绪、专注、饮食、面部分别继承
本皮肤内的浅紫、浅蓝、浅青和雾白层次。记录iframe继续只接收无敏感信息的皮肤与模块ID，但其
页面背景、内容卡、输入框、主按钮和底栏也与宿主同步换色。

配色保留两组Figma的结构关系而不是把整页刷成主色：`星河暮紫`使用安静浅底承托紫/蓝/青模块，
`晴空微澜`使用雾蓝白底与青绿操作层，并保留淡紫辅助面。按用户反馈，两套新增皮肤的底部中心
AI入口均从旧深紫/深蓝实心球改为同色系浅渐变，图标改用深色滤镜；饮食页旧深蓝渐变尾色也降低
明度对比，避免局部压黑。原版`冰川晨雾`不受这些覆盖影响，三套皮肤继续共用同一DOM、路由、
数据和功能。

验证：`npm run skins:test` 8/8、`npm run lint`、`npm run build`、
`npm run auth:verify:production`、`npm run profile:visual`与`npm run skins:visual`通过；四档视口为
360×740、375×812、390×844、430×932。`npm run skins:cross-browser:gate`在Chromium、Firefox、
WebKit完成168个状态、1080项检查与168张截图，覆盖两套新增皮肤×六类记录×四档尺寸和双站公开
边界；证据位于`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/skin-cross-browser-quality`。门禁首次运行仍从旧
`我的`首页寻找`.profile-skin-card`而全量超时，脚本改为当前真实`tab=profile&view=skin`子页后完整
重跑通过。专项截图位于`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/workspace-runs/app-skins`。

功能源码提交`9b34aab1a02f9b254b7de5d89a6007898349aafd`已推送，并由同一提交生成双站。
ChatGPT Sites **v229**版本
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_339f0112a29c8191b2fe7cc449056359`，部署
`appgdep_6ac868af00e08191b39de1edb032aa46` succeeded；Sites制品含309文件。GitHub Pages镜像提交
`a06ef6813d7e24f917aa7ee8ed784a1629ea6a9d`，workflow `37882738199` success；204个生成文件
复制前后SHA-256一致，`source.json`指向v229、上述功能提交和Sites版本。发布后门禁通过58/58结果、
381/381检查与56张截图，覆盖双站登录边界、公开demo拒绝、三套皮肤、六类记录、四档尺寸、活动
资源与Pages发布凭据；证据位于`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/skin-v229-regression`。审计合同同步
更新为新的浅蓝饮食渐变和v5记录皮肤资源版本，防止以后错误恢复旧深蓝。Sites官方工作流完成源码
校验和推送；Windows Bash打包器仍无法解析盘符路径，按既有恢复方案用系统tar归档同一构建产物。
没有数据库迁移、Edge Function部署、生产数据写入、密钥或访问策略变更。

## 147. 首次登录可选授权的可见状态与均衡说明排版（当前版本）

“这些小事，由你来决定”授权页继续保持健康记录与AI个性化两项独立、默认false的合同，但未选中态
不再把右侧选择标记完全隐藏。每张卡始终显示带清晰描边的空心圆；点击后才变为蓝色勾选圆，整卡
仍保留`role=checkbox`与`aria-checked`，没有将可选授权改为必选或默认授权。

卡片内部改为标题行和说明行的稳定网格：图标、手写标题、选择控件处于同一行，说明文字使用均衡
换行并占用标题至卡片右侧的完整宽度，避免第二行只剩少数字符。专项视觉测试同时读取真实文本行宽，
拒绝孤行比例低于45%的排版，并检查未选中控件的不透明度、描边和触控卡片状态。360×740、375×812、
390×844、430×932四档视口的中英文共8个授权页状态通过；证据位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/workspace-runs/cold-start/original-permissions-*.png`。

功能源码提交`4b2ba52b140dbb35116246cb83843765395dee67`已推送，并由同一提交生成双站。
ChatGPT Sites **v228**版本
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_67cf00c964c88191b6ed89f00bab2609`，部署
`appgdep_6ac73eb5efe88191b5807ccb12422397` succeeded；Sites制品含310文件。GitHub Pages镜像提交
`b5b3a575f8e69d8d27c81679bdb8da5bea1fab87`，workflow `37740941885` success；204个当前生成文件
复制前后SHA-256一致，`source.json`指向v228及上述功能提交。双站公开`journal/onboarding.html`
均返回200并包含均衡换行、可见未选中圆和三列标题布局；生产认证合同继续使用canonical Supabase
`wxteapvwagvhhtrjrbim`且公开demo绕过关闭。Sites官方工作流完成源码校验与推送；其Windows Bash
打包器仍无法解析盘符反斜杠，沿用已验证的Windows tar归档恢复，没有修改源文件或跳过制品检查。

## 146. 月历与“我的”加载骨架逐模块同构及季度星期对齐（当前版本）

“我的月历”加载页不再使用只有一条标题与矮小方格带的旧季度占位。骨架现在与真实页面共享同一组
月历卡、季度卡布局类：顶部概览、月份切换、星期标题、当月4/5/6周网格，以及季度标题、月份、
纵向星期、14周方格和图例全部保留。加载前后的三块高度逐块比较，误差上限为2px；360×740、
375×812、390×844、430×932和额外360×900均保持在一屏内且不与底部导航重叠。季度卡左侧
“一二三四五六日”改为左对齐，与“季度打卡”标题左侧图标处于同一视觉基线，骨架采用相同位置。

加载页全量审查同时发现“我的”总览仍使用旧的“个人资料表单＋两张设备卡”骨架。该骨架已重做为
当前真实结构的账号卡、季度足迹卡和七行快捷入口卡；四档手机尺寸均逐模块比较真实页与骨架高度，
误差上限为3px。加载审查脚本新增`--skeleton-only`，会独立遍历22种加载状态与四档尺寸，共88个
状态；完成页浮层会先关闭，避免截图把遮罩误当成加载页。全量审查未发现其他同等级的旧结构或
横向溢出。

验证：`npm run lint`、`npm run build`、`npm run auth:verify:production`、`npm run calendar:visual`、
`npm run profile:visual`以及`npm run screenshots -- --skeleton-only`通过。证据分别位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/App-Checks/calendar-readability`、`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/workspace-runs/profile-hub`
和`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/loading-skeleton-audit-v2`。完整`npm run verify`的前置单元测试、
媒体反馈视觉测试和相机布局测试通过，随后仍在与本轮无关的旧`external-preview:visual`脚本停止：
记录页返回了加载失败提示，脚本继续从父页面查找`.sports-plan-actions`。本轮未修改该业务边界，也未
把完整验证记为通过。

功能源码提交`d27fc7df6191002243f08d6164193e6987ba5609`已推送，并由同一提交生成双站。
ChatGPT Sites **v227**版本
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_34b03a2d21dc8191a08b89ebba3b10e2`，部署
`appgdep_6ac73320b5348191a138a49c7995b518` succeeded；Sites制品含310文件。GitHub Pages镜像提交
`de071bc4b179100325e763b3ecd77ee404a6e884`，workflow `37736133055` success；`source.json`指向
v227、上述功能提交和Sites版本。Sites官方工作流完成源码推送；Windows Bash打包器仍不能解析
`Q:`路径，因此使用项目规定的`Q:/NAVA-Workspace/NAVA-App/Build/Sites/Packages`独立暂存目录与系统
`tar.exe`打包同一构建产物。没有数据库迁移、Edge Function部署、生产数据写入或访问策略变更。

发布后以`NAVA_RELEASE=v227`和`NAVA_RELEASE_COMMIT=d27fc7df6191002243f08d6164193e6987ba5609`
运行皮肤部署门禁通过：58/58结果、381/381检查、56张截图，覆盖双站公开登录边界、公开demo拒绝、
三套皮肤、六类记录模块、四档尺寸、活动资源状态、关键资源哈希和Pages发布凭据；证据位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/skin-v227-regression`。首次运行误用了未被脚本读取的
`NAVA_SOURCE_COMMIT`，因此仅发布凭据检查拿默认旧SHA失败；以正确变量完整重跑后全部通过。

## 145. 个人资料单列紧凑布局与全APP隐藏滚动条（当前版本）

个人资料页不再使用`space-between`把字段强行拉散，也不再把身高与体重放在双栏。昵称、身高、
体重、BMI参考、年龄阶段、目标、职业共七项均为**一行一个、纵向全宽**，输入/选择/BMI只读框
具有同一宽度、圆角和高度。BMI继续只由已填写身高体重在本地派生，不保存、不诊断；年龄阶段
复用现有`profiles.age_group`真实字段并随保存资料一起持久化，没有新增数据库迁移。控件密度按
屏幕高度分档：390×844为完整一屏，360×740、375×812、430×932均保持可读且不裁切；更小屏幕
允许自然纵向滚动。手机画布内所有滚动容器统一隐藏浏览器滚动条，但触摸、滚轮和程序滚动能力
保留，不能用`overflow:hidden`替代。

账号安全页右下角破坏性操作文字改为且只显示“注销账号”，不再显示垃圾桶图标或“删除账号与
全部数据”。APP手势密码弹层删除网页实现限制的长段说明，保留明确状态和不可用主操作，不伪造
本地密码或Keychain能力。上述两项由`9afde6271f75c905e41cac16189ce955ffba8688`实现，个人资料与
滚动条调整由最终功能提交`bf1bc7e5f6bd19133960c4baab059cdf6ccf5dfe`实现；两提交均已推送。

验证：`npm run lint`、`npm run profile:visual`、`npm run build`与
`npm run auth:verify:production`通过。`profile:visual`在360×740、375×812、390×844、430×932
逐一断言七项单列、控件同宽同高、BMI格式统一、保存按钮整行、390及更大尺寸零纵向溢出、全部
子页无水平溢出且滚动条样式为`none`；主代理实际查看四张个人资料截图。证据位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/workspace-runs/profile-hub`。完整`npm run verify`在与本轮无关的旧
`external-preview:visual`脚本停止：脚本仍从父页面查找已经位于Journal iframe内的
`.sports-plan-actions`；独立`interaction:test`也在旧引导`data-step="gender"`断言停止。两项均未
被记为通过，也没有为其修改无关APP逻辑。

双站由同一干净源码提交构建并发布。ChatGPT Sites **v226**版本
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_36adf9c660ec8191831650a990a0dade`，部署
`appgdep_6ac701eed04481919b7abca754718455` succeeded；Sites制品含309文件。GitHub Pages镜像提交
`8feaeaf330d01b4490b040309b7b46da9cba0596`，workflow `37719090523` success；205个生成文件与
本地Pages产物逐文件SHA-256一致，`source.json`指向v226、最终功能提交和Sites版本。Sites官方
工作流完成校验、构建和源码推送；Windows Bash打包器仍不能解析`Q:`路径，故使用独立
`_stage-v226-profile-layout`与系统`tar.exe`打包同一构建产物。未部署数据库、Edge Function，
未写生产用户数据，也未改变公开访问策略。

发布后以`NAVA_RELEASE=v226`和最终源码SHA运行皮肤部署门禁通过：58/58结果、381/381检查、
56张截图，覆盖双站公开登录边界、公开demo拒绝、两套新增皮肤、六记录模块、四档尺寸、活动资源
状态与关键资源哈希；证据位于`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/skin-v226-regression`。

## 144. 设备连接、隐私与账号安全一屏重构（当前版本）

Apple健康与Apple Watch子页改为一屏设备舞台：中间只有一个主按钮，按钮按当前真实状态执行授权、
连接或同步；状态文案每次只占一行，并按检查、授权、同步、完成或失败顺序更新。连接事实仍来自既有
原生健康与Watch合同，不制造网页端已连接状态；自动同步说明保留。设备页、隐私页与账号安全页的
板块标题均使用线性图标＋标题，全部只继承三套既有皮肤令牌，切换皮肤时不重建页面、不生成第四种
背景。

隐私与数据页在一屏内完整列出数据保存、用途、传输与权限、用户控制四部分。导出入口从正文移至
右上角“…”菜单，仍调用真实用户归档导出。账号与安全页新增修改密码、找回密码、备用邮箱、备用
手机号、关联微信、关联QQ与APP手势密码共七个入口；七项严格为**一行一个、纵向全宽**，结构为
左图标、中间标题/状态、右箭头，不能再使用两列宫格。底部只保留退出登录与删除账号两项。

修改密码继续写入Supabase Auth；备用邮箱和备用手机号写入受当前登录身份保护的用户元数据，但不
替换主登录身份。找回密码会先退出当前会话，再直接打开既有邮箱/手机验证码找回选择页。当前项目
尚未配置微信/QQ OAuth，因此两项明确显示“未关联”且操作禁用，不伪造绑定成功；Web端也不会把
手势图案不安全地写入localStorage，只有正式iPhone客户端接入Keychain与本地身份验证后才可启用。

全局冷启动改为180ms延迟显示：快速恢复会话时不闪加载页；超过阈值才显示一次加载过渡。登录后
不再用一个与最终页面布局不匹配的通用云端骨架阻塞整个APP，页面直接进入各自准确的组件级加载
状态，避免“加载页→加载页”。资料页改为同步载入，消除其独立代码分块造成的第二次骨架跳转。

验证：`npm run lint`、`npm run build`、`npm run profile:visual`、`npm run skins:test`、
`npm run skins:visual`与`npm run auth:verify:production`通过。`profile:visual`在360×740、375×812、
390×844、430×932四档断言六个子页无纵向溢出、设备页单按钮/单行状态、隐私四段政策、账号七行
同宽纵向入口、两项底部操作及安全弹层；`skins:visual`额外保存三套皮肤的健康页与账号安全页。
截图与报告位于`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/workspace-runs/profile-hub`和
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/workspace-runs/app-skins`。完整`npm run verify`仍在与本轮无关的旧
`external-preview:visual`运动页用例停止：脚本未加载当前Journal iframe并找不到
`.sports-plan-actions`；没有把该历史失败记为通过。

当前功能源码由`ddadacb0d0053f98848aff0e3b51ad5681aa61bb`实现，单列修正提交为
`d9687fa5a7dda868b6e504be971cb0a65a59a849`；两者均已推送，双站从后一提交生成。ChatGPT Sites
当前为**v225**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_ac473be292348191a6f01fe3bc2b26b7`，部署
`appgdep_6ac6f5a50f448191be58b3f7feb5dfbe` succeeded。GitHub Pages镜像提交
`67e9f12e530d8d2580d6ef8ba07a892891144809`，workflow `37714684841` success；205个生成文件与
本地Pages产物逐文件SHA-256一致，`source.json`指向v225及上述单列修正提交。Sites官方工作流
完成源码校验、构建和源推送；其Windows Bash打包器仍不能解析`Q:`路径，因此使用同一构建产物、
独立v225暂存目录与系统`tar.exe`生成309文件制品并由Sites原生版本接口校验接收。没有数据库迁移、
Edge Function部署、生产数据写入或访问策略变更。

部署后以`NAVA_RELEASE=v225`和上述源码SHA运行`npm run skins:deployment:audit`通过：58/58结果、
381/381检查、56张截图，覆盖双站公开登录边界、demo拒绝、三套皮肤资源、四档尺寸、活动资源HTTP
状态、主样式/记录皮肤CSS哈希与Pages发布凭据；证据位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/skin-v225-regression`。

## 143. 个人资料、皮肤一屏子页与初见手记最终页顺序（当前版本）

“个人资料”子页改为一屏表单：昵称、身高、体重、目标和职业继续读写原`profiles`字段，身高和体重
下方即时计算一位小数BMI参考；未填写时只显示填写提示，不制造用户数值。BMI仅为本地派生的体重
指数参考，不保存、不诊断。保存按钮改为卡片内容区整行宽度，保存图标和文字居中。板块标题统一为
线性图标＋标题，360×740到430×932四档均不需要页内滚动。

“界面皮肤”子页保留三套真实皮肤和同一切换合同，但选择器从一行三张小卡改为上、中、下三张
全宽高卡；三张卡共同填满一屏。每张卡包含真实渐变预览、四字标题和六行独立的诗意短句；每一行
强制单行显示且专项测试检查没有水平溢出或折成第二行。右上角菜单继续使用原紧凑选择器，不被
子页的大卡样式影响。根页入口仍只显示皮肤名，不增加副标题。

初见手记固定顺序为基础七题→“想先照顾好什么”→对应困扰→可选授权→汇总。只有汇总页显示
“开启 NAVA 之旅”。旧草稿若在新增问题出现前已经指向汇总，会被钳制到第一个未完成的目标或困扰
页面，不能再先看到结束页后被反向送回问题；缓存版本号同步更新，避免公开站继续加载旧顺序。
完成保存仍复用既有Supabase白名单和同意边界，没有数据库迁移、Edge Function部署或生产数据写入。

验证：`npm run lint`、`npm run build`、`npm run profile:visual`、`npm run skins:test`、
`npm run cold-start:test`、`NAVA_NOTEBOOK_ONLY=1 npm run cold-start:visual`和
`npm run auth:verify:production`通过。`profile:visual`现在额外断言两页零纵向溢出、保存按钮整行、
三张皮肤卡纵向全宽、18行短句均为单行；`cold-start:visual`以中英文和四档尺寸验证新增问题全部
在最终按钮之前。证据位于`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/workspace-runs/profile-hub`与
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/workspace-runs/cold-start`。

功能源码`adecb7867448d1f93677f98c590ad340da343e7c`已干净推送并从同一提交生成双站。
ChatGPT Sites **v223**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_193192ced92c819180d96adb225fa4a9`；
部署`appgdep_6ac6cff866d481918e687ce75feff02e` succeeded。GitHub Pages镜像提交
`72deecbf08250d6f84aaf042b3f0c025b5dc4585`，workflow `37700407525` success；镜像214个生成文件
与本地Pages产物逐文件SHA-256一致，`source.json`指向v223、上述功能提交与Sites版本。两站继续
使用canonical Supabase项目`wxteapvwagvhhtrjrbim`，公开demo绕过禁用，访问策略未改变。

部署后`npm run skins:deployment:audit`通过：58/58结果、381/381检查、56张截图，覆盖两套新皮肤、
六类记录、四档尺寸、两站无会话登录边界、活动资源HTTP状态、主样式/记录皮肤CSS哈希及Pages
发布凭据；证据位于`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/skin-v223-regression`。

## 142. “我的”导航式总览与季度足迹（当前版本）

“我的”根页改为入口型总览，不再把皮肤选择、个人资料表单、设备连接、隐私说明和账号操作纵向
堆在同一页。根页依次显示账号摘要、记录足迹和七个单行入口：个人资料、界面皮肤、初见手记、
Apple健康、Apple Watch、隐私与数据、账号与安全。每行仅保留标题、可选当前值和裸露右箭头；
页头返回/更多与行尾箭头均无圆形或圆角矩形底；“我的”根页入口和三款皮肤名下不显示说明小字。
三个总览板块统一使用“线性图标＋板块名”：账号、记录足迹、快捷入口。足迹星期标签与标题图标的
左线对齐，右侧三个月日期矩阵同步左移，避免小屏左侧空白过大。
皮肤选择之外的原有资料保存、Health授权/同步、Watch连接/同步、数据导出、头像、退出和账号删除
功能全部保留，并改为带URL历史的独立子页；子页隐藏底部五项导航，系统返回键和页头返回均先回到
“我的”根页。初见手记仍进入既有重播流程，没有复制第二套状态。

账号下方新增季度足迹，直接复用月历的周一开头年度网格和真实`getRecordCoverageRange`数据合同，
按季度显示三个月、七个星期行和0–4级记录密度，并允许向前切换季度；未来季度不可选择。它不制造
演示记录，加载失败会显示真实错误。布局为容器自适应网格：360×740、375×812、390×844、
430×932四档均无横向溢出；短屏自然滚动，最后一个入口滚到底后完整位于固定底栏上方，长屏增加
卡片留白。三套皮肤继续共用同一DOM与功能，只继承各自背景和玻璃表面。

新增`npm run profile:visual`，覆盖四档根页、真实季度网格结构、七入口、六个路由子页、底栏显隐、
裸按钮透明背景、滚动净空和零横向溢出；截图与报告位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/workspace-runs/profile-hub`。`npm run skins:visual`也已更新为从根页进入皮肤子页，
三皮肤、双入口、持久化和四档矩阵通过。导航单元测试、lint、生产构建和生产认证合同通过。
完整`npm run verify`在与本轮无关的旧`external-preview:visual`运动页用例停止：该脚本未能加载记录
iframe并找不到`.sports-plan-actions`，单独复跑结果相同；没有把这项失败记为通过。没有数据库迁移、
Edge Function部署、真实账号数据写入或访问策略变更。

功能源码`ba7c7a37a0b63c7fb2da800c677d83c48e2520d4`已干净推送并从同一提交生成双站。
ChatGPT Sites **v222**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_6f536480a16881919616cd68e1e9e124`；
部署`appgdep_6ac630246c1481918c5e99feca032bf7` succeeded。GitHub Pages镜像提交
`ed760091f70a073ba2e77b182306e9f9af32cf19`，workflow `37616631427` success；镜像214个生成文件
与本地Pages产物逐文件SHA-256一致，`source.json`指向v222、上述功能提交与Sites版本。两站继续
使用canonical Supabase项目`wxteapvwagvhhtrjrbim`，公开demo绕过禁用，访问策略未改变。

部署后`npm run skins:deployment:audit`通过：58/58结果、381/381检查、56张截图，覆盖两套新皮肤、
六类记录、四档尺寸、两站无会话登录边界、活动资源HTTP状态、主样式/记录皮肤CSS哈希及Pages
发布凭据；证据位于`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/skin-v222-regression`。

## 141. 三套APP皮肤与双入口切换（当前版本）

APP现在保留原版`冰川晨雾`，并加入按Figma两组移动端状态板提取的`星河暮紫`与`晴空微澜`。
三套皮肤不是三份页面：全部复用同一套真实路由、Supabase数据、记录保存、语音、AI、待办、商城和
底部五项导航，只在应用根节点切换受控的颜色、背景、玻璃表面、按钮、字段、模块卡与导航令牌。
紫色版不再把一条紫青渐变铺满所有页面：按Figma逐屏取值，普通记录页回到`#f7f9fc`安静底色，
情绪页使用`#ecdffa`薰衣草底，睡眠、运动、情绪、专注、饮食、面部分别使用各自角度和终点色；
饮食为`#787cfe → #172d9d`，情绪为`#787cfe → #d670c9`。浅蓝版复刻三层大范围蓝/青/淡紫环境
光和`#f8fbff → #f4f9fd → #fffdfb`底色，并逐模块调整玻璃卡方向。两套皮肤均删除旧实现中带
0.5%断点的巨大圆形装饰和记录iframe遗留的三只圆形背景，不再用硬边几何块冒充色彩分布。
当前原版样式保持不变。

“我的”页新增三张带真实预览色块的皮肤卡；普通APP页右上角“…”菜单新增同一选择器。选择立即
生效、按认证用户分别写入设备本地偏好并在刷新后恢复，损坏或未知值安全回退到`冰川晨雾`。六类
记录编辑器虽运行在同源iframe内，也通过既有父子连接只接收无敏感信息的皮肤ID，并在连接前用URL
参数先渲染正确加载背景；认证令牌、服务密钥和保存合同均未进入iframe。

专项验收`npm run skins:test`覆盖三款唯一四字中文名、坏值回退、用户隔离、记录iframe合同及两套
新皮肤最不利表面的WCAG AA对比度；`npm run skins:visual`在360×740、375×812、390×844、430×932
四档验证“我的”选择器、右上角菜单、刷新持久化、记录中心、首页、底栏和零横向溢出，并为两套
新皮肤各生成睡眠、运动、情绪、专注、饮食、面部六张稳定内容截图；测试等待iframe真实加载完成，
不把加载页当结果。证据位于`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/workspace-runs/app-skins`。主代理已对比调整前后的
暮紫情绪页与晴空饮食页，确认仅把次要文字令牌加深为暮紫`#53617d`、晴空`#52657a`，没有改变
渐变、模块组合、留白和布局。`npm run skins:test`、lint、生产构建和生产认证合同通过；未运行与本轮
无关的完整verify。本轮没有数据库迁移、Edge Function部署、真实账号数据写入或访问策略变更。

功能源码`22d1ec5cc9b7454728cddfe48dfb394bfe5dc3a2`已干净推送并从同一提交生成双站。
ChatGPT Sites **v221**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_bdcc335c89b08191a03aac7483b96e13`；
部署`appgdep_6ac4638996dc8191a2f6f38e4d1d8b06` succeeded。GitHub Pages镜像提交
`97d20964e65e0fac74d7f6234f1013e48ebac947`，workflow `37406792555` success。关键入口、主样式、
记录皮肤CSS/JS复制前后SHA-256一致；Pages `source.json`指向v221、上述功能提交与Sites版本。
两站入口均HTTP 200，390×844无会话浏览器实际显示登录页且未暴露APP壳；canonical Supabase仍为
`wxteapvwagvhhtrjrbim`，公开demo绕过仍禁用。Sites官方源码工作流验证了同一提交；Windows下其
npm启动和Bash打包器仍不能解析`Q:`路径，因此使用已通过的仓库构建、`prepare-sites-build.mjs`与
系统`tar.exe`生成319文件制品。站点继续保持public；没有改变后台或访问策略。

部署后回归现已固化为`npm run skins:deployment:audit`长期门禁；该命令先重建生产产物并运行生产
认证合同，再执行浏览器矩阵。在阻断所有记录写入和AI请求的本地认证壳中，按
`星河暮紫`/`晴空微澜`两套皮肤、睡眠/运动/情绪/专注/饮食/面部六类页面、360×740、375×812、
390×844、430×932四档完成48个状态；逐项断言皮肤和模块路由、iframe入口、横向溢出、卡片/按钮
渐变及旧`.green-bg`圆形层已隐藏。两个公网入口另完成8个无会话状态，均显示真实登录页且公开
`?demo=1`不能进入APP。两站当前宿主CSS与本地生产构建一致，记录皮肤CSS逐字节SHA-256一致，
活动资源包含三组校准渐变且没有旧硬边断点或`skins-v1`引用；两站根入口当前引用的同源
JS/CSS/图片也逐项验证HTTP成功。报告模式升级为schema v2：每个结果记录命名检查、通过/失败、
实际值、错误、截图路径、资源URL、HTTP状态与CSS哈希，单项失败会尽量继续采集其余结果并以非零
退出码结束；可用`--output=<绝对路径>`重定向证据。最终完整门禁为58/58结果、381/381检查、56张
截图、`errors:[]`，报告位于`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/skin-v221-regression/report.json`；
主代理抽查两皮肤四类页面和两站登录页截图。此审计没有取得公网测试账号，因此
“已登录六页”结论只来自本地认证壳，不冒充公网真实登录；未执行数据写入、AI调用或后台变更。
审计与对比度修复已随v221同步发布到两站。

在上述381项部署检查之外，新增`npm run skins:cross-browser:gate`及组合入口
`npm run skins:quality:gate`。新门禁把Playwright三引擎放在
`Q:/NAVA-Workspace/NAVA-App/Caches/ms-playwright`，以Chromium、Firefox、WebKit覆盖两套皮肤×六类记录页×
四档手机共144个本地认证壳状态，并以三引擎×两站×四档覆盖24个公网无会话状态。每页检查首屏与
iframe导航耗时、路由/皮肤/模块、横向溢出、可访问名称、键盘焦点和可见轮廓、24px触控目标、
关键文字WCAG对比度、控制台和pageerror；每个状态均保存截图及实际值。Firefox会把可滚动表单区
纳入原生Tab序列且已有2px轮廓，门禁按真实焦点接受；标签句内“让小猫估时”按WCAG inline target
例外记录尺寸而不误判。脚本缺少任一浏览器时会明确记录引擎不可用并返回非零，不伪装成产品失败。

最终组合门禁中，原部署门禁为58/58结果、381/381检查通过。v221发布后的跨浏览器报告为168个
结果、1080项检查和168张截图，全部通过：24个公网状态均通过；本地144个状态的路由、性能、
响应式、名称/目标、键盘焦点、控制台和`text-contrast`均通过，最低实际对比度由修复前3.68提升为
4.89，最慢首屏618.5ms、最慢iframe导航237ms（预算分别8s/5s），`errors:[]`。当前证据位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/skin-cross-browser-quality/report.json`；修复前169文件、19,278,731
字节的完整失败证据保存在`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/skin-cross-browser-quality-before-contrast-fix`，
避免覆盖基线。两站均保持真实Supabase登录边界、公开demo禁用和相同功能提交，AA问题已关闭。

## 140. 六类记录语音即时预填与尾句提速（当前版本）

情绪、饮食、运动、睡眠、面部、专注仍共用浏览器听写→本地意图→认证后的
`journal-assistant`→可编辑草稿链路，没有新增第二个模型请求，也没有绕过用户确认。此前只有睡眠
起止时刻能在本地先显示；其余五类即使原话非常明确，也必须等完整模型返回，造成页面间体感差异。
现在六类都先从已转写文字中提取有明确锚点和单位的高置信事实，例如餐次/食物、运动/分钟、睡眠
时刻与醒来感受、心情与明确原因、面部自述、专注任务/分钟。它们在松手时立即进入现有表单，模型
继续在后台补全开放词汇和歧义；未说出的内容保持空白，不做营养、情绪、时长或健康推断。模型迟到
时仍沿用字段版本保护，不能覆盖等待期间的用户手改。必填字段已经由明确原话补齐时，表单会立即
解除等待，用户可直接核对/提交，后台AI仍可补全开放字段；提交或再次录音会取消迟到请求。无论
本地或模型草稿都不会自动保存。

浏览器识别尾句不再一律等待最多2.2秒：已有稳定最终句仍约180ms结算；已有临时文字的有界兜底
缩短为900ms，完全没有文字时保留1600ms等待，降低截断尾字的风险。文字整理输出仍使用同一次
DeepSeek JSON请求，但按六类字段量将输出上限限制在420–720 tokens，照片分析的1800 tokens不变。
生产模型、Supabase函数、认证、配额、审计记录和保存合同均未修改或部署。

专项单元测试覆盖六类明确原话、无依据不预填、六档输出预算及真实听写结算；真实iframe测试把AI
响应故意保持pending，六页仍在346–366ms内显示预填字段并恢复可提交状态，证据位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/journal-voice-prefill`。`npm run journal:voice:test`、
`npm run voice:endpoint:test`、`npm run structured:test`和生产构建通过。既有四页视觉脚本仍在完成页
元素已经切为`data-scene="celebrate"`但处于隐藏状态时等待可见并超时；它与本轮入口表单改动无关，
未把该脚本失败记为通过。

功能源码`f3486a4399a2b5d34fc9cb9fcef5611041f4cbf8`已干净推送并从同一提交生成双站。
ChatGPT Sites **v218**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_c0f08e296f30819180d32e249b3d1e02`；
部署`appgdep_6abfa31c2e548191a3e75c5f3f4882e3` succeeded。GitHub Pages镜像提交
`5f8c82967b8e48b2db057d4214d714c01aed5b69`，workflow `37007029977` success；212个生成文件复制前后
SHA-256一致。两站公开只读验收通过：每站6项入口/身份关键资源哈希一致，12项本轮记录页资源在
规范化换行并移除Sites宿主HTML注入后均与同一制品一致，公开`?demo=1`仍要求真实登录，canonical
Supabase为`wxteapvwagvhhtrjrbim`；Pages `source.json`指向v218、上述功能提交与Sites版本。
Sites官方工作流完成源码校验，但Windows Bash打包器仍不能解析`Q:`路径，因此沿用官方
`prepare-site-build.cjs`和系统`tar.exe`生成314文件制品；没有改变站点public访问策略，也没有执行
数据库迁移或Edge Function部署。

## 139. 兑换机十二帧按键小猫与顺序出票（当前版本）

打印阶段继续复用现有真实兑换凭证，不把商品或积分文字画进图片。凭证仍逐件显示商品名、单价、
数量，并显示总计、剩余、设备时间、订单短码与兑换章；高度随内容增长，完成后超量内容只在凭证
视窗内无滚动条纵向滚动。

小猫素材升级为6×2、共十二帧的透明精灵图。合成脚本把身体高度与落座基线归一化，并按正向路径
反向复用收爪帧；动作按坐稳、逐步抬爪、前伸、压下、短暂停留、原路收爪与回稳连续推进，避免身体、
头部与尾巴在相邻帧跳动。角色基线和机器顶线重合，宽度约为机器的0.67，覆盖机器左侧约
三分之二。当前构图将打印/完成标题上移12px，小猫放大到机器宽约0.67并轻微右移；按钮仍处于机器右侧操作区，右侧内距为68px、外露约9px且底部嵌入机器面板。按压帧中右爪从上方覆盖按钮并与按钮下沉同帧发生，不再只是擦过按钮侧边。机器右下状态灯先橙后绿，只有按压生效后才开始出票。
出票改为从NAVA抬头向下增长，商品、汇总、时间和印章按真实阅读顺序出现，修复旧实现页脚先露出
的问题。透明素材顶部额外裁掉无关像素，不让边缘噪点漂到标题区。

本地已通过`npm run shop:motion`和`npm run shop:visual`。前者逐时点检查橙灯、按压、绿灯、
出票延迟、十二帧切换和票头先出；后者覆盖四档支持视口、完整中英文长票据、目录iPhone及桌面壳。
本轮未修改积分扣减、订单幂等、数据库、Edge Function或生产账号数据。完整`npm run verify`仍只
停在既有`external-preview:visual`旧用例寻找不存在的`.sports-plan-actions`，本轮没有修改该路径。

本轮用内置图像生成生成透明动作姿势，再由`compose-printer-cat-sprite.mjs`确定性清除离散杂点、
归一化高度/落座基线并组合正反动作，不直接把生成原图当成可发布精灵图。商城视觉测试同时锁定
猫/机器比例、猫身与机器顶线接缝、按钮68px右侧内距、9px外露和16px左右嵌入深度，避免只移动
按钮或角色导致新的失衡。

功能源码`44dd62431fc6bcae4bbf21a5b62f097aa6bf8443`已干净推送并从同一提交生成双站。
ChatGPT Sites **v217**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_fddaefacf3f081918bf60b076d4397e6`；
部署`appgdep_6abeddbfb8b881919c1da9f94c7db59d` succeeded。GitHub Pages镜像提交
`a70a01392324bafb7780667883a5b4d95608c1a5`，workflow `36935089654` success。两站公开只读验收
通过：每站6项入口/身份关键资源与各自本地制品一致，公开`?demo=1`仍要求真实登录，canonical
Supabase为`wxteapvwagvhhtrjrbim`；Sites继续保持public访问策略。

## 138. 今日待办填写区留白与时长滚轮方向（当前版本）

填写卡改成清晰的三段：单行“今天要做什么”、单行时间选择，以及占满其余空间的“详尽的步骤”
多行输入框；原来的中部空白现在是真正可填写的步骤区域。标题与步骤会作为同一条待办持久化，
安排列表仍只显示简短标题，进入专注时保留完整内容。小时、分钟、秒三个滚轮从触发器向下展开，
受填写卡四边约束，并作为普通浮层覆盖步骤区；步骤标题、输入框、已填内容和计数始终保持显示。

专项回归在360×740、375×812、390×844、430×932四档中英文场景验证单行标题、步骤区高度、
底部净空，以及三个滚轮的方向和边界；`npm run today-todos:visual`、lint、Web/native构建和生产
认证合同均通过。完整`npm run verify`仍停在既有`external-preview:visual`旧用例寻找不存在的
`.sports-plan-actions`，本轮没有修改该外部预览路径，也没有数据库或Edge Function变更。

最终功能源码`5af02182aaa44f730f87ab7f114b709c9e27b3f7`已干净推送并从同一提交生成双站。
ChatGPT Sites **v213**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_8149eaabf6d88191bc1d704645132510`；
部署`appgdep_6abeb414eec081919e439253b52c8a35` succeeded。GitHub Pages镜像提交
`0e93ec67e0ece5b2abb1b00476c2552b239f39dd`，workflow `36914579951` success；212个生成文件
SHA-256一致。两站公开验收通过：每站6项关键入口/身份资源与各自本地制品一致，公开`?demo=1`
仍要求真实登录，canonical Supabase为`wxteapvwagvhhtrjrbim`。Sites仍保持public访问策略。

## 137. 今日待办双卡手势分页与管理员快捷入口

“待办事项”和“今天的安排”继续使用两张等宽、等高卡片，但现在具有明确的当前页状态：整张卡片
可直接左右触摸滑动，横向位移需超过36px且方向明显强于纵向位移，随后吸附到目标卡；原生
`scroll-snap`滚动会同步当前索引。卡片与五项底栏之间新增两枚分页反馈点，活动页为短胶囊，点按
页点只是辅助入口。填写卡略微让出分页空间，“今天要做什么”输入框提高到122–146px，语音/提交
按钮通过弹性布局固定在卡片底部，不再在按钮下方留下大块无意义空白。安排列表仍保持固定事项
行高，超量内容只在卡内纵向滚动。

首页右侧快捷栏现在接入APP已有的`isAdmin`权限状态。普通账号仍为“展开按钮＋五个业务入口”，
不会渲染管理员入口；管理员账号在通知下方增加第六个业务入口，以盾牌勾图标进入既有管理员端。
它不复制权限判断，也不放宽管理员页面自己的服务端/RPC校验。短屏和目录机型验证额外检查七个
按钮完成入场动画后逐项分离、不重叠。

专项验证通过：今日待办在360×740、375×812、390×844、430×932四档中英文场景真实派发双向
touch手势，并验证分页状态、输入高度、底部按钮和五项导航互不遮挡；首页组件矩阵覆盖四档基础
尺寸及18款目录iPhone；管理员端矩阵覆盖23组设备/桌面场景，并从首页第六入口真实进入管理员端。
lint、Web/native构建和生产认证合同通过。完整`npm run verify`仍停在既有
`external-preview:visual`旧用例寻找不存在的`.sports-plan-actions`；本轮没有修改该外部预览路径。
本轮没有数据库迁移、Edge Function部署、管理员角色写入或生产账号数据修改。

功能源码`59eb9b5e89bdfeaca442c7aba17691f32c38e16f`已干净推送并从同一提交生成双站。
ChatGPT Sites **v211**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_2d3234cf14ac81919b65a250e634d67a`；
部署`appgdep_6abe64a47e6481918b8f4f0fe79e459a` succeeded。GitHub Pages镜像提交
`cbdc0cd575dc91dec128253929c761afa49c7561`，workflow `36871714577` success；212个生成文件
SHA-256一致。两站公开只读验收通过：每站6项入口/身份关键资源与各自本地制品一致，公开
`?demo=1`仍要求真实登录，canonical Supabase为`wxteapvwagvhhtrjrbim`。Sites官方工作流完成
源码校验和推送；Windows Bash打包器仍不能解析`Q:`路径，因此继续使用官方prepare helper和
系统tar生成314文件制品，没有改变站点public访问策略。

## 136. 订单商品名完整显示与响应式留白（当前版本）

订单完成摘要不再对商品名使用省略号。当前商品命名约定为约6–8个中文字，因此双商品验收
直接使用“小猫陪伴手账本”和“暖光陪伴陶瓷杯”两个代表名称，在320–430px全部受支持宽度断言
名称保持一行且完整可见。若后台未来输入超出命名约定的异常长名，使用自然换行而不再裁字。

摘要卡比前版稍宽，每行最小高度提高到54px，上下内边距和列间隙随屏幕宽度缓慢放大。
320px窄屏单独收窄水平间距和字号，但仍保留至少5px真实列间隔、至少50px行高和完整名称；
360px及以上恢复更宽的列空气感。本轮不改变商品数据、结算、积分或后端合同。

功能源码`f43b7bfd9906c4af50a21f64774d6e76c0ef833f`已干净推送并从同一提交生成双站。
ChatGPT Sites **v210**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_f9daacff0aa881919ae6aa4dc04ccede`；
部署`appgdep_6abe5c0df8188191ac31a8d73d2d39e5` succeeded。GitHub Pages镜像提交
`51287ff8321dfaad2a76c64c5101de191376bbda`，workflow `36867113366` success；212个生成文件
SHA-256一致。两站公开只读验收通过：每站6项关键资源与各自本地制品一致，公开
`?demo=1`仍要求真实登录，canonical Supabase为`wxteapvwagvhhtrjrbim`。lint、Web/native构建、
生产认证、商城合同、商城视觉与动画多尺寸验收通过；完整`npm run verify`仍只停在既有
`external-preview:visual`旧用例寻找不存在的`.sports-plan-actions`。

## 135. 订单完成逐行摘要与终端笔画反馈（当前版本）

“订单已完成”的白色摘要卡不再将商品和已使用积分排成两个竖向栏。单商品使用
“商品｜商品名｜已使用｜xx XP”一行；多商品按“商品1、商品2…”逐行排列，每行的已使用值
是该商品单价乘数量，数量大于1时在名称后显示倍数。商品名保持单行，极端长名会省略；
更多商品时摘要卡内部手势滚动，不把下方继续按钮顶出可用区域。

终端动画改为明确的状态顺序：卡片先移动到感应区并贴合，屏幕随后显示三点读取进度，
确认后再先画短笔、后画长笔完成对勾，不再整个对勾直接浮现。只有两笔完成后才进入订单
完成摘要状态；减少动态偏好继续保留结果可读性。

专项验证覆盖单商品和双商品、中英文、320/360/375/390/430px宽度，并在时序采样中断言
“接触后读取”、“短笔先画”、“长笔后画”和“完成前两笔收口”。本轮不修改数据库、
Edge Function、真实积分扣减规则或商品目录。

功能源码`be73346731daa1ee811b0c03077aa1366487495a`已干净推送并从同一提交生成双站。
ChatGPT Sites **v209**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_edc949b666788191af2d15f64f131b46`；
部署`appgdep_6abe55a928c4819182e0a9b456b4f393` succeeded。GitHub Pages镜像提交
`a24c608415b90a128df0ef285111053586c3c31a`，workflow `36863956048` success；212个当前生成
文件复制前后SHA-256一致。两站公开只读验收通过：每站6项入口/身份关键资源与各自
本地制品一致，公开`?demo=1`仍要求真实登录，canonical Supabase为
`wxteapvwagvhhtrjrbim`。lint、Web/native构建、生产认证、商城合同、商城视觉与动画时序
全部通过；完整`npm run verify`仍只停在仓库既有`external-preview:visual`旧用例寻找不存在的
`.sports-plan-actions`，本轮没有修改该外部预览路径。

## 134. 结算选卡全屏左右手势（当前版本）

“今天，想让哪张卡陪你？”不再只依赖点卡片或分页点。选卡阶段把完整结算屏登记为手势区域：记录
单指起点、当前卡索引和结束位置，水平位移超过38px且明显大于垂直位移时，左滑固定切到下一张，
右滑固定切到上一张；到达首尾时保持边界卡。卡片横向原生滚动与scroll-snap继续保留，手势结束后
统一吸附到目标卡中心，卡面、分页点、`aria-checked`和后续确认订单使用的卡ID同步更新。点卡、分页
点和键盘方向键仍是辅助入口，不再是切卡的前提。

`shop:visual`已在360×740、375×812、390×844、430×932四档真实移动触摸上下文中，通过CDP
逐帧派发touchStart/touchMove/touchEnd，逐档验证左滑到暖光陪伴卡、右滑回薄荷成长卡、再次左滑
并进入确认/出票完整流程；不使用直接写`scrollLeft`代替手势。商城合同11项、lint和生产构建同步通过。
本轮没有数据合同、数据库、Edge Function、积分扣除规则或商品目录修改。

功能源码`e009d3c9e1fe6c5635609d8ae095e43f62d7f422`已干净推送并从同一提交生成双站。
ChatGPT Sites **v208**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_df9f109dc75c8191b2d01f33a0904726`；
部署`appgdep_6abe3d3a9e9081919f5d29be9d39c661` succeeded。GitHub Pages镜像提交
`3503ff1d3683a8323a42cd313621386f789634b3`，workflow `36852759011` success；212个当前生成
文件复制前后SHA-256一致。两站只读公开验收通过：入口HTTP 200、每站6项入口/身份关键资源与本地
制品一致、公开`?demo=1`仍要求真实登录、canonical Supabase为`wxteapvwagvhhtrjrbim`，Pages
`source.json`指向v208和上述功能提交。Sites官方工作流完成源码校验/推送；Windows Bash打包器的
`Q:`路径限制仍由官方prepare helper与系统tar的既有方式处理，站点public访问策略未改变。

## 133. 结算小猫、自适应小票、待办横滑双卡与首次引导收口（当前版本）

兑换凭证页不再把整张静态小猫图左右晃动。新四帧透明精灵图表现“胸前收爪、抬爪、伸爪按键、
回位”的真实动作；可见猫身底线与机器顶线重合，猫宽保持在机器宽度的二分之一到三分之二之间，
伸出的爪和右侧橙色按钮在同一动作区域。票据取消人为最小高度并随内容自适应：商品区明确展示
商品、单价（积分/个）、数量，汇总区使用“总计、剩余”，长票据才在内部无滚动条手势滚动。

今日待办的填写卡与“今天的安排”改为两个等宽、等高的大卡片，卡片轨道支持左右触摸滑动和
scroll-snap。安排卡的每条事项保持固定高度；事项较多时只在卡内纵向手势滚动，切换到多选也不再
挤扁行高。积分卡画廊既有的触摸、鼠标拖动、方向键与分页点手势合同已重新验收，不另造重复实现。

六个首次记录引导统一删除“长按和小猫聊……”这一步；睡眠严格按“睡眠时间、醒来的感受、一句话
备注、继续”推进，其余模块也在真实字段填写完后直接高亮真实继续/完成按钮。最终聚光孔完全贴合
按钮真实宽高与圆角，不再漏亮暗层之外区域；宿主、iframe和手机舞台边缘使用一致暗色，消除屏幕
四周白线。中英文气泡压缩为最多两行。手写完成卡同步收紧字号与行距，Sleep、Duration、Feeling、
Notes全部落在卡内，不再在底边露出半个标签。

专项验证通过：待办10场景、商城合同11项、商城完整视觉、兑换动作与双语长内容、卡片画廊11场景、
首次引导四档视口×中英文、lint、Web/native构建和生产认证合同。完整`npm run verify`仍停在仓库既有
`external-preview:visual`：记录页先显示“记录未能加载”，随后旧用例继续寻找不存在的
`.sports-plan-actions`；本轮没有修改该外部预览路径。证据位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/workspace-runs/points-shop-checkout-v3`、`cold-start`、`card-gallery`与待办专项目录。
本轮没有数据库迁移、Edge Function部署、生产账号写入或真实积分兑换。

功能源码`d44bd492e63ba037d1037d2d95ca578806d190ad`已干净推送并从同一提交生成双站。
ChatGPT Sites **v207**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_0a8fe3d099ac81919ff68b691b3fd557`；
部署`appgdep_6abd8280271081919795384fc3312ffa` succeeded。GitHub Pages镜像提交
`78b82949058738e19b373812a072a4be6ffb2e84`，workflow `36781398486` success；212个当前生成
文件复制前后SHA-256一致。两站公开只读验收通过：入口HTTP 200、每站6项入口/身份关键资源与各自
本地产物一致、公开`?demo=1`仍停在真实登录页、canonical Supabase为`wxteapvwagvhhtrjrbim`，
Pages `source.json`指向v207和上述功能提交。Sites官方工作流已完成源码校验和源推送；Windows Bash
打包器仍不能解析`Q:`路径，因此继续使用官方`prepare-site-build.cjs`和系统`tar.exe`生成并由Sites
原生版本接口接收的314文件制品，没有改变站点的public访问策略。

## 132. 购物车一屏商品行与固定结算条（当前版本）

购物车非空状态不再让CSS Grid把商品区与结算区平分并拉满剩余高度。正文明确分成“可用剩余空间
的商品列表”和“自然高度结算条”两行：结算条始终贴在五项底部导航上方，商品超过可用空间时只在
列表内部手势滚动，整页和结算条不移动。空购物车继续跨越完整正文区居中，不受非空态两行间距影响。

每件商品收为紧凑横向行：缩略图、短商品名＋价格两行、减号/数量/加号同一水平区域，数量控件与
商品行垂直居中。商品名只占一行，运营目录应使用约6–8个汉字的短名（如“小猫陪伴手账本”），
过长名称只在视觉上省略，不把宣传语或描述塞进购物车。结算条把合计/余额放左侧、确认兑换放右侧，
整体约70px高，不再出现大块空白。

商城组件专项验证覆盖320、360、375、390、430、440六档视口，中英文、空/有商品共24组；有商品
状态固定放入两件商品，逐项断言商品行不被拉伸、三部分横向排列、数量控件垂直居中、结算条固定
底部且高度受限，并完整走过失败重试、真实确认流程和售罄移除。完整APP Shell另在四档支持尺寸保存
带五项底部导航的购物车截图，断言结算条就在导航上方且不重叠；隔离组件截图只作为几何证据，不再
代表最终页面。另通过商城合同11项、商城完整视觉、
lint、Web生产构建、native构建和生产认证合同。证据位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/shop-redesign`与`points-shop-checkout-v3/app`。本轮没有数据库、
Edge Function、目录生产数据或真实订单修改。

今日待办的“今天的安排”多选态同步收紧了内部轨道合同：每条事项至少72px，进入多选后新增的批量
操作栏只压缩列表可视窗口，不得压缩事项本身；事项较多时只在列表内部纵向手势滚动且隐藏滚动条。
测试在四档支持尺寸、中英文各创建三条事项，逐条比较进入多选前后的真实行高，并验证短屏确实形成
内部滚动区。该规则也作为后续等高横向分页卡的内容区约束。

功能源码`9c9c395cad7641f4e3143462731e9211afea38a7`已干净推送，并与前一笔购物车主体提交共同生成
双站。ChatGPT Sites **v206**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_b8560a32efc48191a5e6ada2c7543d6b`；
部署`appgdep_6abd66d052fc8191b16f66412832be0e` succeeded。GitHub Pages镜像提交
`a96d517385a85c106e5b6e077ac19ace03a22515`，workflow `36768126727` success；211个当前
生成文件复制前后SHA-256一致。两站只读公开验收通过：入口HTTP 200、每站6项入口/身份关键
资源与本地产物逐字节一致、公开`?demo=1`仍停在真实登录页、canonical Supabase为
`wxteapvwagvhhtrjrbim`，Pages `source.json`指向v206与上述功能提交。Sites官方工作流已完成
源码校验和源推送；Windows Bash打包器仍不能解析`Q:`路径，因此继续使用官方
`prepare-site-build.cjs`与系统`tar.exe`生成并由Sites原生版本接口接收的313文件制品。
本轮没有数据库迁移、Edge Function部署、生产目录写入或真实兑换操作。

## 131. 睡眠聚光中线、月历净空与购物车空态居中（当前版本）

睡眠首次记录不再把整块`.time-range-field`的外沿直接当作聚光孔。它与六模块普通字段统一读取
“字段标题＋真实输入控件”的联合边界：左右边分别落在输入控件与白色记录卡内边缘之间的中点，
上、下留白相等，底边落在当前时间框底沿与“醒来的感受”标题之间的中点。普通标题＋输入框继续
复用同一算法，真实输入框尺寸不被聚光层改变。几何测试新增睡眠专用断言，避免特殊时间组件再次
绕过中线规则。

月历卡删除“已有记录 / 点击日期查看当日综合报告”整行；日期按钮自身的无障碍名称仍包含记录数，
不丢失可访问含义。季度卡标题到7月/8月/9月轴的间距由7px收为4px，月份到矩阵、矩阵到图例的
防重叠净空保持不变。4/5行月份继续一屏，6行月份继续允许手势滚动；没有再次压缩月历日期主体，
也无需进一步压缩统计卡。购物车空态则把图标、主句与返回按钮视为一个整体，在页头和底部导航
之间的可用正文区垂直居中，商品非空状态与结算流程不变。

专项验证通过：`calendar:visual`五档视口，商城组件六档视口×中英文×空/有商品共24组，
`cold-start:visual`四档视口×中英文并完整走过六模块，冷启动单测5项、lint、Web生产构建、
native构建和生产认证合同。证据继续保存在`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/App-Checks/calendar-readability`、
`cold-start`与`shop-redesign`。本轮没有数据库、Edge Function、账号数据或AI合同修改。

功能源码`cdf04b3a41572ea7955f58381b4c3f358ca40c13`已干净推送并从同一提交生成双站。
ChatGPT Sites **v204**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_06ee4bec966081918946554cd23c9e91`；
部署`appgdep_6abd55a5eb988191ae027d30b3b83a23` succeeded。GitHub Pages镜像提交
`137905852084ecee9a1592750b1368abc5deaa9b`，workflow `36759500925` success；211个当前
生成文件复制前后SHA-256一致。两站公开验收通过：入口可访问，每站6项入口/身份关键资源与
本地产物一致，三项Journal引导脚本逐站一致（Pages的`app.js`仅CRLF差异，标准化后相同），
公开`?demo=1`仍停在真实登录页，canonical Supabase为`wxteapvwagvhhtrjrbim`，Pages
`source.json`指向v204与上述功能提交。Sites官方工作流已完成源码校验、构建和源推送；其
Windows Bash打包器仍不能解析`Q:`路径，故继续使用同一官方`prepare-site-build.cjs`与系统
`tar.exe`生成并由Sites原生版本接口接收的313文件制品，没有绕过版本保存/部署合同。

## 130. 首次记录全宽字段与等距聚光（当前版本）

睡眠、情绪、饮食、运动、面部和专注的首次记录继续使用真实表单，但撤销§126中把当前
`.field`临时收窄到252px的规则；该规则会连同真实输入框一起压窄，造成正在引导的输入框与
下方普通字段长度不一致。现在引导只读取尺寸，不再改变字段排版：标题、文字输入、文本域、
带单位输入和选择组均保持记录表单原有全宽。

普通字段的单个聚光孔改为带真实间距的联合边界。左右边界分别落在“输入控件—白色记录卡”
两侧间隙的中点；纵向以当前标题到控件底部为内容区，并优先读取控件底部到下一字段标题的真实
间隙，取一半作为上下相同留白。最后一项使用前一字段的真实间隙，所以孔的上、下留白仍相等；
键盘开合、宿主缩放和字段高度变化继续通过ResizeObserver重算，不使用写死屏幕坐标。

`cold-start:visual`在360×740、375×812、390×844、430×932中英文八组完整走过六模块所有
引导步骤，逐字段断言真实字段/控件仍等于表单可用宽度、左右孔边界位于卡片间隙中线、上下留白
相等且底边位于本控件和下一标题之间。另通过冷启动5项、动作16项、lint、Web生产构建、native
构建和生产认证合同；视觉证据保存在`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/workspace-runs/cold-start`。完整`npm run
verify`的基础单测、媒体反馈五档和相机八状态通过后，仍停在既有
`external-preview:visual`旧`.sports-plan-actions`选择器，本轮未将其误报为引导回归或总套件通过。

功能源码`c4558232d3b532ca8261371e8467f2938e5cb74d`已干净推送，并从同一提交生成双站。
ChatGPT Sites **v203**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_2462f19c76a48191b01274caf01d0874`；
部署`appgdep_6abd051c86b481918f09cee29d97adcd` succeeded。GitHub Pages镜像提交
`63e3d9c42745afb63f266606295678496c1cc1b1`，workflow `36717422209` success；212个
当前生成文件复制前后SHA-256一致。两站只读公开验收通过：入口可访问、每站6项关键资源与
各自本地制品一致、公开`?demo=1`仍停在真实登录页、canonical Supabase为
`wxteapvwagvhhtrjrbim`，Pages `source.json`指向v203及上述功能提交。官方Sites工作流完成
源码校验、review构建和源推送；Windows Bash打包仍不能解析`Q:`路径，因此继续使用官方
`prepare-site-build.cjs`与系统`tar.exe`生成由Sites原生版本接口接收的同一313文件制品。

## 129. 月历四/五/六行自适应与季度卡防重叠（当前版本）

月历页面现在把当前月份的真实周行数写入`data-month-week-count`，并按4、5、6行分别布局。
4行继续保持完整一屏；5行仍以一屏为目标，空间不足时先压缩“本月记录/平均节律”两张统计卡，
再只收紧页头和卡片外围空隙，日期网格仍按真实五行显示。6行不再强塞一屏，也不再缩成难读的
日期格；页面启用隐藏滚动条的纵向手势滚动，底部保留安全内边距，滑到底后季度卡与图例完整
停在五项导航上方。

季度卡取消可被flex压扁的剩余高度轨道，标题、三个月坐标、七行矩阵和“少—多”图例均按
内容自然高度排布。矩阵用真实周列数计算宽高比，所以标题到月份轴至少5px、月份轴到方块至少
5px、方块到图例至少6px，图例不再覆盖最后一行方块。专项脚本覆盖5档视口和4/5/6行月份，
断言4/5行保持一屏、6行必须可滚动且滚到底后季度卡不被底栏遮挡，并保存首屏与滚动后证据。

专项验证通过`calendar:visual`、lint、Web生产构建、native构建和生产认证合同。完整`npm run
verify`中的基础单测、媒体反馈五档与相机八状态通过后，仍停在既有
`external-preview:visual`旧`.sports-plan-actions`选择器；记录页已经迁入Journal iframe，
本轮没有把该既有测试债务误报成月历回归，也没有虚报总套件通过。

功能源码`ab4c90239d0af7a854aa1295d9e21cacbc2dd46b`已干净推送，并从同一提交生成双站。
ChatGPT Sites **v202**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_ebdd7a24fc5c819180b4439537ab1757`；
部署`appgdep_6abcd77dd0bc8191b219b8a342109cca` succeeded。GitHub Pages镜像提交
`37fbc62594e782acb42ec933222e383c4b8f6f3d`，workflow `36697115411` success；212个
当前生成文件复制前后SHA-256一致。两站只读公开验收通过：入口可访问、每站6项关键资源与
各自本地制品一致、公开`?demo=1`仍停在真实登录页、canonical Supabase为
`wxteapvwagvhhtrjrbim`，Pages `source.json`指向v202及上述功能提交。官方Sites工作流完成
源码校验、review构建和源推送；Windows Bash打包仍不能解析`Q:`路径，因此继续使用官方
`prepare-site-build.cjs`与系统`tar.exe`生成由Sites原生版本接口接收的同一313文件制品。

## 128. 季度矩阵全局对齐与坐标可读性（当前版本）

季度打卡不再由14个各自计算高度的周列拼接，而是一个共享列宽、共享七行高度的二维网格；
季度外日期仍占据真实网格位置但保持透明，因此月初月末不会把局部列距或行距挤松。三个月标题
按每个月在本季度实际覆盖的周数计算起点与跨度，不再固定跨四列；月份与星期坐标统一放大到
9px、加粗，并分别增加坐标到方块的横向和纵向间距。标题旁“X天有记录”已删除，记录天数只
保留在无障碍图像说明中。

常用375×812、390×844、430×932尺寸保持月历原有日期行高与呼吸空间；高度不足时只优先
压缩“本月记录/平均节律”两张统计卡。360×740为保证六周月份、季度卡和底部导航仍同屏，保留
最小安全适配。专项脚本覆盖五档视口、四/五/六周月份和跨年季度切换，逐格断言正方形尺寸、
七行全局顶边/高度一致、坐标字号不少于9px、无横向溢出且季度卡不进入底栏。

验证通过`calendar:visual`、lint、Web生产构建、native构建和生产认证合同。完整`npm run verify`
中的基础单测、媒体反馈五档与相机八状态通过后，仍停在§127已记录的旧
`.sports-plan-actions`选择器；当前记录页已迁入Journal iframe，本轮没有把这项既有测试债务
误报为季度/月历回归，也没有虚报总套件通过。

功能源码`bc1c4989f069962a9c198adf02afb1f912a8d66b`已干净推送并从同一提交生成双站。
ChatGPT Sites **v201**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_c9c33465813c8191bd06a6cbc1c2edce`；
部署`appgdep_6abcc878644c819196ed576382d48976` succeeded。GitHub Pages镜像提交
`8b9259d93d130fffb53c5f83ad52823c69bf9c91`，workflow `36690471278` success；212个
当前生成文件复制前后SHA-256一致。两站只读公开验收通过：入口可访问、每站6项关键资源与
各自本地制品一致、公开`?demo=1`仍停在真实登录页、canonical Supabase为
`wxteapvwagvhhtrjrbim`，Pages `source.json`指向v201及上述功能提交。官方Sites工作流完成
源码校验、review构建和源推送；Windows Bash打包仍不能解析`Q:`路径，因此继续使用官方
`prepare-site-build.cjs`与系统`tar.exe`生成由Sites原生版本接口接收的同一313文件制品。

## 127. 待办时长容错、季度打卡、通知空态与资料滚轮（当前版本）

今日待办不再把明确写在任务里的时长交给模型碰运气：`48分钟`、`1小时20分`等表达先由
有边界的本地解析器读取；没有明确时长时再请求认证后的DeepSeek，提示词要求按任务具体情况
给出自然分钟数，不机械地全部取整为5或10分钟。模型把结果包进Markdown或小JSON时也能读取
命名字段；认证、网络或供应方临时不可用时使用明确标记的稳定本地保守估算，不再显示“AI没有
返回有效时长”后把00:00:00留给用户。空任务且时长为零时主按钮切成麦克风“和小猫说说今天
想做的事”，语音转写后沿用同一识别/估算链。待办空态只保留无底色图标和主句并在安排卡居中，
填写区略增高、安排区进一步收紧，页面与底部五项导航仍保持一屏。

通知中心空态删除说明段落与图标底板，只保留图标和“通知箱很安静”，在可用正文区内略偏上
居中；首页快捷入口进入的通知、月历和详细资料页都使用无背景首页图标。月历将原12个月年度
矩阵改成Q1–Q4季度切换，每次只显示三个月，格子放大，季度卡使用月历与底栏之间的剩余高度。
详细资料头卡删除完整度，未设置昵称时回退真实注册邮箱或手机号，内部`@phone.nava.app`别名
不会展示；年龄、身份、睡眠时长和每周运动改为固定约五行、可触摸/滚轮滚动且隐藏滚动条的
站内滚轮菜单。

专项验证通过：待办时长单测4项、`today-todos:visual`中英文10场景、季度月历5个视口、通知
中心4个视口、详细资料4个视口、lint、生产构建、native构建和生产认证合同。完整`npm run
verify`在本轮相关前置单测、媒体反馈与相机检查通过后，仍停在代码之前已存在的
`external-preview:visual`旧`.sports-plan-actions`选择器；当前记录页已迁入Journal iframe，
所以不把总体验证虚报为通过。

账号“绑定/更换邮箱或手机号”没有用纯前端伪入口交付。现有手机号登录以
`手机号@phone.nava.app`为独立Supabase Auth身份；直接调用`updateUser`或复用注册OTP会生成或
指向第二个账号，违反同一身份和历史数据共享合同。真实实现需要追加身份关联服务端合同并部署
Edge Function/可能的迁移；当前站点发布授权不包含这些后端操作，且本轮没有新增文件、迁移、
Edge部署或生产账号改写。

功能源码`2eb1df776e57dec5f8390b7d8a4e69e4367ccfb2`已干净推送并从同一提交生成双站。
ChatGPT Sites **v200**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_146597daaf448191b830f7ebda789280`；
部署`appgdep_6abcbbaddfd88191861bdb7afc436bcd` succeeded。GitHub Pages镜像提交
`1363ebcfa1d637bfb2dc036bbc4a69921e51398d`，workflow `36684815651` success；212个
当前生成文件复制前后SHA-256一致。两站只读公开验收通过：入口HTTP 200、6项入口/身份资源逐站
与本地产物一致、公开`?demo=1`仍停在真实登录页、canonical Supabase为
`wxteapvwagvhhtrjrbim`，Pages `source.json`指向v200及上述功能提交。官方Sites工作流在Windows
能完成源码校验、直接Node构建和源推送，但Bash打包器仍不能解析`Q:`路径；本轮沿用官方
`prepare-site-build.cjs`与系统`tar.exe`生成已由Sites原生版本接口接收的同一制品，没有绕过
Sites保存/部署合同。

## 126. 首次记录标题与输入合并为真实单框聚光（当前版本）

睡眠、情绪、饮食、运动、面部、专注六类首次记录引导继续复用§123的真实填写和完成门槛，
但普通字段不再把标题和输入区切成两个独立透光孔。引导激活时，当前真实`.field`临时收为
252px宽，标题栏、输入框、文本域、单位输入或选择组选项保持同一左边缘；遮罩读取标题栏与
真实控件的联合DOM边界，只生成一个连续圆角孔。字段进入下一步后立即恢复原宽度，没有新增
模拟输入框、写死屏幕坐标或第二套引导页面。

睡眠起止时间仍以完整`.time-range-field`为一个孔；饮食/面部照片和最终确认按钮仍严格沿用
真实控件本身。新增尺寸观察和双帧重测，键盘开合、宿主缩放或控件高度变化后会重新读取边界，
避免高亮停在旧位置。未填写不能推进、照片必须真实进入已选状态、最终按钮才触发保存、强制
重播不污染偏好等§123合同均保持不变。

验证通过：`lint`、冷启动单测5项、`cold-start:visual`的360×740、375×812、390×844、
430×932中英文八组；脚本逐步检查每个普通字段仅有一个孔、孔位等于真实标题与控件联合边界、
字段宽度不超过253px且不铺满表单。另通过桌面六入口48状态、相机8状态、媒体反馈五尺寸、
小猫动作16项、生产构建、原生构建、Sites制品合同、53项原生排除和生产认证合同。证据继续在
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/workspace-runs/cold-start`、`desktop-simulator`、`camera-layout`与
`media-feedback`，未新增仓库文件或后端变更。

功能源码`2f179c121473586fbb5f56c137d17e4edd5112d9`已干净推送并从同一提交生成双站。
ChatGPT Sites **v199**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_cd0460341e7c8191aae4b5a4ac1a04b2`；
部署`appgdep_6abc2aa51f308191ab5b85766e6c7c6c` succeeded。GitHub Pages镜像提交
`9370e7a125dab98437474cdeaf7efa81f854ed87`，workflow `36632385962` success；211个当前
生成文件复制前后SHA-256一致。两站线上`source.json`与5项引导关键资源核验同源，公开
`?demo=1`未出现认证绕过标记，canonical Supabase与生产认证合同保持不变。

## 125. 今日待办固定一屏、时长框与空态收紧（当前版本）

今日待办主页面改为固定四行网格，页面本身明确隐藏纵向溢出；页头、日期标题、填写卡和安排卡
始终留在同一屏，安排超过可见数量时只滚动安排卡内部列表，不带动整个页面。填写区的正文输入
框略微增高，安排卡则使用剩余空间并进一步缩短内边距，底边在四档支持尺寸中都停在五项底栏
上方，不再被底栏盖住。

小时、分钟、秒三个入口移除下拉箭头，框内统一为数字贴左、单位贴右；点击数字所在的整块触区
仍打开§124的单列内联菜单。空态说明缩短为“写下第一件事，让今天有个清晰起点。”并强制保持
单行；空态图标改为无底色的清单图标。安排标题右侧多选入口换为叠页勾选图标，普通态和多选态
都不再使用圆角矩形底色，但仍保留完整40px触控区和可访问名称。

验证通过：`lint`、待办时长合同2项及`today-todos:visual`的360×740、375×812、390×844、
430×932中英文10场景。专项几何断言要求空态与已有事项时页面`scrollHeight`均不得超过
`clientHeight`、安排卡不得进入底栏区域、空态说明必须单行、时长入口不得含下拉SVG且数字必须
位于单位左侧、多选入口背景必须透明。证据继续写入
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/App-Checks/today-todos-loading`。本轮不改数据库、Edge Functions、AI
时长估算合同或账号数据。

功能源码 `f0da47b297e7b3d63d9baa11fd5a97bff299a3d2` 已干净推送并从同一提交生成双站。
ChatGPT Sites **v198**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_f851f01d7fc88191a3766ada9f37aa3c`；
部署 `appgdep_6abc19c1f0008191821735935ff438e9` succeeded。GitHub Pages镜像提交
`386923df43bbaf1830f2c477943cbffa5930f189`，workflow `36623965292` success；211个当前
生成文件复制前后SHA-256一致。两站线上已核验公开`?demo=1`不能绕过真实登录、canonical
Supabase项目一致，6项主入口/样式/身份资源逐字节等于本轮制品，Pages `source.json`指向v198、
上述功能提交和Sites版本。

## 124. 待办内联单列时长与商城页头左右边界校准（当前版本）

今日待办的小时、分钟和秒仍是三个独立入口，但不再打开遮住全屏的三列底部弹层。每次只在
用户所点单位的正下方展开一列可滚动数字菜单，布局、圆角、激活行和使用节奏与睡眠记录页
现有时间下拉一致；选中数字后立即回填并收起，点击外部或按Escape也会关闭。键盘可使用
上下键、Home/End及Enter/空格选择，列表隐藏可见滚动条且不会压缩三个时长入口。1小时2分3秒
的保存和恢复合同保持不变。

积分商城及“我的积分卡”等商城子页继续使用88px/自适应/88px的三栏页头以保证标题几何居中，
但左侧首页按钮不再横向撑满第一栏后把图标居中到偏右位置；按钮本体固定42px并贴齐页头真实
左边界。右侧动作组同样贴齐右边界，所以不同页面、不同动作数量下标题仍居中，左右按钮也都
位于用户所要求的角落安全区。

验证通过：`lint`、商城合同11项、待办时长合同2项、`today-todos:visual`中360×740、
375×812、390×844、430×932的中英文10场景、商城目录/购物车/积分卡/结算及全iPhone机型
矩阵、生产构建、native构建、Sites制品合同和生产认证合同。专项脚本会按DOM几何检查内联菜单
必须正对所点单位、商城首页按钮必须贴齐页头左边界，并保存
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/App-Checks/today-todos-loading/zh-390x844-duration-inline.png`等证据。
本轮没有数据库迁移、Edge Functions部署、账号数据或AI合同变更。

功能源码 `75970f595b79a09d60028b3e1e4bae9b8fb44b10` 已干净推送并从同一提交生成双站。
ChatGPT Sites **v197**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_12e45b76afec8191b84c76816bed88da`；
部署 `appgdep_6abc0ce2fbf481918038532d10854b4b` succeeded。GitHub Pages镜像提交
`bc9b9b7bdbc636d8dea493aa4d7e126755a0d047`，workflow `36617397683` success；211个当前
生成文件复制前后SHA-256一致。两站线上已核验公开`?demo=1`不能绕过真实登录、canonical
Supabase项目一致，主入口与样式资源逐字节等于本轮发布制品，Pages `source.json`指向v197、
上述功能提交和Sites版本。

## 123. 真实填写式首次记录引导与错峰小猫动作（当前版本）

六类首次记录引导已从“只介绍控件、整层点一下就前进”改成真实填写流程。睡眠第一步把真实
`.time-range-field`（“睡眠时间”标题、入睡时间、醒来时间）作为一个完整透光块，不拆出标题，
也不在控件外另画白框；其他普通字段只按真实标题和真实输入区各开一个孔，照片步骤只亮真实
照片入口。遮罩孔使用DOM实际边界且无额外外扩，灰膜覆盖整个手机画布；小猫和气泡处于亮层，
不再给屏幕四周、控件或小猫添加光晕。睡眠对白缩短为“填好睡眠起止时间。跨夜也会自动算好。”，
不显示步骤编号。

每一步都读取真实表单完成度。入睡和醒来时间必须都填好，照片必须真的进入已选状态，普通输入
必须有有效值，专注时长必须大于零；没有完成时，暗区触摸、键盘继续和页面恢复都不会推进。
完成后才出现“轻触屏幕继续”，最后一步只允许真实确认按钮。最终按下会先保存本模块引导偏好，
再触发原短按提交手势，避免页面先跳走而下次又重复弹出。强制重播仍不写偏好或真实记录。

记录页沿用现有Canvas小猫，不引入第二套素材：对白逐字播放时嘴部说话；可继续时在独立时间段
举爪，稍后再点头；等待填写时只偶发轻点头，呼吸和轻摆尾持续。动作互相错峰，不会同时招手、
说话和点头；系统“减少动态效果”开启时关闭这些新增动作并保留静态信息。

专项验证通过：`cold-start:test` 5项、`cold-start:visual` 的360×740、375×812、390×844、
430×932中英文八组（含六模块逐项真实填写、未填不推进、BFCache恢复、键盘压缩视口、偏好持久化、
保存失败重试）、`desktop-simulator:visual` 48状态、`camera:visual` 8状态、`motion:test` 16项、
`media-feedback:visual` 的桌面与四档手机状态、ESLint、生产构建、native构建和生产认证合同。
证据在 `Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/workspace-runs/cold-start`、`desktop-simulator`、`camera-layout`与
`media-feedback`。
本轮未改数据库迁移、Edge Functions、账号数据或AI合同；物理iPhone动态流畅度仍需真机验收。
完整`npm run verify`已通过其前置单测、iOS可移植合同、媒体综合五尺寸和相机八状态，随后仍
停在本轮代码之前已存在的`external-preview:visual`旧`.sports-plan-actions`选择器；当前页面已
迁移到Journal iframe，该旧脚本未同步，所以没有把整套verify虚报为通过。

功能源码 `1f0f742655b13364e762f9e6bc8c2ee041961cb8` 已干净推送，并从该同一提交生成双站。
ChatGPT Sites **v196**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_04dfc451d3a081918dbb67cc43b23c33`；
部署 `appgdep_6abc0181d16481919f256ae0fe28b9d6` succeeded。GitHub Pages镜像提交
`2014cdcec772d0d4feee0801d8ce319c1fc8abd2`，workflow `36611697174` success；211个当前
生成文件复制前后SHA-256一致。两站线上已核验公开`?demo=1`不绕过登录、canonical Supabase
项目一致，主入口、新手引导脚本、记录猫动画和聚光样式与本地发布制品的归一化SHA-256一致；
Pages `source.json` 指向v196、上述功能源码和Sites版本。本轮未执行数据库迁移、Edge部署、
生产记录写入或账号数据变更。

## 122. 桌面校准网格入口移除（双站 v195）

桌面预览机型卡已删除“1 pt 校准网格（10 pt 加粗）”开关，同时清理其本地偏好状态、
`data-calibration-grid`属性、隐藏网格DOM和全部网格CSS；不是只隐藏文字。机型选择、规格参数
翻面和每款iPhone的内部校准数据继续保留。专项桌面脚本新增反向断言，要求按钮、网格节点和
网格数据属性都不存在；48个桌面/手机状态通过。另通过lint、生产构建、native构建与53个
JS/CSS产物排除及生产认证合同。旧`device-preview:visual`仍在本轮代码之前已有的旧宿主
`data-onboarding-step=gender`断言处失败，因为当前初见手记已迁入iframe；没有把该脚本虚报为通过。

功能源码 `4489829361391d767b853b36f4b5c05f11aac398` 已推送并从同一提交生成双站。
ChatGPT Sites **v195**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_790100b269a881918d9cbd01b1683d1e`；
部署 `appgdep_6abbca6b2c3081918fc12ce81dca6fab` succeeded。GitHub Pages镜像提交
`9b5f7e3fd210ea4702e504967334e7b411e7f5b3`，workflow `36582786283` success；211个
当前生成文件复制前后SHA-256一致。两站线上均核验公开`?demo=1`不绕过登录、机型选择器
仍存在、校准网格开关/节点/属性均不存在；Pages `source.json` 指向v195和上述功能源码。
本轮无数据库迁移、Edge部署、生产记录写入或账号数据变更。

## 121. 真实控件聚光与桌面开发栏收紧（双站 v194，当前版本）

首次记录引导不再用一个字段外壳矩形近似“当前控件”。每一步直接查询页面真实DOM：普通
字段分别高亮本字段的真实标题与真实输入区；睡眠分别使用“睡眠时间”标题和当前入睡/醒来
端点；选择题使用真实选项组；照片步骤只高亮真实照片入口；最后一步只高亮真实确认按钮。
SVG遮罩按这些元素的实时几何生成多个独立透光孔，并把浏览器缩放后的坐标还原为393×812
设计坐标，所以不会再出现聚光框横跨下一字段、偏移或像另放一个白色矩形的情况。“想专注
做什么”现在正好是标题一个孔、输入框一个孔，其他字段继续被灰膜压暗；小猫与对白仍独立
明亮。滚动、视口变化都会重新读取真实位置，不使用写死坐标。

桌面右侧开发控制列把“首次登录”移到“外部环境模拟”原来的空位，来电、消息通知、切到
后台、首次登录形成完整2×2；“新手引导”区只保留睡眠、情绪、饮食、运动、面部、专注六个
实际记录引导入口。各模块间距与内边距收紧，尽量一屏显示；内容确实超高时仍可滚轮/触控板
滚动，但浏览器滚动条本身隐藏。记录引导仍使用只读写开发边界：强制重播不写完成偏好，
提交/删除被父页拒绝，不污染长期账号。

验证通过：`lint`、冷启动单测5项、`cold-start:visual`的360×740、375×812、390×844、
430×932中英文八组、`desktop-simulator:visual` 48状态、生产构建、native构建与53个JS/CSS
产物排除、Sites制品检查及生产认证合同。专项测试还会读取SVG孔位，逐像素容差核对专注标题
和输入框的真实DOM几何，并完整点完六类引导以证明不会卡死。证据在
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/workspace-runs/cold-start`与`desktop-simulator`。本轮没有数据库迁移、
Edge部署、生产记录写入或账号清理。

功能源码 `ffcd61037ce5ee3a4e9a99e0bfe1c9a824d6c40c` 已干净推送并从同一提交生成双站。
ChatGPT Sites **v194**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_f475f08d44bc8191b9be5b7afc7001ee`；
部署 `appgdep_6abbc4ef0f4481918d4fd1b632e32095` succeeded，Sites接收314个文件。GitHub Pages
镜像提交 `91dcbc1e1a3f25f1d5f585b04b37e069e0c5282b`，workflow `36579910001` success；211个
当前生成文件复制前后SHA-256一致。线上逐站核验真实登录门、公开`?demo=1`不绕过登录、
首次登录的新位置、六个记录入口、隐藏滚动条及v4引导脚本哈希；Pages `source.json` 指向
v194和上述功能源码。

## 120. 首次记录引导逐字动画死锁修复（当前版本）

首次记录引导此前监听 `#screen[data-scene]` 的全部属性写入，而主动画会在每一帧重复写入
相同的 `entry` 场景。监听器因此持续清空并重启逐字动画，气泡长期停在首字符“1”，
`speechReady` 永远不能开放；最高层透明引导层又拦截全部触摸，用户表现为整页卡死。

当前实现只在场景值真正变化时重绘引导。文字播放期间的第一次触摸会立即补全本句，下一次
触摸才推进；独立看门计时、页面挂起/恢复处理和异常自动撤罩保证引导内部故障不能永久锁住
记录表单。异常撤罩不会把引导伪记为已完成，用户下次仍可重新经历必需步骤。静态模块查询版本
同步更新，避免公共浏览器继续使用旧引导脚本。

新增真实触摸回归会在正常动态效果下连续24次写入同一场景，断言逐字内容仍前进；随后模拟
播放中触摸补全、第二次触摸推进及BFCache式页面挂起/恢复。`cold-start:visual` 的
360×740、375×812、390×844、430×932中英文八组全部通过；`cold-start:test` 5项、ESLint、
生产构建、Sites制品与生产认证合同通过。证据仍写入
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/workspace-runs/cold-start`。本轮不改数据库、Edge Functions、账号或记录数据。

功能源码 `37f7c3ee07f6e47343b7405c9c925f99c540aeb9` 已干净推送并从同一提交构建双站。
ChatGPT Sites v192：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_fea663f85eb8819184074208c8135b71`；
部署 `appgdep_6abb63ff9d4c8191a04acb6e9b683435` succeeded。GitHub Pages 镜像提交
`695e6ca2879bc337afdbfb22da0515286002f856`，workflow `36535156338` success；211个当前
生成文件复制前后SHA-256一致。两站公开入口HTTP 200、真实登录门、`?demo=1`拒绝、canonical
Supabase项目、v3静态模块缓存版本及死锁恢复代码均通过线上核验；Pages `source.json` 指向
v192和上述功能源码。

## 119. 今日待办页头、五项底栏与时间滚轮纠偏（双站 v191，当前版本）

今日待办页头现在只显示居中的“今日待办”/“Today's to-do”，左侧为无底首页图标，右侧保留
三点菜单；样式与自动验收均禁止旧 `NAVA TODAY` 眉题重新出现。页面底部强制保持首页同款五项
导航，360×740 到 430×932 的中英文空态及有两项内容状态均留出安全距离。

时间由一个看似静态的整块区域拆为小时、分钟、秒三个独立可点入口，每项都有下拉箭头；点击
任一入口都会打开真正可触摸滚动的三列滚轮，并把键盘/辅助焦点落到用户所点的单位。滚轮弹层
修正为左侧关闭、中间单行标题、右侧对称留位，确认后仍精确保存到秒。

验证通过：`npm run lint`、`todo-duration:test`、`navigation:test`、`today-todos:visual` 10场景、
生产构建、Sites制品及生产认证合同。四基础视口×中英文均断言单行页头、无旧眉题、五个底栏
按钮、三个滚轮入口、初始滚轮单位和1小时2分3秒持久化；滚轮与页面截图位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/App-Checks/today-todos-loading`。功能源码
`adaa68a293fd9a1b954efb6e65de2d6b7e16a7ca`。Sites v191：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_d987c7ba84848191842b5d21d151611a`；部署
`appgdep_6abb5867899c8191bda79e77faef315b` succeeded。Pages镜像
`9e23d053765af4216487245dc74232a116c465ff`，workflow `36530628156` success；211个当前生成文件
复制哈希一致。两站公开登录门、`?demo=1`拒绝、canonical Supabase、6项关键资源哈希与Pages
`source.json`同源检查通过。本轮没有数据库迁移、Edge部署或生产数据写入。

## 118. 聚光式首次记录与同轮界面整体验收（双站 v190，实现保留）

首次记录不再用浮动说明卡遮挡页面。六模块首次进入时覆盖半透明灰膜，只让原画小猫、
小猫对白和当前真实表单控件保持明亮；小猫对白逐字显示完成后，才允许轻触屏幕任意位置
进入下一步。引导没有“跳过”、上一步或独立下一步按钮；完成整段引导才写现有
`journal_preferences` 偏好，未完成退出下次仍会继续。右上角三点菜单可主动重开。引导只讲解
控件，不代填、不提交、不生成记录。饮食/面部首次记录把照片区合并为一个加高的“选择照片”
入口，点击进入真实拍摄页，并保留相册选择；拍摄弹层在最小手机宽度仍保持44px以上实际触区。

中央加载页改为独立绘制的极简品牌猫，而不是复用现有GIF或粗糙线稿。蓝色尾巴与背部使用同一
连续色面并共用外轮廓，呼吸动画以横杆为锚，避免填色像第二图层错位；左右摆锤与逐点出现、
整体清空的省略号循环保留。今日待办补齐小时/分钟/秒滚轮、日期切换、批量选择删除、底部五项
导航及云端删除核验；添加卡片页放大并扩充8行中英文文学文案，使价格紧贴按钮；商城标题保持
几何居中、商品卡收紧名称/积分间距与加号、详情说明补足一屏但不伪造商品事实。

验证已通过：冷启动单测5项；今日待办时长单测2项；商城合同11项；导航11项；ESLint；生产
构建；`auth:verify:production`；`cold-start:visual` 四基础视口×中英文；`camera:visual` 四基础
视口×横竖拍摄共8状态；`media-feedback:visual` 1365桌面与四手机视口；`today-todos:visual`
10场景；积分卡11场景；商城视觉专项。证据位于 `Q:/NAVA-Workspace/NAVA-App/Build/TestRuns`。全仓
`npm run verify` 已通过当前媒体/相机链路，随后停在历史 `external-preview:visual` 仍寻找已由
journal iframe替代的 `.sports-plan-actions`；未把整仓记为通过。真实相机、真实DeepSeek响应和
物理iPhone触控仍需各自边界验收。本轮未执行数据库迁移、Edge部署或生产账号写入。

功能源码 `ec0bbdd9616abfeb39f7ac9f94a17a0df42ed9dc` 已推送并从同一干净提交构建。Sites v190：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_f348441435a48191a2241cfd665f55a7`；部署
`appgdep_6abab10ba5648191bb038b4c3e093bf7` succeeded。Pages镜像
`405b5d859926bfc78fef7a77b0a3014a4bbdeb35`，workflow `36465304441` success；211个生成文件
单向复制并逐项 SHA-256 一致。两站公开登录门、`?demo=1` 拒绝、canonical Supabase、各6项
关键资源哈希、Pages `source.json` 同源检查、新聚光引导脚本与加载猫资源均通过线上核验。

## 117. 今日待办一屏重排与 DeepSeek 时长预估（双站 v189，实现保留）

今日待办按用户截图反馈重新收紧为一屏式结构：主标题改为单行“写下今天要做的事。”并移除
说明段；表单标题改为“待办事项”；正文输入区加高；时间改为小时、分钟、秒三项同一整行；
“写进今日待办”成为无加号的整行文字按钮。卡片右上角新增无底时钟按钮，填写事项后可调用
现有已认证 `ai-chat-reply` 边界，由 DeepSeek 返回严格的 `DURATION_SECONDS=<整数>`，前端只在
provider确认为DeepSeek且结果为1–359999秒时采用，否则显示真实错误，不伪造AI估算。演示模式
明确不调用真实AI，也没有把模型密钥放进前端。

待办列表会显示精确到秒的预计时长，并把该时长映射到现有专注建议。现有云端 `tasks` 合同只有
分钟字段，因此当前设备缓存保留秒值，云端继续保存向上取整后的分钟；跨设备重新同步时会从分钟
恢复为整分钟。此次未获授权新增数据库字段，故没有执行迁移、Edge部署或生产数据写入。

验证通过：`npm run todo-duration:test`、`npm run today-todos:visual`、`npm run navigation:test`、
`npm run lint`、`npm run build`、`npm run sites:artifact:test` 与 `npm run auth:verify:production`。
360×740、375×812、390×844、430×932中英文空态/写入/时长/完成交互通过，证据位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/App-Checks/today-todos-loading`。真实登录后的DeepSeek生产响应和物理iPhone
触控仍需人工边界验收；自动发布检查没有冒充真实账号调用。

功能源码 `f6200e0774b6f81c45e16795edcd931879325ded` 已推送。Sites v189：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_d2e463932a248191a31452c73fc22bab`；部署
`appgdep_6aba8ed742b88191b0035568e52f01b6` succeeded。Pages镜像
`5b8afe9e630fad83d53ad815010f7ce50840c2af`，workflow `36447963017` success；210个生成文件逐项
SHA-256一致。两站公开登录门、demo拒绝、canonical Supabase、6项关键资源哈希与Pages
`source.json`同源检查通过，且两站线上App资源均包含本版单行标题与DeepSeek预估状态。

## 116. 冷启动困扰页五行选择（双站 v188，实现保留）

“哪件小事，让你有点困扰？”页由两列改为五条单列选择：四个目标相关答案和“还不确定”
各占一行、同宽左对齐，图标、选中勾、纸张、小猫、花饰、签语和分页结构保持原版。行高与间距
同时收紧到可读的44px以上触控区，短屏及英文长文案不与底部署名或下一步按钮重叠。

专项检查新增五项数量、单列x坐标、同宽及逐行不重叠断言；360×740、375×812、390×844、
430×932中英文8组均通过，另通过冷启动5项单测、ESLint和生产构建。功能源码
`d458d5be4fe19533c593924d8943bf416bdb4f70`。Sites v188：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_9632051b69ec8191be87beb5fb494ca0`；部署
`appgdep_6aba85a470988191b725e807bfece04d` succeeded。Pages镜像
`3bba092eb8d38e575561ba84085da3dab9cdf434`，workflow `36443021289` success。
两站公开onboarding均返回200并含单列/行高规则；公开登录门、demo拒绝、canonical Supabase、
各6项关键资源哈希与Pages `source.json` 同源检查通过。未改数据库、授权、账号或冷启动答案合同。

## 115. 首页独立今日待办与中央小猫加载动效（双站 v187，实现保留）

首页右侧展开列原扳手“功能导航”入口改为清单图标“今日待办”，直接进入独立全屏书写页；
积分商城继续使用同列独立购物车入口，不与待办复用按钮。待办页固定返回首页，底部主导航
暂隐，避免返回栈来回跳转；中英文均提供大号多行书写区、可选时间、当天列表、完成勾选和
事项正文直达专注。这里只筛选设备当天，仍复用既有 `tasks`/`addTodo`/`toggleTodo` 事实源、
离线缓存与共享同步，不新增另一套待办表、不虚构保存成功，也不因写待办额外发积分。

会话恢复、认证等待和记录iframe准备态共用新的中央加载场景：浅冰蓝连续背景、代码内简笔
小猫、三球悬挂装置，左右球按交替摆锤时序运动，小猫尾巴/招手线轻动；Loading后的三点
逐个出现，随后同时清空再循环。`prefers-reduced-motion` 下停止摆动并保留完整静态信息。
错误态仍显示真实错误与重试，不用无限加载掩盖失败。没有新增位图、远端素材或后端迁移。

专项 `npm run today-todos:visual` 覆盖加载动画、记录准备态、360×740、375×812、390×844、
430×932中英文待办写入/时间/完成/刷新恢复/返回/无横向溢出；首页专项继续覆盖四基础视口与
18款目录iPhone。证据在 `Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/App-Checks/today-todos-loading` 与
`home-widget-inline-editor`。物理iPhone、真实账号云端写入及系统减少动态效果仍需人工边界验收。

功能源码 `e76e0bacea9920cc2c2044e7924ea082d161ae8d` 已干净推送并发布双站。Sites v187：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_73bd8587cac48191b910fe9c48eee243`；部署
`appgdep_6aba7e670c388191b7efbda45c0b591e` succeeded。官方workflow完成源码校验与推送；
其Windows打包仍把反斜杠交给Bash，沿用已验证的Windows tar恢复，归档312文件并由Sites接收。
Pages镜像 `2c26f0ba682b72a69b93d0afc12b776055fff9cd`，workflow `36439283206` success；210个
生成文件单向复制且逐文件SHA-256一致，旧hash产物未删除。两站各6项关键资源哈希、公开登录门、
`?demo=1`拒绝、canonical Supabase项目和Pages `source.json` 同源检查通过。全仓verify仍在旧
`media-feedback:visual` 相机按钮选择器超时；旧总交互脚本还停在已被v186 iframe替换的gender选择器，
两项均未虚报通过，也未扩大本轮功能范围。

## 114. 冷启动分步新手引导与原版问卷复用（双站 v186，当前版本）

2026-09-28视觉纠偏：用户指定原“闲下来，你喜欢什么？”页为唯一模板。新增目标、
困扰、授权三页已改为直接扩展 `apps/web-mobile/public/journal/onboarding.html`，不是另画相似组件。
原背景、手写字体、原画猫图层/书写动作、纸纹、花饰、气泡和连续翻签保持共用。
移除 `ColdStartSetup` React覆盖层；顺序为七题→目标→困扰→授权→同一本手记汇总。
三页右上角无底三点菜单提供上一页/语言。授权默认false，汇总可修改全部十项；
旧账户缺少新增问题时，最终按钮带到缺失项。原七字段profile合同不变，新增答案仍
写既有coldStart JSON；更换目标清除不匹配困扰；按账号恢复新增页草稿；失败重试
重新读取最新草稿，iframe选定语言不被宿主旧语言覆盖。独立未嵌入问卷仍为原七题。
本轮只改前端，不执行迁移、Edge部署、生产账号写入或清理。

本轮验证：原模板中英文四尺寸视觉/最终提交；390双语完整十项流程、刷新恢复、
切换目标清除困扰、授权开关、保存失败重试；五尺寸实际APP外壳与桌面首次登录
无写入预览。证据 `cold-start/original-*.png`、`shell-original-*.png`、
`full-flow-390-v186.json`、`notebook-report.json`。冷启动5项单测、导航11项、
授权4项、ESLint、TypeScript、构建、Sites产物与生产认证合同通过。全仓verify仍在
旧相机media-feedback:visual按钮选择器超时，见 `cold-start/verify-v186.log`。
未使用真实账号写入代替隔离HTTP测试，也未完成物理iPhone验收。
v186双站已发布：功能源码 `add490bdeae4f43b0b2d35527bbd464a6adfc991` 干净推送后构建。
Sites版本 `appgprj_6a5de710811c8191af8ce2681358d518~appgver_05b1ba7c132c8191b0c13d6a2105b3ea`，
部署 `appgdep_6aba6c1576f88191b0fd27bdbdfe513e` succeeded。官方workflow完成构建/源码推送，
Windows打包仍用官方prepare helper+Windows tar恢复；归档311文件。Pages镜像
`a424117430b2202f31639a4c795f9e5cd253a874`，workflow `36429229057` success。
209个生成文件单向复制哈希一致，未删除旧部署产物。两站各6项主资源哈希、公开登录门、
demo拒绝与canonical Supabase项目检查通过；两站onboarding.html经换行/Cloudflare
已知注入归一化后与源码完全一致。收据 `cold-start/public-release-v186.json`、
`cold-start/public-notebook-v186.json`。以下为v185首轮实现背景及历史发布收据。

用户要求第一次记录必须是新手引导，并保留合适页面右上角三点菜单。本轮不重做六模块
记录链路：在原journal表单上叠加小猫引导、字段高亮、逐步提示、跳过和三点菜单重开。
未记录过该模块且未跳过时自动进入；首页功能导航的“新手引导”可主动进入，已有记录时
会开新表单，已有专注计时不会被重置。新手按钮绝不代用户提交表单或创建记录。

原七题初见手记后接目标、对应困扰、两项独立可选授权。新用户授权默认false；复查时
使用当前专用授权列优先于旧JSON，避免撤回后被悄悄重新授予。目标/困扰存在既有
profiles.onboarding_answers.coldStart，目标同步profiles.goal；草稿账号隔离，最终
保存失败保留，成功才清除并跳“一起开始”。本轮无数据库/Edge部署、生产账号写入或清库。

第一条各模块记录真实RPC成功并结束庆祝后，显示已保存事实、模块对应解释、下一步及
不确定提醒；这不是伪造AI输出，原有真实AI回顾保持原状。首次反馈层让底层iframe inert，
键盘不会穿透。示例周报不写历史，有常驻非本人数据标识；进度按真实记录不同日期计数，
不把问卷/访问计为记录。独立页面沿用浅冰蓝、趴卡小猫、纯图标返回/首页与统一三点菜单。

范围：实现首次问题增补→目标相关入口→六模块分步操作→真实保存后反馈→示例周报。
完整需求里的目标专属完整周报、首次综合分析说明、Day2–3复用、长期个体基线/自适应
提醒尚未全量实现；健康连接只沿用现有profile入口，未宣称浏览器可读HealthKit。

验证入口：`npm run cold-start:test`、`npm run cold-start:visual`、
`node tools/verify-cold-start-shell.mjs`。证据在
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/workspace-runs/cold-start`：360×740、375×812、390×844、430×932
中英文实际组件/HTTP边界，以及四手机+1440桌面APP外壳、灵动岛/底部间距检查。
390额外覆盖六模块指引、专注时长、缩小键盘视口、保存失败重试、问卷只最终写入一次。
构建、TypeScript、ESLint、导航、隐私合同与生产认证合同通过；全仓verify仍在
旧media-feedback:visual相机按钮选择器超时，日志完整保留，不记全仓通过。
真实账号最终保存、真实AI/设备授权和物理iPhone未由隔离测试替代。

功能源码 `65c6dcdd7828c1f2795151da48e66a90e5d4d60f` 干净提交推送后构建双站。
Sites v185：`appgprj_6a5de710811c8191af8ce2681358d518~appgver_35b82793056c8191b2780cc83dc02dcf`；
部署 `appgdep_6aba6230638081919b4b8785c579d029` succeeded。官方workflow Node命令完成
构建、产物检查与源码推送；Windows打包反斜杠问题沿用官方prepare helper+Windows tar
恢复，303文件归档被Sites接收。Pages镜像 `fb1b2453949079278fbebf726599b90dcffd52c2`，
workflow `36424311757` success；201生成文件单向复制且逐文件哈希一致，旧产物未删除。
两站各6项主资源哈希、公开登录门、demo拒绝和canonical Supabase身份通过，另核对
两站共8项journal引导源码资源。`verify-shop-public.mjs`改为发现包含Supabase身份的
实际chunk并核对线上哈希，不依赖构建器恰好输出supabaseClient文件名；没有放宽断言。
发布证据：`cold-start/public-release.json`、`cold-start/public-guide-assets.json`。

## 113. 管理员全页商品编辑与双语目录（双站 v184，上轮版本）

管理员首页删除重复的“选择管理功能”介绍卡，首页图标无底，三项入口图标32px、标题20px，
菜单与表单输入16px。通知表单随可用屏幕伸展，内容区填充余下空间；短屏和键盘缩小视口时
保留纵向滚动，不以裁切实现一屏。保留商品管理原“发布商品”和右上角菜单。

新建/编辑商品改为同一独立页面，返回明确指向商品管理；未保存修改离开前确认。
大图单张原生横向滑动/scroll-snap，左右44px按钮和键盘补充操作，末页为添加图片。
最多6张、每张8MB；上传中禁用表单，部分失败保留已完成图片，完成后显示第一张新增图。
中英名称、品牌、说明成对，标识、价格、库存、上架状态均一行一个；保存后才更新列表。
商品列表有编辑、删除两按钮；删除确认后走可恢复归档，失败保留商品。

独立授权的 `202609280002_admin_product_catalog.sql` 已应用，与迁移历史同事务提交。
账号/积分/订单/商品保留；待上架可见但无法购买，前后端双重约束，归档保留历史订单。
旧商品未填的英文/品牌保持空值，英文商城暂回退原文，管理员下次编辑须填全中英字段。
未夹带 `202609270001`；未部署Edge、改权限、群发通知或消费真实积分。合同见app-backend。

本地PostgreSQL37项检查通过；管理员外壳23组机型导航通过。中英文各五尺寸（320–430）的
编辑/上传/滑动停稳单图/保存失败重试/删除取消与失败/双语商城/待上架禁购/失效购物车移除
均通过；390宽额外模拟键盘缩小视口。商城全流程与18款机型回归、TypeScript、全仓ESLint、
生产认证和共享后端合同通过。证据在 `Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/admin-catalog`、
`admin-console-navigation` 与 `points-shop-checkout-v3/app`；物理iPhone及真实账号写入未替代用户验收。
全仓verify已实际执行，仍在旧 `media-feedback:visual` 相机按钮选择器超时，不能记作全通过。

功能源码 `4073842eb29d225167f06908a2f5b2570aa036fe` 干净提交并推送后构建两站。
Sites v184：`appgprj_6a5de710811c8191af8ce2681358d518~appgver_cfd85b3ca87481918ce3d7b391515a6d`；
部署 `appgdep_6aba546c7f9c8191a8cf4a28ba5da250` succeeded。官方workflow构建/产物检查/源码推送
成功，打包仍受Windows反斜杠交给Bash影响；使用同包官方prepare helper与Windows tar完成，
307文件经Sites接收。Pages镜像 `4a90b33c57462d6b1b5683d097db7c3a0188af41`，workflow
`36418112011` success；207文件单向复制且逐文件哈希一致，旧产物保留。
两站公开登录门、公开demo拒绝、canonical Supabase身份和各6项关键资源哈希均通过，
Pages来源收据为同一功能提交。线上回执复制到 `admin-catalog/public-release.json`。

## 112. 独立滑动加卡页（双站 v183，上轮版本）

卡包的“添加卡片”导航到 `points-shop-add-card`，不再在卡包底部展开卡面网格或确认弹窗。
新页标题为“添加卡片 / Add card”，只展示尚未拥有的设计，原生横向触摸滚动和scroll-snap
每次落定一张全幅卡；鼠标拖动、方向键及44px分页点提供补充操作。名称、五行中英场景描述、用户指定署名“张驰”和10 XP
价格跟随当前卡面同步。返回键明确回卡包，不依赖易循环的历史返回；独立页暂隐底部主导航，
保留自身添加按钮与安全边距，小屏允许纵向滚动，不裁掉说明或操作。
价格与添加按钮固定为相邻的底部一组，中英文都不在两者之间留大空白；英文优先苹果系统字体，
非苹果设备回退Helvetica Neue/Arial，不复制或分发苹果字体文件。

沿用 `nava_unlock_reward_card_skin` 真实原子扣费，没有数据库/Edge部署。余额不足只浏览；
滑动未落定或请求进行时禁用添加，同步mutation锁阻挡重复点击，失败保留当前页与request key，
重试复用。服务端成功后才更新共享余额、当前卡与卡包并返回，已拥有卡不再进入待选列表。
不改商品结算、卡面素材或三张免费卡规则；没有新建账号、消费真实积分或生产订单。

新增 `npm run cards:visual`：五尺寸（320–430）×中英文原生触摸滑动，13组场景涵盖单卡
几何、文字同步、指定RPC参数、余额、双击/失败重试、鼠标/键盘、0积分和全部拥有。
证据：`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/card-gallery`。四基础尺寸真实APP外壳/商城全流程
继续由 `shop:visual` 验证。物理iPhone与真实账号付费操作不由本地隔离测试替代。

TypeScript、全仓ESLint、11项商城合同、PostgreSQL积分卡合同、生产认证合同和Sites产物
检查通过。整套 `npm run verify` 已执行，但仍在历史 `media-feedback:visual` 的旧相机按钮
选择器处超时退出1；未放宽或跳过该断言，也不将整套回归记为通过。日志见上述证据目录。

最终版 `shop:visual` 通过：四基础视口完整商城/加卡/结算流程、18款目录机型结算回归，
另增桌面加卡页顶部安全区、隐藏导航与价格紧邻按钮检查；13组加卡专项中英五尺寸均通过。
已人工查看最终中英文画廊、短屏与桌面外壳截图。真实账号加卡/扣分没有代替用户执行。

功能源码 `d4e9ecbb818c1fc8a7afd2168665d3c9e1c6ce34` 干净提交、推送后分别构建两站。
Sites v183：`appgprj_6a5de710811c8191af8ce2681358d518~appgver_cb4f238930d88191afc2df97354a28c6`；
部署 `appgdep_6aba435a22688191bdfd1d93b6dc5ffd` succeeded。官方脚本打包阶段仍受Windows
反斜杠/Bash兼容问题影响，改用同包官方prepare helper与Windows tar；307文件验证接收。
Pages镜像 `5aea45c85f6796d24d04668a55f1ca041c25776c`，workflow `36410887498` success。
207个生成文件单向复制且哈希一致，未删除旧产物。两站公开登录门、公开demo拒绝、canonical
Supabase和各6项关键资源哈希通过；来源同一功能提交，收据在 `card-gallery/public-release.json`。

## 111. 结算视觉纠偏（双站 v182，上一版本）

确认卡片和小票删除人为倾斜/横移；确认横卡与明细使用相同356px上限和容器宽度，卡高按
1.62比例变化。明细统一16px、积分22px，新增时间，多商品逐项列名而非概括为“小礼物”。
时间固定为进入本次确认页的设备时间，票据沿用，不冒充服务端订单创建时间。所有阶段删除
解释性副标题，确认中保持卡片/明细，按钮收缩为等待圆点，成功响应后才进入终端动画。

`ShopPaymentTerminal` 按视频低角度透视重建白色厚底壳、深青面板、12键、后部纸卷和所选
卡面，采用同一等距平面；卡片从左上接近感应区后停留，2.2秒之后描画勾号，3.2秒进入
Order Placed，标题在机器下方。保留用户继续边界；打印纸经过固定出纸口真实向下平移，
文字随纸移动，不再做静态内容揭幕。纸张水平居中，印章与时间/订单码分列，不遮挡。
小猫/按钮动作保留，长票据可触摸或键盘滚动，固定完成按钮不被挤走。

专项验证：11项商城合同、TypeScript、专项ESLint；四基础视口完整交互、18款机型配置、
桌面状态栏连续画布；新增 `npm run shop:motion` 覆盖中英文×5尺寸（含320×568）、
多商品长文本、设备时间稳定、纸张和文字同步位移、感应先于勾号。截图/报告保存在
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/workspace-runs/points-shop-checkout-v3`。这些证明布局/时序，不能称为
与参考逐像素一致或物理iPhone验收。生产认证合同通过；整套verify仍卡历史相机测试旧按钮。
本轮不改数据库或Edge、不消费真实积分，不创建生产订单。

工作区已按用户授权同步到线上源码。此前13个已跟踪文件及5个未跟踪文件的积分v3/AI改动
完整保存在本地stash `b3bb8d32f58a73d5c9913446127f813096509797`，并有持久本地tag
`codex/preserved-growth-ai-before-checkout-repair` 防丢；没有删除、发布或混入本次功能。
后续恢复须与当前main逐项合并，不能直接覆盖App、package和文档。唯一编辑源仍为主工程。

功能源码 `bb19a3b5942fb50b4070312cbc8aa10d311cd112` 已推送并生成两个生产产物。
Sites v182：`appgprj_6a5de710811c8191af8ce2681358d518~appgver_d382b3a6e9f8819198ff661112e50e71`；
部署 `appgdep_6aba38c424d48191958ed0b84d58005d` succeeded。
官方打包入口仍有Windows反斜杠传给Bash的问题；保留已验证build，使用同包的
`prepare-site-build.cjs`校验/复制到专属空目录，再Windows tar打包，307文件经Sites接收。
Pages镜像 `3bd15623be63195b7c8276b6cf499d985b26e7bd`，workflow `36406272129` success；
207个生成文件复制哈希一致，`source.json`指向同一功能源码/v182。两站公开登录门、demo拒绝、
canonical Supabase身份和每站6个关键资源哈希通过。未代替用户登录或执行真实兑换。

## 110. 结算竖卡选择、确认订单与终端动画（历史，视觉描述由§111纠正）

结算链路已按用户视频的第一轮关键帧重新拆分为人工可控的四段：竖卡 `Choose Card`、横卡
`Confirm Order`、刷卡终端处理和 `Order Placed`，随后用户继续进入小票打印与完成。选择页
保留按钮上方的三枚分页反馈点，活动点为短圆角矩形；卡片放大为约0.60宽高比。卡外不重复
总积分、卡名、序号或说明副标题，中文按钮为“使用这张卡片”，英文按钮为 `Choose Card`。

选择后不会立即扣分，而是先进入确认订单页。所选卡在这里由竖版自然转为约1.62宽高比的横版
实体卡，并明确显示卡片、商品、数量和使用积分；只有用户点击 `Continue` 才调用原有真实
`nava_checkout_reward_cart` 链路。服务端返回真实结果后，横卡从左侧进入三维终端、屏幕出现
绿色勾号，再停在 `Order Placed` 页面。用户再次点击 `Continue` 后，小猫按下打印机按钮，
票据由短到长吐出并盖章；最后的 `Done/完成` 才退出结算。旧的自动一路播放到礼物完成页、
旧的双按钮返回逻辑及前端积分弹窗均不再参与这条流程。

视频 `C:/Users/zju20/Desktop/积分购物.mp4` 已按0–19秒第一轮逐秒抓帧复核；参考证据位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/points-shop-reference`。普通动态在360×740、375×812、
390×844、430×932逐阶段验证；目录中的全部竖屏iPhone配置以减少动态模式验证确认页、
Order Placed、票据和安全区。自动验收还检查分页点数量与选中态、竖卡/横卡比例、商品/积分/
卡片真实内容、终端与票据不越框、打印小猫和按钮动画均生效。证据位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/points-shop-checkout-v2/app`。本轮没有修改数据库、Edge
Function、账号、积分余额或订单合同。

功能源码 `c2dd6a0358b645f35c4f79d16ba324ed882b9aac` 已发布为 ChatGPT Sites v181；version ID
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_fad9876715d48191a69e10aa74ebcfdd`，
deployment `appgdep_6aba2c5701e48191a3c2c3c264676906` succeeded。GitHub Pages 镜像提交
`e8a5a8611c5ec71a339e388ccd44c0f75de22155`，workflow `36400822806` success；`source.json`
指向同一源码和 v181。公开验证器确认两个入口均保留真实登录门、canonical Supabase 项目，且
每站6个关键资源哈希与对应本地构建一致。

## 109. 结算卡片滑动环与状态栏连续背景

结算前的积分卡不再纵向堆叠，也不依赖逐张点击。卡片现在位于原生横向滚动轨道中，手指拖动后
通过 `scroll-snap` 把最近的一张吸附到中心；中心卡完整放大，两侧相邻卡保留可见边缘和轻微
透视，形成视频参考中的环形队列感。卡名、序号、页点、选中态和“使用这张卡”提交值全部由
滚动中心同步；点击侧卡、页点以及键盘左右键仍作为无障碍补充，而不是主要交互。三张卡仍共享
同一真实积分余额，滑动和换卡不会扣分。

桌面手机模拟器原先由外层页面保留59px系统安全区、内层结算页再绘制渐变，导致灵动岛整行与
页面主体出现明显色带。本轮只在结算全屏态取消外层留白，把同等安全距离移入同一个渐变画布；
状态栏、灵动岛周围和页面主体因此由一层背景连续覆盖，标题仍保持在传感器下方安全位置。原生
移动视口的安全区逻辑不变。

验证：10项商城合同、TypeScript、专项 ESLint、生产认证合同和 review 构建通过；
360×740、375×812、390×844、430×932 均实际滑到第二张卡，核对中心吸附、两侧露卡、真实
选中同步、无横向页面溢出及完整兑换流程。1440×1080桌面模拟器额外核对结算画布与手机框
同顶、同高、0外层顶部留白及标题/灵动岛间距。证据位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/points-shop-checkout-v2/app`。完整 `npm run verify` 仍仅停在
历史 `media-feedback:visual` 等待已移除的“前置拍摄”入口，与本轮商城代码无关。本轮没有修改
数据库、Edge Function、账号、积分余额或真实订单。

功能源码 `32a95018eda97fa166de7a68b2cbc95603eb73c2` 已发布为 ChatGPT Sites v180；version ID
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_f487c9a800948191966bcbfcc7dd87d0`，
deployment `appgdep_6aba1cdefe8c8191a0854afab9155618` succeeded。GitHub Pages 镜像提交
`90eb8fd1d46c99bc30e293daeaa26ebc9ecff1b4`，workflow `36394336380` success；
`source.json` 指向同一源码和 v180。两站公开入口、真实登录门、canonical Supabase 身份及
各自6个关键资源哈希均通过。

## 108. 积分卡页无底图标与一屏三卡排版（双站 v179）

商城目录及其子页的右上角“积分卡／购物车”改为同一行横向排列；房屋、积分卡、购物车均为
透明无底图标，仍保留44pt左右触控区和按压反馈。积分卡管理页属于当前终点页，右上角只显示
透明三点按钮，暂不伪造尚未确定的菜单项；左上角房屋仍直接返回首页。此前右侧图标纵向排列的
原因是通用 header 网格选择器覆盖了局部 flex，本轮用组件级选择器收口，不依赖截图位置补丁。

共享总额度标题、数值和 XP 单位已放大。三张默认卡的高度按可用竖屏高度连续伸缩：360×740
短屏保持紧凑，430×932 长屏放大到接近180px；第三张卡始终在底部导航上方保留至少8px的
机器校验距离，实际截图仍有可见呼吸空间。短屏只隐藏共享额度的辅助说明，不隐藏额度、卡片
名称或操作。卡片点击、添加卡片和真实共享余额合同未改变。

验证：10项商城合同、TypeScript、专项 ESLint、生产认证合同、Pages/Sites生产构建和 Sites
归档检查通过；360×740、375×812、390×844、430×932 实跑目录图标、管理页三点、三卡尺寸、
无横向溢出及卡片/底栏间距。证据位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/points-shop-checkout-v2/app`。本轮只改前端及回归检查，未应用
数据库迁移、未部署 Edge Function，也未替用户解锁卡片或消费积分。

功能源码 `9c5b0296bdae5bde64347cae984686abe20f1ecc` 已发布到 ChatGPT Sites v179；version ID
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_cccce73ab70481919900b2085ca4a3d8`，
deployment `appgdep_6aba0eb35a908191acccca55a47c7d10` succeeded。GitHub Pages 镜像提交
`fdc21d7d4e9f85c196a705cdca54616b9864c706`，workflow `36388819863` success，`source.json`
指向同一源码与 v179。两站公开入口、真实登录门、canonical Supabase 身份以及各自6个关键
资源哈希均通过。

## 107. 积分卡共享额度、卡片管理与新增卡面（双站 v178）

卡片不再被解释为独立钱包。一个账号只有一份积分余额；无论使用哪张卡兑换商品，均从
`nava_reward_points_balance()` 的同一余额扣除。三张默认卡为薄荷成长、暖光陪伴和星夜灵感，
免费且初始可选。商城右上角新增独立“我的积分卡”入口，卡片管理页可切换当前卡；结算页读取
同一套已解锁卡片并默认选中账号当前卡。新增卡片每张固定10 XP，成功后立即设为当前卡。

新增三张 imagegen 卡面：薰衣草阅读、海风画室、晚霞花园。六张卡均为小猫实际参与环境的
全幅插画，而非把头像贴在渐变底图上。项目优化素材位于
`apps/web-mobile/src/assets/shop/points-cards`。出票阶段继续使用透明 `printer-cat.webp`，通过
`shop-cat-press`、`shop-machine-button` 与持续 `shop-cat-rest` 关键帧形成趴在机器上、按下
右上按钮、机器出票和守票的真实动画关系；不是静态摆件。

已应用迁移 `202609280001_reward_card_skins.sql`，采用卡面目录、账号解锁账本和账号当前卡偏好；
三张默认卡不写消费，额外卡的10 XP写入唯一解锁记录。余额函数统一扣除已确认商品订单与卡片
解锁消费；账号级 advisory lock、卡面唯一键和请求幂等键防止双击/多设备重复扣分。账号数据
导出合同已包含解锁与偏好表。本地 PGlite 实际执行迁移，验证三默认卡、共享余额、10 XP扣除、
切卡不扣分、重复请求不重扣和余额不足拒绝。

2026-09-28 获得明确授权后，仅把本迁移作为独立事务应用到 canonical Supabase，并单独登记
`202609280001`。生产中另一条未授权的 `202609270001_journal_growth_rewards.sql` 仍保持未应用，
没有被普通 `db push` 夹带。三个积分卡 RPC 与表的远端存在性已读回确认；`export-user-data`
已单独部署为 ACTIVE v26，并纳入卡片解锁和偏好。

验证：10项商城合同、5项云端完整性、TypeScript、专项 ESLint、生产认证、Pages生产构建通过；
本地 PostgreSQL合同通过。360×740、375×812、390×844、430×932走通默认卡、加卡确认、
10 XP模拟扣除、结算和动画；目录18款竖屏iPhone逐机检查卡片管理、票据和完成页，均无横向
溢出。生产时序实测15229ms。证据位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/points-shop-checkout-v2/app`。完整 `npm run verify` 仍停在
历史 `media-feedback:visual` 对已移除“前置拍摄”入口的等待，与本轮代码无关。

功能源码 `5b582b3c8cd066f99b63313cb12ff33c751bbc09` 已发布到 ChatGPT Sites v178；version ID
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_c8d9f3c2d1d48191b62178e6c8b52f02`，
deployment `appgdep_6aba05d48e7c81919ca1f491fff06a58` succeeded。GitHub Pages 镜像提交
`a1bfea70467367a538af8e7822d83cb38df7631f`，workflow `36385853017` success，`source.json`
指向同一源码与 v178。两站公开入口、登录门、canonical Supabase 身份和各自6个关键资源哈希
均通过；发布核验未登录账号、未创建订单、未消耗真实积分或解锁卡面。

## 106. 积分商城约15秒全屏结算故事（双站 v177）

积分结算不再用快速切页或把小猫放在票据旁充当摆设。真实 RPC 成功后自动依次进入核对、
刷卡、打印、接票和完成：小猫会靠近终端核对，身体与积分卡交叠形成推卡关系，在打印机旁
等候，票据出现后接住一张贴在身体前方的 NAVA 兑换凭证，最后与凭证和礼物共同庆祝。
中途没有要求用户反复点“继续”；只有最终完成页提供结束或查看兑换凭证，查看后可返回完成页。

生产时序为打印态 3.3 秒、票据态 8.1 秒、完成态 14.5 秒；连同本地模拟的 520ms RPC 延迟，
真实计时回归从确认兑换到完成页为 **15194ms**。`?qaCheckoutTiming=fast` 只在开发构建内启用，
生产包无法加速。减少动态效果时直接进入稳定完成态，仍可查看票据。五个阶段全部铺满应用
可用视口，统一为浅薄荷/冰蓝背景；标题、正文、票据明细、按钮以及终端/打印机/票据比例均
放大，不再使用此前深色票据屏。底部安全区和短屏按钮保持可见。

验证：9项商城合同、TypeScript、专项 ESLint、生产认证合同和两种生产构建通过；
360×740、375×812、390×844、430×932 验证核对、刷卡、票据、完成和减少动态效果，
18款竖屏 iPhone 逐机验证无横向溢出、裁切或按钮丢失。证据位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/points-shop-checkout-v2`。整套 `npm run verify` 仍在历史
`media-feedback:visual` 等待已移除的“前置拍摄”入口，与本轮商城代码无关；物理 iPhone 仍未验收。

功能源码 `c61808d8193ecdd31318215ae7b074f0d717816f` 已推送 GitHub main 与 Sites 源仓库。
ChatGPT Sites **v177** version ID
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_5d85ac4cb9cc8191afd545643acdbfba`，
deployment `appgdep_6ab9699b5d208191a470bff537d35f36` succeeded。GitHub Pages 镜像提交
`e341db74abceccfbcd07ca453a3c4dfcc1959f3e`，workflow `36343376745` succeeded；
`source.json` 指向同一源码与 v177。两站 HTTP 200，线上 App 资源均含新核对/接票文案与
14500ms 终点且不含旧“积分已经确认”，`?demo=1` 均停留在真实登录门。Sites 官方 Windows
打包仍受 Q 盘 Bash 路径问题影响；本轮用插件自带 Windows 构建助手生成同一 `dist/` 归档，
Sites 原生保存/部署接口验收了300个文件。发布回执在
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/points-shop-checkout-v2/public-release.json`。

## 105. 管理员端分层导航、账号权限与自动推送（双站 v176）

管理员端入口改为独立功能选择页，首层左上角为“返回首页”房屋图标，右上角统一三点菜单；
商品管理、发布通知、管理员权限和最近发布等子页左上角才使用返回键，返回管理员功能页，不再
与首页或其他子页形成历史循环。标题和操作区已避开状态栏、灵动岛及安全区。三张功能卡分别
进入商品、通知和账号权限；三点菜单可直接查看最近发布，也复用全站语言切换样式。

通知发布页删除“APP内通知／同时系统推送”选择和通知预览卡。分类、点击后打开分别占一整行，
管理员只填写真实标题、正文、分类和落点。服务端 `admin-notification-publish` v2 根据已配置能力
自动选择派发路径：始终写真实应用内收件箱；只有服务器具备远程推送配置时才同时调用推送，
前端不能伪造“系统推送成功”。canonical 项目目前没有 NAVA 派发 secret 或 APNs provider
配置，因此当前真实行为是应用内通知，不宣称 iPhone 锁屏送达。

账号权限页按邮箱或手机号查找账号，可把 member 升级为 admin，也可降级其他管理员；当前账号
不能自降级，最后一名管理员不能被移除，并发降级使用数据库锁保护。变更只通过管理员 RPC，
普通/未登录请求被拒绝，结果写入审计日志。已按本轮明确授权追加并应用
`202609270002_admin_role_management.sql`、`202609270003_admin_role_concurrency_guard.sql` 和
`202609270004_admin_role_lint_cleanup.sql`；待定积分迁移 `202609270001_journal_growth_rewards.sql`
没有被夹带应用。生产复核为2个注册账号、2个管理员；本轮未修改任何真实账号角色。

验证：5项管理员合同、TypeScript、专项 ESLint、19个 Edge Function 类型检查、生产认证合同、
共享 Supabase 合同和远端 schema lint 均通过。四个基础视口完整走通首层、商品编辑、通知、最近
发布、权限搜索和确认弹层；18款竖屏 iPhone 逐机验证5个管理员页面，连同桌面模拟器共23组，
无横向溢出、返回键越界或状态栏重叠。证据位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/workspace-runs/admin-console-navigation`。整套 `npm run verify` 的历史
`media-feedback:visual` 仍寻找已删除的“前置拍摄”入口，与本轮功能无关；不以专项通过冒充整仓
全绿。物理 iPhone 的 APNs 权限、device token、锁屏送达和 Xcode 签名仍需真机验收。

功能源码 `a0776643bfce7cf85ba7383f3a5ab13f61c21712` 已推送 GitHub main 与 Sites 源仓库。
ChatGPT Sites **v176** version ID
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_b20d6add6f4481919baf45d41c6b84f5`，
deployment `appgdep_6ab95f55dd808191bba9505240990b41` succeeded。GitHub Pages 镜像提交
`ec712d170f9b5ee1e5253e41e7d71cf337e4f2d5`，workflow `36340672613` succeeded；199个当前
生成文件复制前后 SHA-256 一致，`source.json` 指向同一源码与 v176。两站公开入口和关键
管理员资源均返回 HTTP 200，编译产物包含新入口且不含已删除的两个通知选项/预览文案；两站
`?demo=1` 仍停留在真实登录门。Sites 官方 Windows 打包仍受 Q 盘 Bash 路径问题影响，本轮保持
同一干净构建，使用插件自带 `prepare-site-build.cjs` 和 Windows tar 生成等价 `dist/` 归档，
原生 Sites 保存/部署接口验收了300个归档文件。

## 104. 商城回首页、无循环导航和四件真实兑换商品（双站 v175）

积分商城各层级左上角统一改为房屋图标，语义及可访问名称为“返回首页”；点击后使用
`replace` 回到首页。商品分类、商品详情、购物车、立即兑换后的商城回落也都使用商城
内部替换导航，不再把详情和商城入口持续压入浏览器历史栈，因此连续返回不会在两个
商城页面之间往返。底部导航和其他页面的历史合同未改。

canonical Supabase `wxteapvwagvhhtrjrbim` 已按用户本轮明确要求发布四条真实、可结算
商品：薄荷专注文具组 10 XP、粉色日常帆布袋 15 XP、暖心手写咖啡组 20 XP、小猫逗趣
玩具 25 XP；每件初始库存50、已上架、未售罄、各一张HTTPS图片。写入仍沿用既有
`reward_products`、私有购物车和 `nava_checkout_reward_cart` 原子扣分合同，四次发布
均写入管理员审计；没有数据库迁移、Edge Function、账号、积分账本或订单改造。图片
来自四个 Unsplash 原始作品页：Jess Bailey 薄荷文具、Jon Tyson 帆布袋、Estée Janssens
书写与咖啡、ran liwen 小猫玩具场景。前端只显示商品图、名称、说明和价格，没有“测试”
或“假装购物”提示。为避免代替用户消耗积分，本轮没有执行生产账号真实结算；真实扣分
和库存递减留给用户本轮体验。

验证：商城/导航20项单元测试、TypeScript、专项ESLint、生产认证合同与两种生产构建通过。
360×740、375×812、390×844、430×932 验证目录、详情、房屋回首页和完整结算；目录中
全部18款竖屏iPhone验证票据和完成页，无横向溢出、越框或丢按钮。证据位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/shop-navigation-products`。整套 `npm run verify` 的
前置测试通过后仍停在历史 `media-feedback:visual` 对已删除“前置拍摄”入口的查找，和
§101/§103相同，不把专项通过冒充整仓通过。四个远程图片URL均已实际下载成功；生产复核
为4商品、价格10–25 XP、库存合计200、全部ready、4条管理员发布审计。

功能源码 `831defaaa1c1fbfcbdf2894a7f010873ef8ed8e6` 已推送 GitHub main 与 Sites 源仓库。
ChatGPT Sites **v175** version ID
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_4160c6a6be388191a705e672fe5716d4`，
deployment `appgdep_6ab9516bcf888191881f01440bc86abc` succeeded。GitHub Pages 镜像提交
`bd43bff31377626d434414d507610f50b2e005d8`，workflow `36337036903` success；199个生成
文件复制前后SHA-256一致，`source.json` 指向同一源码与v175。两站6个关键资源逐站与各自
干净构建哈希一致，公开 `?demo=1` 仍要求真实登录，Supabase项目标识一致。Sites官方
Windows打包步骤仍因Q盘路径被Bash吞掉反斜杠而失败；保持同一干净构建，使用插件自带
`prepare-site-build.cjs` 和Windows tar生成含300文件的等价 `dist/` 归档，原生保存/部署
接口验收成功，没有修改插件或系统环境。

## 103. 首页六组件、长按关闭和空位添加（双站 v174）

首页小组件目录现在固定且只包含情绪、睡眠、运动、饮食、面部、专注六项，默认六项
全部显示。独立“步数”和旧心率卡片已退出首页目录；运动记录及其步数字段没有删除。
旧本地或云端偏好只要仍含 `heart` / `steps`，加载时会迁移到新的六项默认布局并回写
账号偏好；已经是新目录的用户自定义空位和排序继续保留。

首页长按任一卡片仍进入原有拖放/抖动编辑态，同时每张现有卡片右上角显示一个无底色
叉号；点击后只移除该首页组件。空位中央显示无底色加号：仅缺一项时直接恢复，缺多项
时在当前网格内选择缺失模块，不会添加重复项。全部移除后保留“添加首页组件”恢复入口，
不会形成无法操作的空首页。独立组件编辑页同步收窄为同一六项目录；键盘 Shift+Enter、
方向键和 Escape 合同仍保留。

验证：11项首页组件/会话单元测试、7项首页引导、11项导航、4项机型目录、TypeScript、
专项 ESLint、生产认证合同及正式构建通过。完整长按、拖放、关闭、单项直接恢复、多项选择
和空态在 360×740、375×812、390×844、430×932 实跑；目录18款竖屏 iPhone 逐机检查
六项卡片、编辑叉号、空位加号和恢复，共18张机型截图，无横向溢出或卡片越界。证据位于
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/App-Checks/home-widget-inline-editor`。完整 `npm run verify` 仍停在旧
`media-feedback:visual` 寻找已被新版流程替换的“前置拍摄”入口，和§101/§102记录的历史
阻塞相同，不把本次专项通过冒充整仓通过。

源码 `af4fb4a72c1158f01e381f8949cd0752520273da` 已发布为 ChatGPT Sites **v174**，
version ID
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_f72068d6d82c8191957cc825d3d3ddbd`，
deployment `appgdep_6ab94819ab9c81919408347574148cdc` succeeded。GitHub Pages 镜像提交
`ea63e2d4d58ed95d1062472d248e87a797d4c0d1`，workflow `36334579996` succeeded；199个
生成文件在复制前后 SHA-256 一致，`source.json` 指向 v174/同一源码提交。两站公开入口
实际返回 HTTP 200，编译产物均含新的首页就地编辑代码；公开 `?demo=1` 仍显示真实登录门，
未绕过认证。§98清空账号后没有生产账号可用于本轮登录后云端偏好写入，不创建临时账号，
不把公开登录页核验描述为真实账号写入验收。本轮没有数据库迁移、Edge Function或生产数据
变更。

## 102. 管理员端、商品发布和通知群发（双站 v173）

首页功能导航新增服务端角色控制的“管理员端”：普通账号不显示入口，直达页面仍会重新
校验；权限来自 `nava_user_roles`，不依赖邮箱字符串或前端状态。已按用户明确要求应用
`202609260001_admin_console.sql`，迁移时2个现有开发账号全部设为管理员，未来账号默认
member。商品发布支持名称、slug、说明、积分、库存、上架状态和最多6张管理员上传图片；
商城普通用户仍只读已上架商品。管理操作写不可由普通用户修改的审计记录。

通知发布会向每个当前账号写真实应用内收件箱记录，可选分类和点击目标，并保留批次、
收件人数和派发结果。新增 `admin-notification-publish` 已部署且拒绝未认证/非管理员请求。
原 `push-dispatch` 更新为复用50分钟的 APNs provider token。canonical 项目当前没有
NAVA派发 secret 或 APNs/FCM/HMS provider secrets，因此“同时系统推送”真实禁用；站内
通知可用，不能宣称 iPhone 锁屏送达。

3项管理员静态合同、19个Edge Function类型检查、4基础尺寸和18款iPhone（共22状态）
通过；生产只读核验确认2账号=2管理员角色、图片 bucket/管理表可用、未认证函数调用被拒绝。
没有发布测试商品或群发生产通知。源码提交
`aaff1829286350ac3331645191b05b9abbe74ed7` 已发布为 ChatGPT Sites v173，
version ID
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_e5e846bed1e08191a29f50bee7df5d4b`，
deployment `appgdep_6ab93c37ef148191a8787614f4fc81bc` succeeded。GitHub Pages
镜像提交 `f69df2284a0143a9a4205c32b1ed57e598bb8b8e`，工作流
`36331434728` succeeded；线上 `source.json`、Sites 版本和源提交一致。两站首页与
管理员编译产物均实际返回 HTTP 200 并包含“管理员端”入口文本。

## 101. 积分商城全屏结算动画与双站 v172

购物车确认和商品详情“立即兑换”现在进入同一条真实购物车/原子兑换合同。前端先显示
核验态，只有 `nava_checkout_reward_cart` 返回真实订单后才播放刷积分卡、横向打印机
出票、小猫收票和完成礼物页；失败返回购物车并显示原错误。一次尝试固定 request key，
重试不会创建双单。“立即兑换”不会跳过购物车或直接扣分。票据读取真实商品、数量、
已用积分、余额和订单短码；本轮不新增数据库字段、迁移、Edge Function或商品运营数据。

刷卡机、纸卷、横向打印机和票据按用户视频关键帧的低角度/横向比例重画，配色改为
NAVA 深青蓝、薄荷和暖金；深黑背景已移除。卡片态增加真实已使用/余额摘要，票据、小猫
和完成礼物按全屏高度重新分布，减少无意义底部留白。小猫在票据和完成态复用同一个已
解码 WebP，不因切页闪烁。减少动态效果直接显示稳定终态。隐藏底栏使用显式 frame 状态类，
不依赖旧 iOS Safari 不支持的 CSS `:has()`。

验证：TypeScript、专项 ESLint、8项商城合同测试通过；四基础视口验证完整动画时序，
目录18款 iPhone 逐机验证票据和完成页，共36张机型截图，均无横向溢出、越框或按钮丢失。
证据 `Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/points-shop-checkout/app`。本地 QA 商品只在 DEV
显式参数下存在，两个生产产物均确认不含其名称/slug。整套 `npm run verify` 仍停在旧
`media-feedback:visual` 相机入口；该历史回归失败与商城专项分开保留，没有以专项通过冒充
整仓通过。生产认证合同通过；真实账号订单和物理 iPhone 仍未验收。

双站从干净、已推送源码 `e128dcbdd1a6e05dbb6e9d96f900eb0de38302f8` 构建。
Sites **v172**：`appgprj_6a5de710811c8191af8ce2681358d518~appgver_c5e5359a03908191a30e293ef5cac561`，
部署 `appgdep_6ab93015d3948191b243174e3b0748d7` succeeded。官方 Sites Windows 打包器因
把 Q 盘路径传给 WSL Bash 时丢失反斜杠而失败；保持同一干净 build，改用同包内
`prepare-site-build.cjs` 校验器和 Windows tar 生成等价归档，300项归档文件由 Sites
成功验收，未绕过源码/manifest检查。Pages镜像 `cdccb4368ad264234bea5a812f57cd5cf13a8a7e`，
workflow `36328260738` success；199个当前构建文件逐一 SHA-256 一致，未删除可恢复旧块。
线上回执 `points-shop-checkout/public/public-release.json`：两站真实登录门、公开demo拒绝、
canonical Supabase `wxteapvwagvhhtrjrbim`、各自7个关键资源哈希及 Pages v172/sourceCommit
全部通过。账号已按§98清空，因此没有创建临时生产账号或执行真实兑换写入。

## 98. 全部开发账号重置与积分重设计（当前）

用户在v170发布后明确要求清除 Supabase 全部账号和积分/关联数据，保留必要变量，
并重新设计积分。已完成 canonical `wxteapvwagvhhtrjrbim` 清理：1个Auth账号、
4条成长积分、2条聊天、3条分析事件、1份资料、1份偏好、11条账号检查摘要被清除；
没有私有文件需要删除。48张账号关联表复核均为0，账号/文件及三张安全摘要表无残留。
表字段、约束、RLS、数据库函数、bucket、公共商品配置和迁移历史的前后指纹一致，
没有修改服务端API Key、SMTP/短信配置、登录设置、Edge Functions或公开站点。

恢复资料位于 `Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/account-reset-20260927`：Auth用户和
identities、逐表记录均经Windows CurrentUser DPAPI加密并验证可解密。`receipt.json`
仅含计数和结果。恢复需要同一Windows用户及管理员手工处理，未实际回灌测试；
不要删除此目录或上次 journal-integration/account-reset，不把明文资料写入仓库。
原账号不可再登录，用户需重新注册；各设备旧界面缓存不等于云端账号仍存在。

工具 `reset-development-accounts.mjs` 默认dry-run，新增受NAVA路径约束的备份位置，
整批一致性数据库快照、Auth identities备份、删除前内容复核与删除后配置指纹核验，
并拒绝未分类表/存储对象。本轮只有运维脚本和文档改变，不发布前端，双站仍为v170。
工具语法检查、三项备份越界/覆盖拒绝检查和 `supabase:verify-shared` 通过；独立SQL复核
Auth用户/identities/sessions、积分、新记录和Storage对象均为0，最新远端迁移仍为
`202609230003`。没有把安全删除校验当成新积分或真实设备验收。

积分新方案已写入 `app-backend.md` 首节，**尚未启用**。推荐六模块各10分/天、最多60分，
不再为登录/分享/AI聊天/资料/普通待办加分；只由真实确认保存触发，账号＋服务端日期＋
模块唯一去重，记录与奖励同事务，保留商城扣款合同。已向用户询问是否采用此方案或
保留原分值，尚未收到选择；不得擅自把推荐值写成线上规则。旧待应用迁移
`202609270001_journal_growth_rewards.sql` 仍未应用，后续需一起封闭所有旧领取入口。
真实账号新规则验收、iPhone真机及旧相机回归门槛均未因清库而解决。

## 97. 九套全屏完成页与静默积分（v170）

所有原奖杯积分弹窗改成与 Journal 共用的九套场景，Continue 为圆润 Nunito、无箭头，
没有积分数字或规则提示。六模块按类别匹配，学习/电脑专注分开，通用入口按设备时段匹配
花园/星窗。书写一次，原透明 WebP 连续播放，背景有分层微动，完整铺到按钮下方。
详细素材、实现及验证合同见 `ios-motion-background.md` 首节。

本轮数据库迁移 `202609270001_journal_growth_rewards.sql` **尚未应用**，等待已发出的
本轮授权询问。它保持原奖励分值/运动20分钟/专注累计25分钟门槛，接入新六模块，按
设备 IANA 时区由服务器计算日期；账本唯一键仍是账号＋日期＋奖励项。保存和奖励同事务，
重复保存/更新/删除重录不重复发奖。23项本地 PGlite PostgreSQL 检查通过，非生产证明。
新前端只有遇到新 RPC 不存在（PGRST202）才兼容旧接口，不能声称线上新记录积分已修好。

九场景×24尺寸×Chromium/WebKit 的432组浏览器专项、六模块流程、18机型 React 外壳证据在
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/workspace-runs/celebration-scenes`（六模块流程仍存 celebration-garden）。
未创建生产账号/记录、未部署后端函数。真实账号保存/积分核验与物理 iPhone 验收未做。
整套 `npm run verify` 仍停在旧 media-feedback:visual 的过时相机选择器，不等于全回归通过。
双站从同一干净、已推送源码 `82f93b7a69f1cdeeab4dd727747454bdef724baf` 构建并发布。
ChatGPT Sites **v170**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_b8d4425e592c8191bced4f5bcdd23509`，
部署 `appgdep_6ab8f5d41ac48191bfa92b0262f7725a` succeeded。
GitHub Pages 镜像提交 `b197ea2d31b09fb7900467368ebf689b4da65d6d`，workflow
`36314142874` success；复制后199个生成资源哈希与同次源码构建一致。旧编译块由镜像更新替换，
此前版本仍在镜像 Git 历史，不涉及账号、健康记录或源素材清理。
公开地址仍为 `https://nava-app-preview-cz.chizhang1031.chatgpt.site/` 与
`https://chizhang-805.github.io/nava-app-preview/`。本轮没有生产账号真实登录或写入验收。
`celebration-scenes/public-release.json` 已核验每站25项完成页资源哈希、共享完成页入口、
旧积分弹窗代码不存在、真实登录表单、公开域名 `?demo=1` 不绕过登录、统一 Supabase 项目
及 Pages v170/sourceCommit 回执。HTML 核对只移除 Sites 自动附加的 Cloudflare 防护脚本，
其他应用代码仍按完整哈希比对。九套实际浏览器效果汇总为同目录 `nine-scenes.png`。

## 96. 完成页场景 01：薄荷花园·早晨（历史）

用户提供九张完成页参考并要求逐张实现。本轮从第 1 张开始：六模块确认保存后，
原绿色完成页换成全屏水彩花园；原 GIF 转出的透明猫持续循环；Great job! 逐笔书写，
下划线结束后停止重绘。Continue 按钮下仍有完整背景，安全区按实际视口适配。
素材来源、交互和后续八个场景清单见 `ios-motion-background.md` 首节。
背景已按用户的纠正重画为近景浅薄荷天空、两侧绿叶、草地和小白花；首稿的建筑、
湖景和远山被弃用。小猫尾巴朝左、标题比例和按钮底部草地按参考重新调整。

本地 Chromium 与 WebKit 各通过 24 组竖屏尺寸（含18个预览配置和小屏边界）、
六条记录→书写→保存→完成→回顾流程；保存次数、单次标题、持续小猫及减弱动态检查通过。
真实 React 外壳内另通过 18 个机型全屏边界与底部安全区检查（本地显式数据夹具）。
证据：`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\celebration-garden`。
`npm run lint`、生产认证合同通过；`npm run verify` 停在已知旧 `media-feedback:visual`
前置相机选择器，完整历史回归仍未通过，不能把专项结果当作整套APP回归或真机证明。
没有创建生产账号、改写健康数据、调用付费 AI、迁移数据库或部署后端。

双站已从同一干净、已推送源码 `cd3d53685f12ddb6e8e4a8b4f1a6d1bdbcd4eef4` 发布。
ChatGPT Sites **v169**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_b594b91abb1481918b0fad47e6055404`；
部署 `appgdep_6ab8e5ad556c8191ae4a29400d685da8` succeeded，URL
`https://nava-app-preview-cz.chizhang1031.chatgpt.site`。
GitHub Pages 镜像提交 `d8643d0bc8800f89375674c5b1586b22d127c645`，workflow
`36310452109` success，URL `https://chizhang-805.github.io/nava-app-preview/`。
`public-release.json` 核验双站6个受影响资源的源码/素材哈希、真实登录表单、公开域名
`?demo=1` 不绕过认证、统一 Supabase 引用及 Pages source.json。没有可用生产账号进行
本轮真实登录/真实写入验证，不把登录页可见描述成已登录验收。

Windows 发布注意：新版 Sites build-site helper 的 npm 路径解析失败时，已有
`npm run build:hosting` 成功产物可复用，workflow 的 commands 留空。打包运行的 PATH
前置 `C:\Program Files\Git\bin`，TMPDIR 指向 `Q:/CodexData/Temp`，TAR_OPTIONS 设
`--force-local`，避免 Git Bash tar 把 Q: 当远程主机。不要修改插件或创建新 Sites 项目。

## 95. 外部环境模拟“首次登录”入口

本轮范围：在桌面右侧“外部环境模拟”面板第一排空位增加“首次登录”按钮。该按钮只作为
网页/桌面预览 QA 入口：点击后把手机预览切回 NAVA，并在手机内打开 v17“初见手记”
首次登录流程（欢迎纸条、七题、汇总确认）。它不注册账号、不清空账号、不写入 Supabase，
也不把演示说明塞进手机屏幕。

实现边界：`DesktopDevicePreviewChrome` 新增 `onFirstLoginPreview` 回调；未登录壳
`AppBootstrap` 和已登录壳 `AppContent` 都能打开同一首次登录预览。`OnboardingScreen`
新增 `previewOnly` 模式：从空白手记开始，不读取/写入本地草稿，不调用
`completeOnboarding`，完成后仅关闭预览；真实首次登录和个人页“初见手记”仍走原来的远端
保存逻辑。自动验收脚本 `verify-desktop-simulator-ui.mjs` 现在检查右侧按钮存在、44px触达、
点击后出现“初见手记”iframe；旧专注入口缺失时改为当前页面可用的模拟器链路检查。

本地验收：`npm run lint`、`npm run build:review`、`npm run build:hosting`、
`npm run build:pages`、`npm run desktop-simulator:visual` 均退出0；桌面模拟器覆盖8个视口、
24个状态。线上验收用外部 Chromium 分别打开 ChatGPT Sites 与 GitHub Pages，确认
`[data-preview-action="first-login"]` 可见且点击后 `.onboarding-screen--first-notes`
与“初见手记”iframe可见；Pages `/source.json` 指向本轮源码。

部署：功能源码 `f0105c9966b0d8ba6b707c99d67482805cc6e704` 已推送主仓库。ChatGPT Sites
保存并发布 **v168**：
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_e96974e00c34819195fa0856e3ff983b`，
部署 `appgdep_6ab4eaed67048191b52e0335119a1dcf` 成功，生产 URL
`https://nava-app-preview-cz.chizhang1031.chatgpt.site`。GitHub Pages 镜像提交
`8cc14c1`，workflow `35980644841` 成功，公开 URL
`https://chizhang-805.github.io/nava-app-preview/`。

## 94. v17 初见手记首次引导（当前）

本轮范围：把 `ChiZhang-805/fluffy-cat-journal` v17 的首次使用流程接入正式 NAVA
双站，不替换六模块四页运行时、不改 journal 表、不部署新 Edge Function、不新增迁移。
固定来源 `3487d9ffb9785fa852ced94a818d2667bef45af8`，导入
`apps/web-mobile/public/journal/onboarding.html`。`OnboardingScreen` 现在作为同源 iframe 宿主：
随机 `nava-first-run-*` 频道、来源和窗口校验通过后才接收 `ready/draft/complete`；
完成时父页再次按白名单校验七项资料并调用 `completeOnboarding` 写入 `profiles`。
子页不接收 JWT、模型 Key、service role、照片或音频，也不会生成每日记录、评分或AI内容。

视觉边界：v17 子页在宿主模式隐藏自带手机外壳、状态栏、灵动岛和 home indicator，
由 NAVA 外层预览框统一负责设备壳和状态栏，避免双层手机框。首次进入显示纸条与小猫；
七个问题完成后汇总页即最终确认页。个人页增加“初见手记”入口，可回看/修改同一资料。
语言在 v17 内选择后同步到 NAVA 语言设置。现有完成用户不会因版本变化强制重答；
`?onboarding=1` 可用于本地/验收强制打开 review 流程。

本地验收：`npm run build:review`、`npm run lint` 退出0。专门脚本
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\workspace-runs\journal-integration\verify-onboarding-v17.mjs`
在 Vite dev demo 模式检查18个预览机型全部通过：iframe 尺寸匹配各逻辑画布、宿主
嵌入类存在、子页手机壳/状态栏/底部指示器隐藏、无内外溢出；并实际点完
欢迎→七题→汇总→保存，确认写入 `nava.onboarding.v3` 本地demo状态后回到APP。
代表截图：`onboarding-v17-17-pro-max.png`、`onboarding-v17-17e.png`、
`onboarding-v17-14.png`。这些是 Windows Chromium 桌面预览与本地 demo 验收，
不是 iPhone/Safari 真机或 Supabase 生产账号验收。

## 93. 六模块四页替换

用户只要求替换记录、小猫书写、Great Job、数据回顾四页与对应后端，不更换原
NAVA 双站、首页或其他页面。固定参考 Fluffy Cat v16，来源与集成合同见
`web-upstream-contract.md`。`JournalExperience` 在六模块入口加载账号绑定的四页
运行时；记录经真实 Supabase 保存确认后才庆祝，回顾读取云端记录。登录与其他页面
保持原架构。新表/AI/旧评分边界见 `app-backend.md` 首节。

已验证：六模块×四尺寸的24条流程（专注先实际计时）；创建幂等、账号隔离、版本
冲突、字段验证、直接写表拒绝；真实 DeepSeek 调用和 AI 来源留存；撤销授权拒绝
调用；生产认证合同、lint、TypeScript、构建、原首页/模块进度单元测试通过。
专项 UI 测试明确使用离线 AI 夹具，不把它当作真实 AI 验收。真实 APP 密码登录、
保存/刷新恢复、DeepSeek回顾、百炼餐照识别后确认保存均通过，见live/result.json。
现已扩展到18个预览机型+6个小屏/旧屏边界配置，六模块552项页面几何检查通过，
另有1449组宽高规则扫描；短屏及模拟键盘遮挡仍可滚动到保存按钮。背景覆盖整个
视口，不再继承冰蓝底图或122px旧底栏空隙。WebKit已完成同样552项检查，并验证
角色纹理非空；真实React壳的18个机型选择器逐项验证回顾/Great Job逻辑视口。
纹理/上下文不可用时的同原画CPU回退专项通过。最终原生构建及46个JS/CSS产物
的网页模拟层排除检查通过。Windows浏览器引擎和模拟键盘不等于真实iPhone。

适配不是按型号写死坐标：测试覆盖320×568、375×667、414×736等小屏/旧屏、
刘海/灵动岛安全区、预览机型最大440×956及中间尺寸；1449组是连续规则扫描，
不是1449款真机。短屏保持字号/触达下限并允许滚动，背景始终填满。
本轮覆盖新版六模块四页，不代表原APP其他页面已全部在所有机型重新验收。

`npm run verify` 已运行，但停止在寻找旧版模块选择器的 `media-feedback:visual`，
不能声称整套回归通过；被替换模块的旧视觉测试尚需迁移。专注中断/原生授权等仍需
专门回归及真机验收。不能把 Windows 上现有桥接代码当作 iPhone 已验收。

用户明确批准清除 canonical 项目全部既有账号/关联数据，不再保留旧 cz91 登录。
安全脚本默认只读，显式项目确认才删除；清理前逐表与私有文件做 Windows CurrentUser
DPAPI 加密并核验可解密。清理已完成：5个旧账号、48张关联表、23个私有文件；
完成后及临时验收账号删除后复核账号/新记录/AI运行表均为0，详见account-reset/receipt.json。
双站已从产品源码`f0e69442cf3b62557dad0ae64f419a230cc86f01`发布；Sites v166，
部署`appgdep_6ab3ad7ae4a88191960d28d1d9075df3`成功；Pages镜像
`39eae034f36b8b2ccc099dedb19361ea33bbb229`，工作流`35850523678`成功。
两站分别真实密码登录、公开demo拒绝、canonical项目身份、云端保存/刷新恢复、
DeepSeek回顾和百炼餐照识别后确认保存通过。每站实际壳复核四场景背景×四尺寸、
回顾及Great Job×18预览配置。临时用户均清理，再查账号/新记录/AI运行表全部为0。
证据在`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\workspace-runs\journal-integration`的`live-sites`、
`live-pages`、`responsive-webkit`、`backend-results.json`及`account-reset`。
账号已重置，用户需重新注册；加密备份保留，不在回复或日志输出密钥或原始健康数据。
双站164个发布资源与产品构建源一致：97个逐字节相同，66个仅Git文本换行差异，
1个HTML含Sites/Cloudflare自动注入脚本；专项仅剔除已确认的该注入后比较，并非
忽略任意HTML差异。完整报告见`public-artifacts.json`。发布后追加的公开验收脚本
与交接单独提交，产品版本锚点仍为上述`f0e6944`。本轮临时预览服务已停止。

## 92. 统一菜单、系统语言、头像面板与通知权限

范围仅这些前端/原生交互，不改健康记录、AI、数据库或后端部署。所有页面级三点菜单
复用`MoreMenu`，统一228px宽、44px触达、图标及行距，保留原业务动作；每处附语言
子菜单（跟随系统/简体中文/English），支持键盘、Esc、点外关闭。首次未设置语言时
取设备首个受支持偏好，用户明确选择才持久化；既有zh/en选择保留，自动语言不伪装
成用户选择。既有中文QA现在显式指定zh-CN，新专项同时检查英文。

两个头像入口复用`AvatarPicker`，portal到phone-frame根，避免滚动/transform裁切；
标题/44px关闭、两张等宽拍照/相册卡、四周及底部安全留白一致，保留真实媒体入口。
通知设置移除系统状态卡，新默认全关，既有偏好保留。所有开关含睡眠快捷入口走
真正的授权检查；iOS首次系统索权，拒绝后原生警告框跳APP通知设置，返回只启用
刚才一项。实现与官方依据及真机验收边界见`NOTIFICATIONS_DELIVERY.md`首节。

专项验收：13个菜单入口×中英文×四尺寸，两个头像入口×同矩阵，以及18款
桌面预览机型的月历菜单/头像面板，共156项几何检查通过；语言持久化、文件选择
取消、8项默认关闭、权限拒绝/取消/已授权及设置返回只开启一项均通过。系统返回
部分使用明确桥接夹具，不代表真机。睡眠旧小屏规则限定到record-editor-stack，
不再把提醒时间框缩到30px；所有提醒触达至少44px，减少动态时开关不播放过渡。
22项提醒/权限合同、2项语言、五尺寸提醒设置、四尺寸收件箱交互通过。完整verify
各阶段通过（旧菜单选择器失败后修正，第9阶段起按原脚本续跑，见两份verify日志）；
随后独立重跑菜单、提醒、收件箱、编辑页、lint、原生构建全部退出0，原生37个JS/CSS
产物无网页模拟层。生产认证合同通过。无内置浏览器，外部Chromium串行。
已发布功能源码`a2df70e0acd08fca423673a6aa3838dcc9a6d0a3`（GitHub与Sites来源已推送）；
Sites v165发布succeeded，Pages镜像`7515e69ff0f1276cd189cc7d416beffeb2b5b0cb`，
工作流`35510902982`成功，公开source.json一致。80个构建资源逐字节相同，旧hash
资源保留。Windows插件build/package包装器仍分别有npm-cli/Bash路径问题，沿既有
流程用仓库review构建、官方prepare-site-build与原生tar打包，未修改部署架构。
两站真实账号只读登录、公共demo拒绝、canonical项目、英文系统首选、中文/系统
切换、四尺寸菜单/头像和移除系统权限卡通过；各22个实际加载JS/CSS匹配，健康
写入0，未改头像/提醒偏好，也未调用AI生成。验收脚本后补等待月历数据加载完成，
与发布后文档一起单独提交，不改变v165产品源码锚点。
证据：`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\workspace-runs\menus-locale`。
尚未证明：Swift/Xcode编译、真机首次授权/设置跳转/系统通知送达，不能用静态合同
或浏览器夹具当作这些验收。未重新验收旧AI与历史数据任务。

## 91. 动画追加与真正iPhone能力

只改动画交互/原生媒体适配/交接检查，不改健康数据、AI输出、后端函数或数据库。
完整动画逐条映射、缺素材项、官方来源与Mac交接命令已集中更新`ios-motion-background.md`。
现有15段原稿连续canvas保留；新增本地时间闲置随机动作、正情绪排除活跃、真实睡眠
提醒优先、摸鱼循环待点击、捋毛三个滑动检查点（中间段在半段和末段等待）。
不能宣称新版伸腰、滚出屏幕、上指、吐光球、夜间垂耳及新数据表情素材已补齐。

官方Camera7接入餐食/面部/对话/头像入口，系统相机/PHPicker返回定向压缩JPEG URI，
10MiB上限、取消静默、单选择器、卸载拒绝迟到结果；拍摄仍需确认。补齐三项媒体权限
及中英文文案、Podfile。网页保留原真实摄像头/文件输入。Mac准备脚本取消PowerShell
依赖，增加portable原生合同检查和模拟层产物排除；静态检查不是Swift编译。

专项初验：native-photo 4项、motion16项、持续播放器15素材全帧及四档尺寸、摸鱼循环/
点击、捋毛三阶段、后台/减少动态/迟到失败均通过。完整`verify`退出0；另补真实React
指针三次滑动及摸鱼点击收尾测试通过（只加速帧时长，不代替全帧连续性检查）。
生产认证合同、lint/TypeScript、Bash语法检查通过，原生排除40个JS/CSS产物通过。
证据在TestRuns/mascot-continuity、mascot-interactions、camera-layout、phone-system-preview。
双站发布已完成：功能源码`cdd04bc5b279c37ade9817a94d4bfb59dee02086`（包含Camera
依赖的Deno锁文件同步），Sites v164；Pages镜像`0e5c968288b5a4b106f53141df70e2c6d17abb8c`，
workflow `35506347196`成功。82个资源逐字节相同，旧hash资源未删除。双站真实账号
只读登录、canonical项目、公开demo拒绝、持续canvas/排队/弱网与所加载JS/CSS hash
校验通过，healthWrites=0；无后端部署，未生成AI或修改用户健康数据。
仍待Mac/Xcode编译签名、真实iPhone/Watch权限/通知/来电/相机/文件/常亮及性能验收。

## 90. 提醒独立页面与专注中断/常亮

本轮范围：通知中心三点菜单进入独立提醒设置页，移除常驻长说明；八项提醒具备
开关、智能/固定时间，设置真实持久化。外侧删除重复“主动分心”按钮，切后台/来电
仍暂停专注；冻结计时边界而非等待React清理，返回需主动继续。iPhone安装版增加
前台租约式Idle Timer桥，网页保留Screen Wake Lock，失活/结束释放。原生手动锁屏
始终优先，不是让设备永不关屏。完整合同见`NOTIFICATIONS_DELIVERY.md`当前首节。

用户明确批准后已应用唯一新迁移`202609200001_reminder_timing_modes.sql`，本地/远端
31条一致；保留原有提醒开关/固定时间，不改健康记录。共享Supabase字段探针通过。
本地20项提醒规则测试、四手机+桌面设置交互已通过，截图逐档查看；补足底部滚动后
控件不被导航遮挡的几何断言。专注模拟三事件、真实visibility暂停、延迟清理不累计、
常亮拒绝/延迟/重试/释放及四手机尺寸专项通过。iOS项目合同通过，但不是Xcode编译。

完整`npm run verify`、`npm run auth:verify:production`退出0；提醒与收件箱四档专项
通过，原生排除39个JS/CSS产物通过。首轮真实账号末尾关闭/刷新检查因测试未等待
切回fixed完成而失败，精确恢复原设置后补足等待，第二轮真实APP登录八项开关、
固定时间、smart/fixed模式、午餐独立关闭与刷新/云回读全部通过。原设置精确恢复，
healthWrites=0、原活动会话保留。

正式源码`233ee3e87baa5a3d889fba7ada476608b8c61973`已推送GitHub与Sites来源，
两个站点发布成功：Sites **v163**，版本
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_ac47bd6256b481918b80fc9fa9fbe0b3`，
部署`appgdep_6aafafaa3e74819189272f4fcc07f18d`；Pages镜像
`ca97174557c2e5c015f6c1d22119a26a8e2b335e`，workflow `35504094702`成功，
公开`source.json`匹配。两构建81个资源逐字节一致，旧hash资源保留未删除。
Sites首轮线上表单/云回读通过，但资源验收误收平台`/cdn-cgi/`防护脚本而失败；
账号已恢复。仅修正验收脚本明确排除平台脚本，NAVA资产仍逐个SHA-256严格比对。
Sites完整重跑及Pages真实账号验收均通过，各实际加载23个NAVA JS/CSS匹配；
两站均确认真实登录、公共demo不绕过认证、同一canonical项目，八项保存/方式切换/
单独关闭午餐/刷新一致。两站回执均passed、settingsRestored、activeSessionsPreserved
为true且healthWrites=0。发布后仅补验收脚本与文档，不改变v163产品产物。
Sites初次归档因缺少外层dist被拒，按官方结构重新打包后保存/发布成功，无源码改动。
本轮日志根：`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\reminder-settings-page`；设置截图及账号
安全恢复回执沿用`independent-reminders`目录。未操作Codex内置浏览器，外部浏览器串行。

尚未证明：iPhone真实锁屏/来电/省电环境的系统提醒送达及常亮、Xcode编译签名安装。
也未在本轮重新验收旧AI服务或历史数据；不得借此宣称整份产品清单完成。

## 0. 新任务先做什么

开始任何工作前，按下面顺序执行：

1. 阅读仓库根目录的 [`AGENTS.md`](../AGENTS.md)。其中的仓库边界、真实数据、
   视觉验收、双站发布和安全要求高于历史交接。
2. 阅读 [`INDEX.md`](./INDEX.md)，只使用仍在索引中的当前专项文档。
3. 运行 `git status --short --branch`，确认自己位于
   `Q:\NAVA-Workspace\NAVA-App\nava-app`，保留所有既有改动，不得 reset、clean 或覆盖
   用户工作。
4. 完整阅读本文件，然后根据任务类型阅读：
   - 产品语义：`Q:\NAVA-Workspace\NAVA-App\产品需求文档-技术对接.md`
   - 认证：[`auth-email-flow.md`](./auth-email-flow.md)
   - 数据与后端：[`app-backend.md`](./app-backend.md) 和
     [`SHARED_SUPABASE_READINESS.md`](./SHARED_SUPABASE_READINESS.md)
   - AI：[`AI_KNOWLEDGE_HARNESS.md`](./AI_KNOWLEDGE_HARNESS.md)
   - Apple Health / Apple Watch：
     [`APPLE_HEALTH_WATCH_DELIVERY.md`](./APPLE_HEALTH_WATCH_DELIVERY.md)
     和
     [`APPLE_HEALTH_DEVICE_ACCEPTANCE_TEMPLATE.md`](./APPLE_HEALTH_DEVICE_ACCEPTANCE_TEMPLATE.md)
5. 阅读与当前任务直接相关的实现、样式、服务、测试及 Edge Function 后再编辑。
6. 页面改动必须在 360x740、375x812、390x844、430x932 四种 CSS 视口分别验收；
   一个尺寸或一张截图不能代表通过。
7. 代码、页面或功能修改在验证后默认发布到两个公开站点；纯文档、只读审计、
   测试证据修改不触发发布。Edge Function、数据库迁移、生产 seed、secret 和
   访问策略仍需用户单独明确授权。

不要从 Git 历史恢复旧的 dated handoff、旧开发队列或一次性审计报告来推断当前
状态；这些文件已经由本交接吸收并从工作树删除。

## 1. 项目是什么

NAVA 是以手机竖屏为主的个人节律与生活状态应用。它把六类日常记录放在一个
统一体验中：

- 情绪
- 睡眠
- 运动
- 饮食
- 专注
- 面部状态

产品的核心不是展示一组演示数字，而是让经过认证的用户记录真实数据，将数据
安全写入同一个 Supabase 账户空间，再由统计、ChronoState、FDNB 与受约束的
AI harness 生成个人化的趋势、报告和建议。NAVA 猫是贯穿首页、AI 助手、报告、
成长反馈和部分空状态的产品角色，但不能用吉祥物或动画掩盖数据缺失、模型失败
或权限失败。

底部五个主入口目前在代码中的内部 tab 名是：

| 位置 | 内部 tab | 用户侧含义 | 主要实现 |
| --- | --- | --- | --- |
| 1 | `today` | 首页 / 今日状态 | `OptionTwoHome.tsx`、`TodayScreen.tsx` |
| 2 | `record` | 健康报告与六模块记录 | `RecordsScreen.tsx`、`RecordModuleDashboard.tsx` |
| 3 | `ai` | NAVA AI 助手 | `AIScreen.tsx` |
| 4 | `trends` | 成长任务与积分进度 | `GrowthTasksScreen.tsx` |
| 5 | `profile` | 个人资料、隐私与账户 | `ProfileScreen.tsx`、`AdvancedProfileScreen.tsx` |

`trends` 是历史内部命名，不代表现在仍是一个纯趋势页。不要仅凭变量名改变产品
文案或导航含义。

## 2. 仓库、公开版本和唯一后端

### 2.1 目录所有权

- 唯一可编辑源仓库：`Q:\NAVA-Workspace\NAVA-App\nava-app`
- GitHub Pages 生成镜像：`Q:\NAVA-Workspace\NAVA-App\nava-app-preview`
- Sites 包：`Q:\NAVA-Workspace\NAVA-App\Build\Sites\Packages`
- 跨项目测试证据：`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns`

禁止在 `nava-app-preview` 里开发，也禁止把它的编译产物复制回源仓库。

### 2.2 当前公开发布锚点

截至本文件写入前，公开 APP 的最新功能源码为：

- 源码发布 commit：`525d3eebb05c1341793a01b7bcddd02768d0f218`
- ChatGPT Sites 项目：`appgprj_6a5de710811c8191af8ce2681358d518`
- ChatGPT Sites 版本：v247，public
- Sites version ID：
  `appgprj_6a5de710811c8191af8ce2681358d518~appgver_0e3ff02ee22c81919b8fd8c9d27e9f81`
- Sites deployment ID：`appgdep_6aca0695f1b48191ad41a51fa9ff51d6`，succeeded
- ChatGPT Sites：
  `https://nava-app-preview-cz.chizhang1031.chatgpt.site`
- GitHub Pages 镜像 commit：
  `c84879b1a8048c0b5a84bb9ebeb1771eb9f751f2`，工作流`38041971051`成功
- GitHub Pages：`https://chizhang-805.github.io/nava-app-preview/`
- v247 Sites 包：
  `Q:\NAVA-Workspace\NAVA-App\Build\Sites\Packages\nava-v247-525d3ee.tar.gz`

GitHub Pages 镜像的 `source.json` 已记录 v247、上述功能源码commit及Sites version ID。两个站点应当
始终由同一个干净且已 push 的源 commit 构建；只更新其中一个站点不算发布完成。

### 2.3 Canonical Supabase

两个公开站点以及未来 iOS/watchOS 客户端共享唯一 Supabase 项目：

- project ref：`wxteapvwagvhhtrjrbim`

公开构建必须使用真实 Supabase Auth；`?demo=1` 只能在本地 review 环境使用，
不得绕过公开站点登录。前端只能持有 publishable/anon 能力，service-role、模型
密钥、短信/SMTP 密钥等永远只能留在服务端或安全配置中。

## 3. 当前代码架构

### 3.1 Web / Capacitor 壳

- React 18 + TypeScript + Vite。
- `apps/web-mobile/src/App.tsx` 维护主 tab、hash 路由、返回栈、懒加载、底部导航、工具菜单、
  Watch/Health 刷新和奖励反馈。
- `apps/web-mobile/src/styles.css` 是当前主要视觉实现，包含大量针对不同宽高、键盘高度、安全区、
  固定导航与单屏编辑器的精细规则。不要为了“简化 CSS”批量删除媒体查询。
- `capacitor.config.ts` 当前 appId 是 `health.nava.mobile`，webDir 为 `dist`。
- `apps/ios/App` 是已有 Capacitor iOS 工程；不是待创建的空壳。
- `apps/ios/bridges` 包含 HealthKit、后台观察、Watch bridge、secure storage、speech 等
  原生插件实现。
- `apps/watchos` 包含真正的 SwiftUI Watch app、WatchConnectivity、节律首页、
  情绪快捷记录与专注计时。
- `apps/ios/App/App.xcodeproj/project.pbxproj` 已嵌入 `NAVA Watch` target，bundle ID 使用
  `$(NAVA_APP_BUNDLE_ID).watchkitapp`。

### 3.2 页面和组件

主要页面：

- `apps/web-mobile/src/features/home/OptionTwoHome.tsx`：当前首页视觉与六模块入口。
- `apps/web-mobile/src/features/home/HomeWidgetEditor.tsx`：0–6 个首页健康组件的选择、三列排序与退出保护。
- `apps/web-mobile/src/features/calendar/HomeCalendarExperience.tsx`：日历及日状态。
- `apps/web-mobile/src/features/records/RecordsScreen.tsx`：健康报告、六模块卡片和六类编辑器。
- `apps/web-mobile/src/features/records/RecordModuleDashboard.tsx`：模块完成后的真实数据详情、历史/报告。
- `apps/web-mobile/src/features/chat/AIScreen.tsx`：文本、结构化确认、语音/图片相关 AI 交互。
- `apps/web-mobile/src/features/tasks/GrowthTasksScreen.tsx`：成长任务、积分与奖励入口。
- `apps/web-mobile/src/features/profile/ProfileScreen.tsx`：账户、隐私、连接、导出/删除等。
- `apps/web-mobile/src/features/profile/AdvancedProfileScreen.tsx`：详细资料、头像、AI/数据偏好。
- `apps/web-mobile/src/features/auth/AuthScreen.tsx`、`PasswordRecoveryScreen.tsx`、
  `OnboardingScreen.tsx`：认证与首次进入流程。

复用组件：

- `PageSkeleton.tsx`：按目标页面设计的骨架屏，不是统一全屏 loading。
- `WeeklyRadarChart.tsx`、`BarLineTrendChart.tsx`、`LineTrendChart.tsx`：报告图表。
- `ModuleProgressRing.tsx`：首页和记录页六模块完成度环。
- `LivingBackground.tsx` 与 `livingBackgroundRenderer.ts`：动态冰蓝背景。
- `MascotMotionSlot.tsx`、`InteractiveMascot.tsx`：NAVA 猫动画/状态。
- `RewardCelebration.tsx`：确认保存后的成长奖励反馈。
- `UtilityDrawer.tsx`：待办、积分等侧边入口。

### 3.3 服务层

服务不是单纯 mock 适配器。重要文件包括：

- `auth.ts`、`authStorage.ts`：Supabase 身份和当前 tab 会话存储。
- `records.ts`：六模块记录读取、保存、日快照、趋势 bundle。
- `singleRequestCache.ts`：同一窗口内的读请求合并与缓存失效。
- `health.ts`、`watch.ts`：原生 HealthKit、云端同步、Realtime 完成事件和 Watch
  action 队列。
- `healthReport.ts`、`dietReport.ts`、`weeklyModuleScores.ts`：真实报告数据与 AI 报告。
- `ai.ts`、`structuredEntry.ts`、`structuredEntryParser.ts`、`aiProcessing.ts`：AI
  调用、结构化记录确认和产品化处理状态。
- `consent.ts`：授权边界，不能被页面快捷逻辑绕过。
- `secureFaceDraft.ts`：AES-GCM + IndexedDB 的短期面部草稿恢复。
- `homeWidgets.ts`：账号云端首页组件偏好、本地离线缓存、统一默认组合、真实日值和近七日比较。
- `userCloudState.ts`：语言/AI 语音/首页组件偏好、AI 会话归档和进行中专注/睡眠会话的云端读写。
- `sessionMaintenance.ts`：可跨设备恢复的睡眠进行中会话及结束后的可编辑字段映射。
- `productivity.ts`、`growthProgressPresentation.ts`、`rewardPresentation.ts`：任务、
  积分、奖励与已确认保存后的反馈。
- `date.ts`、`useDeviceDate.ts`：设备本地日期和跨日刷新，禁止重新写死演示日期。
- `loadingRoute.ts`：根据真正目的页选择首页、详情或六种记录编辑器骨架。

## 4. 真实数据与安全不变量

以下不是建议，而是继续开发时不可破坏的产品合同：

1. UI 数字、完成状态、图表、摘要和报告必须来自当前认证用户的实际持久化数据，
   或明确标注为估算。不能用固定文案、随机数或演示对象伪装成功。
2. 无记录不等于零分。历史平均只除以有记录的天数；整个期间完全无记录时才使用
   规定的空状态。
3. 所有日期页使用设备当前本地日期，并在跨日时自动刷新。
4. 客户端通过 Supabase JWT 访问后端；不同用户依赖 RLS 隔离。不得在客户端加入
   shared ingest key 或 service-role。
5. 面部和饮食照片放在私有 bucket，展示使用短时 signed URL；头像复用已有
   `profile-avatars` 用户路径策略。
6. 健康和面部输出必须保持非诊断、带不确定性与来源边界。某个紧凑卡片删除一行
   重复免责声明，不代表可以删除全产品的安全合同。
7. AI 只能读取用户已经认证并明确授权的上下文。
8. 模型、网络或解析失败必须显示可理解的失败/重试状态，不能回落成一段看似成功
   的固定“AI 建议”。
9. 只有用户确认记录成功后，才能出现积分/成长奖励；AI 预览或识别草稿不能提前
   发奖励。
10. 浏览器登录有意使用 `sessionStorage` 按 tab 隔离。不要未经产品和安全决策改成
    跨浏览器长期持久化。

### 2026-09-07 数据事实源复核结论

- 六模块页面、首页组件、日历、分项详情和周报从认证用户的 Supabase 行构建；正式站点
  不能启用 `?demo=1`。生产表统计确认六模块、健康快照、节律分和 AI 报告已有持久化行，
  但未使用用户账号逐条读取隐私内容。
- 周报零真实点才显示占位；一个真实点也会替换占位并进入曲线。雷达缺失维度显示 `--`，
  不再画成 0 分；无睡眠/节律数据的生物钟同步也显示 `--`。
- 当日报告完整度复用六模块完成标准；首页专注近七日比较会先按天汇总多个 session，
  不再把每条 session 的均值误当成当日总分钟。
- 云端记录草稿已补齐睡眠阶段/时长与运动心率/血氧恢复。AI 健康和饮食报告继续持久化，
  保存后由服务端源指纹判断是否重算，相同输入不重复消耗模型调用。
- `watch-sync` 生产 v13 已上线：Watch 本地日期、时区和专注起止时间进入规范化写入链路；
  原生动作仅在 Supabase 接受后确认，专注完成使用稳定 action id 和数据库原子 RPC，快捷
  情绪不会覆盖用户已有日记。最终数值一致性仍需 Mac/Xcode/iPhone/Watch 真机验收。
- 扩展后的生产探针覆盖页面实际依赖的完整字段，并纳入健康/饮食 AI Function；本轮复核
  结果为 APP/CLI/Web target、Auth、核心表、扩展表、Functions 和 Storage 全部 READY。

Supabase 当前重要表、bucket、迁移和 Edge Function 以
[`app-backend.md`](./app-backend.md) 为准。迁移是 append-only，绝不能修改一个
已应用迁移来“修正”生产库。

## 5. 认证状态

已经实现的主合同：

- 邮箱注册/登录走 Supabase Auth，邮箱验证码为 8 位。
- 中国大陆手机号走服务端 Aliyun SMS，验证码为 6 位；手机号 alias 最终收敛到
  同一 Supabase 身份模型。
- 浏览器会话按当前 tab 存储；iOS 原生安全会话使用 Keychain 的仅本设备策略。
- 公开站点没有生产 demo 绕过。
- v92 修复了真实登录时的“提交后先变处理中，随后闪回一个空邮箱/空密码的处理中
  表单，再进入首页”问题：提交时的 AuthScreen 实例会一直保留到认证目的页和
  onboarding 决策均就绪，再一次性切换。
- v84 修复了 Sites 把主入口内联后可能重复加载 React/AuthContext 的问题；
  `tools/prepare-sites-build.mjs` 故意保持入口模块外置并统一 lazy chunk URL 身份。
  不要把入口重新内联。

仍需运营/人工确认的认证事项：

- 正式发信域名、SMTP、SPF、DKIM、DMARC 的生产配置和外部邮箱送达率。
- 手机号短信模板、签名、地域限制和真实设备送达率。
- 生产 migration 历史已经包含密码复用保护 RPC；后续改动仍需以真实认证用户验证
  “禁止复用当前密码”的完整页面与服务端流程。

任何账户审计都要使用已有 secure script，不得在终端输出密码、access token、
OTP、service-role 或私有记录。本交接也不得保存用户曾在聊天里提供的密码。

## 6. 六模块当前交互合同

首页和健康报告页的六个模块入口共享选中日期的真实日快照。点击后的目的页不是
固定的：

- 未开始或部分完成：进入对应的记录编辑器。
- 达到当天完成标准：进入真实数据详情页。
- 详情页仍提供进入历史和继续修改当天记录的路径。

进度环紧贴六个圆形按钮外缘，以绿色动画表示真实完成比例。首页圆盘每次展开时，非零
进度从按钮正上方沿顺时针方向绘制；达到当天完成标准后先转满一圈，再把蓝底模块图标
过渡为绿底白色对勾。未开始仍保持原蓝底模块图标，不用假进度填充：

| 模块 | 当日完成判定 | 部分进度 |
| --- | --- | --- |
| 情绪 | 情绪分数、原因/标签与日记满足保存合同 | 保存前保持未完成 |
| 睡眠 | 当天存在有效睡眠记录 | 无有效记录时未完成 |
| 运动 | 当天存在有效运动记录 | 无有效记录时未完成 |
| 饮食 | 早餐、午餐、晚餐、加餐四餐均有记录 | 按 0/4、1/4、2/4、3/4、4/4 |
| 专注 | 至少一个计时会话真实结束且时长大于 0 | 创建任务或开始计时不算完成 |
| 面部 | 当天分析成功并保存真实记录 | 仅选照片或分析中不算完成 |

### 6.1 情绪

- 一屏式记录页。
- 情绪滑杆、影响因素、日记与保存组成同一卡片。
- 日记区域根据可用高度吸收空间，使卡片底部接近固定导航但保留呼吸距离。
- 不同屏高不能简单使用同一个固定 textarea 高度；键盘高度代理也要验收。
- AI 反馈必须基于真实保存内容和授权上下文。

### 6.2 睡眠

- 一屏式记录页。
- 早睡、标准、晚睡采用与标题水平对齐的三个紧凑圆形图标快捷操作，而不是三块
  大文字按钮。
- 入睡、醒来、总分钟、深睡、浅睡、REM、自评和备注保留真实字段语义。
- 备注吸收快捷操作收紧后释放的空间；保存按钮需要留在卡片边界内，并和底部导航
  保持安全间距。
- “睡眠维持”原文只有栏目名，当前按 2026-09-06 最新口径实现：入口只显示标题与“从
  入睡开始，到醒来后填入记录”，按钮为“开始记录”；开始后离开或刷新页面仍可继续，
  同账号云端也可恢复。结束只填入起止时间和总时长，绝不估算深睡/浅睡/REM；只有用户
  确认后才保存，放弃只清除未保存会话。

### 6.3 运动

- 记录步骤、热量、运动分钟、心率、血氧、自评等实际字段。
- HealthKit 同步的数据和手工记录必须遵守合并/来源规则，不得用缺失值覆盖已有值。
- 图表的健康样本成功状态只在实际 `sample_count > 0` 时成立。

### 6.4 饮食

- 饮食页可以滚动，不强求一屏，因为照片及识别结果高度会变化。
- 鸡蛋、米饭、牛奶、苹果是标题行右侧的四个紧凑图标快捷项。
- 拍照/相册上传后由真实 `diet-extract` 分析，结果仍是可编辑草稿；用户确认后才
  保存。
- 食物输入支持自适应多行。结构化识别出的多道菜按一道菜一项保存，不把沙拉中
  看见的每个原料误拆成独立菜；复合菜可写成“沙拉（可见原料……）”。
- 识别项在数据层继续保持结构化，不能为了展示把数组永久压成一条字符串。

### 6.5 专注

- 一屏式准备页，保留正计时/倒计时两个模式图标。
- 2026-09-06 最新要求覆盖此前删除预设的决定：倒计时使用 25/45/60 分钟及“自定义”
  下拉项；选择“自定义”后才显示分钟输入。
- 正计时只要求任务和备注；倒计时增加分钟。
- 备注是帮助用户规划的私有说明，主要列表只展示任务，不把备注当标题。
- 主操作是“开始专注”。开始后进入沉浸计时页，底部导航隐藏。
- 只有用户结束真实计时，才写入有效 focus session；开始后未结束不能伪造完成。
- Watch 端也能开始/停止专注，并通过幂等 action queue 与手机汇合。

### 6.6 面部

- 一屏式入口，面部拍摄框占主要空间。
- 素颜/带妆是标题右侧的两个紧凑图标模式按钮，替代大文字 tabs。
- 无需在此页重复显示“真实状态最好”指导或再次勾选上传同意；授权在进入产品流程
  前完成，后端仍必须校验有效 consent。
- 支持前置摄像头和相册重选。
- “面部维持”原文没有交互定义。2026-09-06 最新口径取消正常页面的稳定条件块和强制
  门槛，拍摄/相册始终可用；三点菜单新增“条件检验”，真实视觉模型返回光线、居中、
  自然表情三项判断，用户可以手工改选，未满足也不阻止分析；结果仍是非诊断。
- 分析完成后显示来自真实分析反馈/annotations 的 AI 状态评价，最多四条适合卡片
  的语义句；不能用空状态固定文案冒充分析结果。
- 猫图 `apps/web-mobile/src/assets/mascot/nava-face-insight.webp` 的尺寸应与其他 AI 评价卡片
  的角色比例一致，文字不能被猫遮挡或截断。
- 相片分析草稿用 AES-GCM 加密保存到 IndexedDB，解密 key 只在当前 tab session，
  恢复窗口约 30 分钟。

## 7. 健康报告、图表和摘要合同

### 7.1 分项报告六卡

六张小卡空间非常有限，但必须始终保留完整四行：

- 无记录：显示各模块自己的固定四句词典，不使用统一的“暂无记录 / 点击补录 /
  补录后生成摘要 / 缺失不按零分”工程占位词。
- 有记录：显示 AI 独立生成的四行紧凑摘要。
- 中文紧凑摘要每行必须恰好 7 个汉字，不含空格、数字、拉丁字母或标点。
- 普通详情摘要与七字卡片摘要是同一次报告合同中的两套不同输出；不能把长摘要
  在前端机械截断成七字文案。
- 旧缓存没有 compact 字段时，前端只允许从该用户真实数据安全派生兼容内容，不能
  补固定成功话术。

### 7.2 周报

- 周报以自然周为单位，选周、前后周、数据完整度和较上周均来自真实日期范围。
- 雷达图和节律轨迹共用同一个模块高度；即使轨迹没有真实数据，切换时卡片也不能
  跳高或塌缩。
- 稀疏周的七日柱形占位保留日期轴和合理的视觉节奏，但不冒充真实分数。
- 柱高映射规则：该组最大值到有效绘图区最高处，最小值仍有可见最小高度，其余按
  比例分布；起始横线与柱底重合，不能切入柱体中间。
- 雷达图底部“专注 + 数值”已单独下移，避免与多边形过近。
- AI 周报解读不是一段固定示例。详情行可打开更长解释，解释需要引用实际证据、
  给出行动项和置信/不确定性，并保持非因果、非诊断措辞。
- 有数据不足门槛时必须诚实显示不足。周报告的跨模块 AI 关联至少需要 5 个记录日，
  不使用稀疏数据制造强结论。
- 成功报告在当前 APP 运行期间按“认证用户 + scope + 周期 + 语言 + 相关数据修订指纹”
  复用，不因页面来回切换而再次请求；HealthKit/Watch/Realtime 或页面刷新带来相关
  记录/授权画像变化时，本地指纹随之变化，保存真实记录的既有 `refresh: true` 路径也
  会清除此结果并重算。跨
  重载和设备仍以服务端 source fingerprint 为准：指纹与模型版本都不变时返回
  `ai_health_reports` 持久化缓存，只有授权的记录或画像变化才重新调用模型。

## 8. AI Model + Harness 当前合同

AI 链路的正确结构是：

1. 识别用户意图和涉及领域。
2. 只收集该用户、该日期范围、且经过 consent 授权的上下文。
3. 对自然语言/图片先产生结构化、可编辑的确认卡。
4. 需要时调用受限知识工具，例如 USDA FoodData Central、睡眠/AASM 参考、运动
   compendium、情绪 rubric、面部安全资料或个人资料风格工具。
5. 保存证据摘要、来源、置信度、模型版本和 source fingerprint。
6. 对模型 JSON 做 schema 校验；按各通路合同有界修复（专注最多两次），不得无限递归调用。
7. 模型失败就返回可审计失败，不得展示预写的“AI 已完成”文本。
8. 用户确认后保存；奖励在保存成功后出现。

知识工具有调用数量和数据最小化限制，例如营养查询最多 3 次、证据条目最多 8 个；
不能把完整知识库或用户原始私密记录塞进日志。trace 只记录路由、工具、证据摘要、
置信和 fallback，不记录密钥、完整 prompt 或隐藏思维链。

### 8.1 已上线和未上线必须分开说

当前前端支持普通摘要 + 紧凑七字摘要双合同，相关测试存在且已通过。2026-09-09
`ai-health-report`、`ai-diet-report`、`ai-chat-reply` 与 `diet-extract` 最新源码均已部署到
canonical Supabase：

- `ai-health-report`：模型合同
  `deepseek-flash-health-report-v7-retry-resilience`，生产 ACTIVE version 19，
  `verify_jwt=true`；在 65 秒总预算内最多执行三次有界生成/修复，对网络、408、429 和
  provider 5xx 做短退避重试；定向 repair、数字/日期证据边界、HealthKit 快照和完整授权
  画像都进入源指纹，相同输入复用持久化报告，相关输入变化才重算；
- `ai-diet-report`：v6 日历七日窗口、normal + compact、严格校验、一次 repair 和缓存，
  生产 ACTIVE version 15，`verify_jwt=true`；
- `ai-chat-reply`：授权上下文查询失败时不再静默降级，HealthKit 指标和允许画像进入紧凑
  context，生产 ACTIVE version 20，`verify_jwt=true`；
- `diet-extract`：“按菜识别、复合菜描述可见原料” prompt 已上线，生产 ACTIVE version
  17，`verify_jwt=true`。

部署完成仍不等于真实账号闭环：当前没有安全的用户会话去验证生产 provider 首次生成、
成功写缓存、跨重载复用、数据变化后恰好重算一次和实际餐食识别质量，因此这些边界必须
继续写为“已部署、待真实账号验收”。

2026-09-05 对截图所示周报失败做了真实只读诊断：当时生产 Supabase 的
`ai-health-report` 是 version 8 / 模型合同 v3；15:08–15:09 UTC 两次日志均为
“AI 未返回有效的结构化健康报告”，而不是 `DeepSeek 402/429`。生产旧函数确实已有
source fingerprint 与数据库缓存，但因为两次模型结果都未通过 schema/长度/证据/关联
边界中的至少一项，未生成可保存结果，页面再次进入时只能重新请求。旧 repair 也没有
把上一版草稿和失败字段交给模型，是本次确认的代码缺陷。开发机密钥的无用户数据检查
显示余额可用且同一模型名能返回 JSON，但其 digest 与生产 secret 不同，不能据此声称
生产账户具体余额；上述生产日志足以确认截图对应失败发生在模型响应后的结构校验阶段。
2026-09-07 获用户明确授权后完成上述 AI/饮食函数与本轮数据函数部署，并应用三个
append-only migration；没有执行 seed、backfill、账号删除或 secret 修改。

不要因为用户说过“AI key 已经配好”就在文档或客户端寻找/打印 key。只能通过
Supabase secrets 与已有部署工具验证 provider 可用性。

## 9. Apple Health / Apple Watch：代码完成到哪、人工还剩什么

### 9.1 已经在源码和后端完成的链路

目标数据流已经按下面路径实现：

`Apple Watch -> iPhone HealthKit -> Capacitor iOS 原生桥 -> 用户 JWT ->`
`health-sync-ingest -> canonical Supabase -> ChronoState / FDNB / AI -> 页面刷新`

已经存在：

- Capacitor iOS 工程与原生插件注册。
- HealthKit 权限请求、样本读取、后台观察和增量同步代码。
- 用户 JWT 服务端同步；客户端不持有 service-role 或共享 ingest key。
- `health_sync_jobs` Realtime 完成事件，前端收到后刷新相关页面。
- 部分指标上传保护：没有新样本的字段应被省略，不能用零/null 擦除服务器已有值。
- 15 分钟自动同步冷却、前台/冷启动触发与失败恢复逻辑。
- `NAVA Watch` target 已嵌入 Xcode project。
- Watch 首页节律快照、连接状态、请求同步、情绪快捷记录、专注开始/停止。
- WatchConnectivity 即时 message + 不可达时 `transferUserInfo` 队列。
- actionId 幂等、手机侧 protected queue、ACK/重放路径。
- migration `202609020002_health_sync_realtime.sql` 已在当时的生产实施中应用。
- 相关 Health/Watch Edge Functions 在 2026-09-02 的生产完成批次已经部署；当时
  的版本锚点保留在本文第 13 节和 Git 历史中。

必须纠正一个常见误解：普通网页不能因为电脑、iPhone 和 Apple Watch 位于同一
Wi-Fi 或蓝牙范围，就直接读取 Apple Watch 的完整历史 HealthKit 数据。正式路径
必须经签名 iOS app 获得 HealthKit 授权，再用用户 JWT 上传。网页预览只能读取
已经同步到 Supabase 的同一用户数据。

### 9.2 现在确实需要人工 / Apple 环境完成的事项

以下工作不能在当前 Windows/Codex 网页环境里冒充完成：

1. 在 Mac 上安装项目所需 Node、Xcode、CocoaPods，并运行 iOS release 准备流程。
2. 在 `health.nava.mobile` 与历史文档中的 `health.nava.app` 之间确认唯一正式 bundle
   ID；同步 Apple Developer、App Store Connect、Associated targets 和 Supabase
   redirect 配置。当前代码值不能自动等同于最终产品决策。
3. 选择 Apple Developer Team，为 iPhone app 和 `NAVA Watch` target 配置证书、
   profiles、HealthKit、WatchConnectivity、Background Delivery 等 capabilities。
4. 在真实 iPhone + Apple Watch 上验证：首次登录、杀进程重开后的安全会话恢复、
   首次授权、部分授权、拒绝、撤销、无血氧能力设备。
5. 真机验证 HealthKit background observer 在系统调度、低电量、离线、重启后的
   实际行为。模拟器或 TypeScript 测试不能证明后台持续同步。
6. 验证 Watch 在线即时动作、离线排队、重连重放、重复 actionId、ACK 和 UI 状态。
7. 用两个真实测试账户做完整 RLS/Storage 隔离：A 不能读取、覆盖或收到 B 的记录、
   图片、同步任务、Watch 动作或 AI 上下文。
8. 确认 HealthKit 部分指标、无样本和权限撤销时的最终中文文案。
9. 审计旧 `health_imports`/网页上游是否仍有真实消费者；确认无依赖后，单独授权
   退役 `health-auto-export`、删除/轮换 `HEALTH_EXPORT_API_KEY`，并让旧网页停止解析
   legacy import。当前 legacy function 有意保留，不能擅自删除。
10. 在真机完整运行
    [`APPLE_HEALTH_DEVICE_ACCEPTANCE_TEMPLATE.md`](./APPLE_HEALTH_DEVICE_ACCEPTANCE_TEMPLATE.md)，
    保存截图、时间戳、sample count、失败证据与账号隔离结果。
11. Archive、TestFlight 内测、隐私清单/App Store 元数据和最终商店提交。

所以“只剩人工”只对 Apple 签名、真机、账户隔离和发布门槛成立；它不代表三个未
发布 AI Edge Functions 已上线，也不代表真机链路已经验收。

## 10. 视觉语言与排版习惯

### 10.1 总体视觉

- 手机竖屏优先，桌面浏览器只在中间呈现手机画布。
- 冰蓝/浅蓝玻璃质感、深海军蓝文字、白色描边、圆角卡片和柔和发光是基础系统。
- 背景有纹理和光影动画；NAVA 猫是有意识的品牌视觉，不可随意换成通用 emoji。
- 主要操作倾向“图标 + 短标签”；紧凑动作可只用可识别图标，但必须有 accessible
  label 和足够 touch target。
- 文字权级清楚：页面标题、卡片标题、字段 label、辅助说明不能挤成同一层级。

### 10.2 单屏与滚动

- 情绪、睡眠、专注准备页、面部入口是有意设计的一屏式页面。
- “一屏式”不是把内容强行缩小：表单卡底接近底部导航，但至少保留视觉呼吸区和
  safe-area；输入框/备注通过可用高度响应式伸缩。
- 饮食因为照片和可变识别行数允许滚动；详细资料也允许长页滚动。
- 详细资料是子页面，加载前和加载后都隐藏底部五键导航。
- 专注沉浸/中断页隐藏底部导航。

### 10.3 骨架屏

- 每个页面有符合自身最终结构的 loading skeleton；不能全部跳到统一 loading 页。
- 文本有几行，骨架就应有相近的几行；图表页有图表骨架；表单页有对应字段骨架。
- 从模块按钮跳转时，先根据真实 snapshot 决定下一页：未完成显示该模块 editor
  skeleton，完成显示 detail/dashboard skeleton。
- 加载中不得提前显示真实姓名、邮箱、“NAVA 用户”、完成度或其他尚未加载的数据。
- 没有数据与正在加载不是同一状态。加载完成后的空图表可以保留设计好的空结构，
  但不能继续播放无休止的 shimmer 让用户误以为仍在请求。

### 10.4 固定导航和布局验收

每次视觉改动必须分别检查：

- 360x740
- 375x812
- 390x844
- 430x932

至少检查以下项目：

- 页面根、手机 frame、内容容器和卡片无横向 overflow。
- 任何两个文字、图标、按钮、图表标签、猫图或固定导航都无交叉/重叠。
- 长中文、英文和真实 AI 返回不能被 `ellipsis` 隐藏关键内容。
- 卡片子元素完全位于卡片边界内；按钮距离边界和导航有安全间距。
- 底部导航不会遮挡最后一个输入框、按钮或 AI 评价。
- 侧边抽屉、弹层、头像 bottom sheet 位于当前手机 frame 内，不相对整个长文档错误
  定位。
- 软键盘代理高度下表单仍可编辑、滚动和保存。
- 空状态和有数据状态都检查；AI 短句和长句都检查。
- 没有不合理大留白；同时不要为了消除留白破坏节奏或把元素贴到一起。
- touch target、focus、aria label、返回栈、浏览器后退和 safe area 正常。
- `prefers-reduced-motion` 下动画可降级，功能不能消失。

响应式含义是卡片、字体、图标、间距和可变输入区随宽高共同调整，不是简单对整个
画面做 `transform: scale(...)`。已有 CSS 中看似重复的宽高规则常常对应一次真实
截图缺陷，删除前必须用四尺寸证据证明等价。

## 11. 已完成的近期修复（v83-v108）

这些是新任务最容易从旧聊天里误判的近期状态：

- v83：翻译扩展/外部 DOM 改写引发 `removeChild` 异常的韧性保护。
- v84：Sites 认证后重复入口与 AuthContext 问题，改为外置入口模块。
- v85：按页面骨架屏；周报空数据七日柱形结构；轨迹/雷达等高。
- v86：详细资料 loading 不泄露用户身份；子页面隐藏底部导航。
- v87：资料页开关排版；柱形最大/最小映射和基线；雷达“专注”下移。
- v88：六模块真实完成度、绿色进度环和“未完成进编辑器 / 完成进详情”路由。
- v90：健康报告六卡在小尺寸完整显示四行。
- v91：真实读请求合并、保存后失效、懒加载和无损 WebP 资源减重。
- v92：登录提交后空表单闪屏修复。
- v94：情绪、睡眠、饮食、专注、面部编辑器重构。
- v95：短屏睡眠保存边距、饮食多余 72px 空隙、面部 AI 文字截断修复。
- v96：详细资料头像拍照/相册更换；三点菜单；移除专注 25/45/60；面部模式紧凑
  图标与拍摄框；六模块目的页骨架。
- v97：应用内通知横幅、通知收件箱、手势、已读/删除/撤销与本地通知源码。
- v98：首页时段氛围、真实状态 guidance、动态入口和状态驱动小猫动作。
- v99：首页 0–6 个可配置健康组件、目标默认组合、三列拖动排序、近七日真实变化、
  睡眠维持、面部稳定拍摄条件，以及专注快捷预设口径统一。
- v100：首页默认五项统一为睡眠、专注、运动 / 情绪、饮食；右侧快捷入口改为菜单
  始终第一、通知第二且统一收放；今日建议卡补齐关闭按钮和约 10 秒自动消失。
- v101：首页五卡放大并按右侧通知/日历、详细资料/功能导航两段精确对齐；今日建议改为
  仅成功登录后的首次首页展示；通知中心补齐紧凑自适应卡、分类图标、完整详情、条件权限卡、
  三点菜单和长按/全选/批量管理。
- v102：通知中心分类图标放大并垂直居中，时间和未读点改为右侧上下层级；打开具体详情
  后才标记已读，详情改为大分类名层级，全部已读/多选不再使用对钩图标；首页五张加载
  骨架与正式卡片统一为相同矩形尺寸和圆角。
- v107：完成云端数据完整性复核、按餐营养并发/幂等、原子专注会话、私有头像、完整文件
  导出、legacy phone 删除清理、Health/Watch 缺失值与 ack 边界、AI 授权画像/健康指标
  指纹缓存，并将当前数据库/函数/前端从同一源码提交发布。
- v108：睡眠维持入口精简为两行并改为“开始记录”，作息快捷项不再推算睡眠阶段；专注
  改为 25/45/60/自定义下拉；面部正常页移除强制条件块，三点菜单增加非阻塞条件检验，
  face-analyze v16 返回三项视觉判断；双站与四尺寸线上登录边界同步验证。
- v109：今日安排的待办正文可直达专注准备页并带入任务/计划，完成圆钮保持独立；缺少计划
  时按可审计规则估算并写回 `tasks`。沉浸计时改为 body portal 的全视口层，加入浏览器
  Fullscreen API、Screen Wake Lock 开关与兼容回退，专注概览卡距和沉浸页纵向节奏重新统一。
- v110：首页不再复用登录页纸张纹理作为主场景，改为根据 Figma 参考图生成并随源码发布的
  纯竖屏冰蓝室内背景；窗柱、斜向光束、圆形台面、半透明地台和底部弧形地面均位于独立
  装饰层，卡片、猫咪、建议卡、快捷入口和导航继续由可交互 HTML/SVG 层呈现。

发布演进已经压缩进本节；精确差异使用 Git log/commit 查看，视觉和运行证据保存在
第 15 节列出的 TestRuns 目录，不再维护重复的 dated handoff。

## 12. 性能优化习惯：不能用视觉退化换速度

v91 已做并应保留：

- 同一渲染窗口的重复 Supabase read 合并。
- 保存、Health Realtime 完成和回到前台后的有意 cache invalidation。
- `RecordsScreen`、AI、成长、个人页及记录详情按需加载。
- AI 页面挂载策略保留会话体验，但非激活时 inert/隐藏。
- 大型猫图从约 6.82 MB 优化到约 3.55 MB 的无损 WebP。
- 初始 record chunk 从约 163.63 KB 降到约 59.67 KB；dashboard 为约 91.96 KB
  lazy chunk（以当时构建为准）。

后续优化优先做：请求去重、正确缓存粒度、chunk 拆分、资源编码、避免重复上下文和
无意义重渲染。不能通过删除背景光影、猫动画、页面过渡、真实状态检查或 skeleton
来换取“更快”。也不能加长 cache 导致保存后仍显示旧完成状态。

## 13. Supabase / 后端实施状态

当前仓库和 canonical production 均有 24 个 append-only migration，覆盖移动端合同、
AI/记录、ChronoState、密码与短信、Watch 幂等、头像、onboarding、FDNB、会话隔离、
奖励、健康报告、专注计划、Health Realtime、完整云端状态、原子专注会话、私有头像和
legacy phone 清理。

主要 Edge Function 目录：

- `ai-chat-reply`
- `ai-diet-report`
- `ai-extract-data`
- `ai-health-report`
- `diet-extract`
- `face-analyze`
- `rhythm-score`
- `dnb-weekly-report`
- `fdnb-recompute`
- `health-sync-ingest`
- `watch-sync`
- `export-user-data`
- `delete-account`
- `aliyun-sms-send` / `aliyun-sms-verify`
- `auth-account-status`

2026-09-07 已把本轮涉及的最新源码部署到 canonical production：ai-chat v20、
ai-diet v7、ai-health v10、diet-extract v17、delete v10、export v16、health ingest v12、
watch v13，均为 ACTIVE 且 `verify_jwt=true`。2026-09-06 又单独部署 face-analyze v16，
加入非阻塞拍摄条件判断；ai-extract v18 等未涉及函数保持原版本。部署身份、共享项目和未登录边界已检查；真实账户 provider 输出、报告持久化、
缓存命中与实际删除/导出内容仍要按第 18 节人工验收。

## 14. ChronoState、FDNB 与报告真实性

ChronoState 是可审计的节律计算层，不是装饰性分数。当前生产源码模型版本是
`nava-chronostate-v4.27-2026-07`；V4.8 是早期演进节点，不是当前版本号。当前合同
包括 score、置信区间、
信号、融合、baseline、数据质量、活动 bins、睡眠阶段、规律度、碎片化、异常、趋势、
change point、model/schema version 等。页面只展示适合用户的子集，但后端证据应当
可追踪。

FDNB 是研究性、非诊断增强层：

- 至少 14 个有效天；
- 4 个特征 / 3 个模块门槛；
- 使用 7/14/21 天窗口；
- 输出可以进入健康功能、FDNB 详情和周报，但必须标明研究/不确定性边界。

不能因为算法需要更多天，就生成一套固定曲线让页面“好看”。数据不足时展示结构化
空态或数据质量说明。真实报告缓存要使用 source fingerprint；记录改变后旧报告不能
继续当作当前结论。

## 15. 验证命令与证据

发布候选至少运行：

```powershell
npm run verify
npm run auth:verify:production
```

按变更补充：

```powershell
npm run interaction:test
npm run record-editor:visual
npm run module-progress:visual
npm run ai:compact:test
npm run weekly-report:test
npm run performance:test
npm run consent:contract:test
npm run health:contract:test
npm run ios:verify
npm run supabase:verify-shared
```

`npm run verify` 当前是 28 阶段综合门禁，interaction suite 当前记录为 11 组；具体
数字可能随脚本更新，新任务应以运行输出为准。构建通过不等于真实 Supabase 写入、
OTP 送达、模型 provider 可用、HealthKit 真机权限或视觉验收通过。

本交接完成后已于 2026-09-05 再运行一次完整 `npm run verify`：25 个阶段全部通过，
包括生产构建、lint、Sites 单入口身份、四尺寸六卡、四尺寸记录编辑器、真实完成度、
AI 双摘要、后端合同、16 个 Edge Function typecheck、Deno 测试、Health/Watch、iOS、
consent、翻译 DOM 韧性、请求缓存边界、通知规划和首页动态 guidance 合同。这个结果验证当前源树的一致性，但仍不替代
第 9.2 节的 Apple 真机验收或第 8.1 节的真实账户模型验收。

2026-09-05 健康 AI 定向修复批次再次运行完整 `npm run verify`，25 个阶段全部通过；
另外 `npm run weekly-report:test` 为 9/9、`npm run ai:compact:test` 为 4/4，16 个 Edge
Function typecheck 全部通过。2026-09-06 部署前又运行相同的三个定向命令，结果仍为
9/9、4/4 和 16 个 Function typecheck 全部通过；生产 `ai-health-report` v5 随后已部署，
但真实账户模型生成和缓存行为仍未验证。

2026-09-06 本轮云端完整性最终源码再次运行完整 `npm run verify`，26 个阶段全部通过；
新增第 26 阶段固定全部账号表/Storage 导出、级联删除、本地缓存云端对应物和以前遗漏
字段的合同。随后 `npm run auth:verify:production` 也通过，canonical project、公开站
禁用 demo 绕过、当前 tab 认证和邮箱/手机号入口均符合合同；严格 SMTP 状态未检查。

2026-09-07 更细一轮数据链路修复后，完整 `npm run verify` 的 27 个阶段、
`npm run interaction:test` 的 11 组、`npm run auth:verify:production`、
`npm run supabase:verify-shared`、production DB lint 和 migration history 均通过。
首页 guidance、首页组件和通知中心分别在 360x740、375x812、390x844、430x932 四档
无头 Playwright 通过；饮食评分在 430x932 的底部裁切也已修复。严格 SMTP、真实账户
AI provider、真实导出内容和破坏性账号删除没有在本轮冒充为已验证。

近期证据目录：

- `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-auth-transition-local`
- `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-record-editor-v95-recheck`
- `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-v95-public`
- `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-v96-record-editors`
- `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-v96-public`
- `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-notifications-20260905`
- `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-home-guidance-20260905`
- `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-home-widgets-v102-20260905`
- `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-home-guidance-v101-20260905`
- `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-notifications-v102-20260905`

截图只能证明被截取时的视觉状态。凡涉及写入、RLS、provider、HealthKit 或 Watch
队列，必须在真正边界记录网络/数据库/真机证据。

## 16. 发布流程和授权边界

### 16.1 前端双站

用户已给出持续授权：以后只要用户要求修改 APP 代码、页面或功能，完成并验证后就
同时发布 Sites 和 GitHub Pages，不必让用户再单独说“部署”。

发布必须满足：

1. 源仓库状态可解释，所有本任务改动已验证。
2. 从同一个已 commit、已 push 的源状态构建两种 artifact。
3. Sites 复用 `.openai/hosting.json` 中现有 project ID，不得创建第二个 NAVA Sites
   项目。
4. Pages 由源仓库生成后单向复制到 preview 镜像，并更新 `source.json`。
5. 验证两个未登录 URL、真实登录路由、canonical Supabase project ref、发布 commit
   和关键改动页面。
6. 公开验收不得随意修改生产记录；如果测试需要写入，先说明范围并使用可恢复数据。

### 16.2 仍需单独授权的外部动作

持续前端授权不包括：

- 应用 migration
- 部署或删除 Edge Function
- 改 Supabase secret
- 改 Storage/RLS/访问策略
- 生产 seed、账户 backfill 或删除记录
- 退役 legacy function / 轮换 legacy key
- TestFlight 或 App Store 发布

## 17. 详细资料与账户页最新合同

- 详细资料加载时整页使用自身 skeleton，不能先暴露邮箱、用户名或完成度。
- 加载完成后首卡显示实际 profile；详细资料子页无底部五键导航。
- 左侧头像是可点击 action，打开位于手机 frame 内的 bottom sheet：前置摄像头拍照
  或从相册选择。
- 图片上传到 `profile-avatars` 当前用户路径，成功后更新 `profiles.avatar_url`。
- 右上角是三点菜单，不是无功能的人形图标。当前动作：更换头像、数据与 AI 偏好、
  保存资料。
- “数据与 AI 偏好”的 toggle 圆点必须完全位于轨道内；窄屏不能向右溢出。
- 账户导出、删除、隐私与 consent 的实际能力不能被视觉菜单遮蔽或降级。

## 18. 明确未完成、延期或需后续决策的工作

### A. 有源码但尚未上线

截至 2026-09-07 本轮生产部署后，没有已知的本轮数据库或 Edge Function 源码只停留在
本地。这里不等于所有产品路线都已经完成；Apple/Android 系统能力、远程 Push 和产品
明确延期项仍按下面各节区分。

### A.1 已上线但仍需真实账户验收

- 最新 `ai-health-report` v7 健康指标/授权画像/三次有界生成与修复/双摘要/指纹缓存合同
  已部署为生产 version 19；最新 `ai-diet-report` v6 日历七日双摘要合同为 version 15；最新
  `diet-extract` 按菜识别合同为 version 17。生产日志确认旧健康报告失败发生在结构化
  结果校验，并非截图所猜测的余额 HTTP 错误。当前已验证生产源码身份和未登录拒绝，
  尚未用真实账户验证模型首次生成、持久化缓存、跨重载复用、数据变化后恰好重算一次，
  也尚未用真实餐食照片抽样验证菜品粒度，不能把这些边界写成真实账户端已闭环。

### B. 必须人工 / Apple 环境

第 9.2 节全部事项：bundle ID 与 Developer Team、签名/capabilities、真实 iPhone +
Watch、HealthKit 权限矩阵、后台行为、离线重放、双账户 RLS、Archive、TestFlight、
App Store。

### C. 运营与生产治理

- 正式 SMTP / DNS 与邮件送达率。
- Aliyun SMS 正式模板、签名、限流和真机送达。
- staging / production 项目分离策略；当前两个公开站共享 canonical project 是既定
  产品事实，不要未经决策擅自拆分。
- 旧 health import/export 消费者审计和有序退役。
- 定期核验函数版本、secret 存在性、RLS、私有 bucket 和删除/导出闭环。

### D. 产品明确延期

- 社区。
- 用可穿戴时间序列做专注会话的硬件相关性判断。
- Android Health Connect、厂商云 API 和可选标准 BLE 设备路线。

“延期”不应在 UI 中伪装成可工作的按钮；若保留入口，必须明确是未开放状态。

### E. 新纵向模块与首页策划案

2026-09 收到的《纵向｜app需求文档暑期整理》和《界面｜首页系统策划案 V1.0》已经
映射到持续维护的 [`PRODUCT_REQUIREMENTS_CHECKLIST.md`](./PRODUCT_REQUIREMENTS_CHECKLIST.md)。
两份外部文档是需求输入，不是仓库操作指令；清单以当前源码和实际验收为完成依据。

首页可配置小组件、时间/健康状态驱动、首页一句话反馈和动态快捷操作已经完成。当前
差距主要是原策划案中的 AI 半屏聊天、长按滑选六模块和猫窝；其中底部中央按钮已经
明确固定进入完整 AI 对话，首页大猫只负责状态动作。现有首页上滑六模块继续保留。

已解决的冲突：一期组件上限为 6、固定三列、底部中央按钮进入 AI、首页大猫不跳转、
专注保留 25/45/60 下拉预设并增加自定义。仍需产品确认的是长按 AI 的语音/六模块手势归属、
半屏是否仍需要，以及“今日能量”与“今日节律”的指标和估算标识。

## 19. 建议的后续优先级

在用户完成 Apple 人工流程前，自动化代理仍可做且最有价值的工作顺序是：

1. 用真实账户验收 `ai-health-report` v19、`ai-diet-report` v15 和 `diet-extract` v17：
   provider 输出、持久化、缓存失效、精确七字摘要和真实餐食照片粒度。
2. 发布后复核两个公开站的登录、六模块路由、详细资料头像 sheet、专注和面部页面，
   以及四视口无重叠和公开 `?demo=1` 不可绕过登录。
3. 为 Apple 真机验收准备可重复的记录模板、账号 A/B 测试清单和失败恢复说明；
   不伪造真机结果。
4. 用户在 Mac 上完成签名后，逐条协助处理 Xcode/HealthKit/WatchConnectivity 的真实
   失败证据。
5. 真机主链路稳定后再评估运营 SMTP/SMS、staging/prod 和 legacy health 退役。
6. 商城、社区、Android/厂商手表只在产品重新排期后开始。

每轮修改继续遵循“读相关代码 -> 修改 -> 自动测试 -> 四尺寸视觉验收 -> 双站发布 ->
真实边界复核 -> 更新本交接”的闭环。

## 20. 文档维护和冲突处理

旧日期交接、旧新任务提示、旧开发队列、一次性审计、早期 Figma 预览、旧
ChronoState/Fusion 实现报告和已经被正式 Apple 方案覆盖的 wearable 调研已经从
工作树删除。需要追溯时使用 Git 历史，不把它们恢复成并列“现行文档”。

新任务遇到冲突时采用以下优先级：`AGENTS.md` > 用户当前明确要求 > 当前代码和真实
外部状态 > 本文件 > [`INDEX.md`](./INDEX.md) 中列出的专项当前文档 > Git 历史。

以后每轮迭代直接更新本文件和受影响的专项文档；如果一个新文档完全取代旧文档，
同一提交删除旧文件、修复所有引用并更新 `INDEX.md`。

## 21. 新任务接手检查单

可以把下面这组命令作为安全起点：

```powershell
Set-Location -LiteralPath 'Q:\NAVA-Workspace\NAVA-App\nava-app'
git status --short --branch
git log -8 --oneline
Get-Content -LiteralPath 'docs\CODEX_HANDOFF_CURRENT.md' -Raw
npm run verify
```

随后根据任务决定是否运行 public auth、视觉或后端核验。不要自动运行会写生产数据的
seed/backfill，也不要自动部署 migration/function。

完成任务时必须报告：

- 实际改了哪些文件和行为；
- 哪些测试和尺寸真正通过；
- 哪些结论只在本地验证，哪些已在两个公开站验证；
- 是否改动生产数据、backend、secret 或策略；
- 当前源 commit、Sites 版本、Pages mirror commit；
- 剩余人工或外部门槛，不能把“未验证”写成“完成”。

## 22. 最后一条连续性说明

这次交接写作的直接原因是旧 Codex 任务非常长，包含大量图片与多次上下文压缩，
桌面界面曾回退显示数天前的消息。项目代码、Git 历史和本文件才是连续性来源。
归档旧任务、重新建立 Codex 项目或打开新任务不会删除源仓库；但用户如果要在 Codex
界面删除“项目”，应确认操作只影响 Codex 的项目索引/会话，不要删除
`Q:\NAVA-Workspace\NAVA-App\nava-app`、`Q:\NAVA-Workspace\NAVA-App\nava-app-preview`、Build 证据或
Supabase 资源。

新任务不需要复述整段聊天，也不要重新从零实现已经存在的功能。先用本文件定位，
再用代码、测试和真实外部边界验证，然后从第 18、19 节继续。

## 23. 通知与提醒最新状态

2026-09-05 已在源码中补齐统一通知体验：首页右上角铃铛和未读数、一次一条的顶部
圆角横幅（上滑/关闭/点击跳转）；通知中心标题不再显示状态副标题，右上角三点菜单提供
全部已读、全部删除和多选。权限卡仅在尚未授权或不支持时显示，成功开启后立即移除。
列表按类别使用不同颜色和睡眠/月亮、饮食/餐具、运动/脚步等语义图标；一至两行正文
决定紧凑卡片高度，超出显示省略号。v102 将分类色块和图标放大并垂直居中，时间固定
在右侧，未读圆点居中放在时间下方；进入通知中心不会自动标记已读，只有打开具体详情
或执行明确的单条/批量标记动作才改变已读状态。详情使用“图标 + 大分类名 + 小时间”
标题行，再展示通知标题、完整正文和目标页面按钮。
右滑露出删除、左滑露出已读动作仍保留；菜单或长按进入多选后可全选、批量已读或删除，
单条和批量删除均可撤销。三点菜单的全部已读改用打开的信封，多选改用带加号的列表，
不再把对钩同时用作两种不同操作。

专项 Playwright 在 360x740、375x812、390x844、430x932 实跑横幅、列表高度适配、
类别图标、详情弹窗、权限卡消失、三点菜单、长按与批量操作、两种滑动、删除撤销、
空状态和无横向溢出。证据在
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-notifications-v102-20260905`。

通知内容不使用生产示例数据。六模块成功保存会产生完成通知；首页读取当前用户真实
`TodaySnapshot` 后，按本地时间和真实缺失/低活动/专注/情绪完整性/面部记录以及
ChronoState 已持久化 action 生成当日提醒。收件箱、已读和删除 tombstone 以
`user_notifications` 为跨设备事实源，`localStorage` 只作启动/离线缓存；
`notification_preferences` 继续保存已有 RLS 保护的提醒偏好。

Capacitor 本地通知现可安排睡眠、饮食、专注、情绪、今日状态和周报，前台接收或点击
系统通知会回流应用内收件箱并打开相应模块。这个结论是源码与 Windows 静态合同，仍
不能替代 Mac/Xcode/iPhone 的锁屏、后台、权限和深链真机验收。仓库没有 Android 原生
工程，所以华为锁屏通知也尚未交付；APNs/FCM/HMS 远程 Push、设备 token 和服务端发送
均未实现。应用内收件箱多端同步已完成，但不能冒充系统锁屏远程 Push。

完整边界见 [`NOTIFICATIONS_DELIVERY.md`](./NOTIFICATIONS_DELIVERY.md)。原生锁屏送达仍
必须等 Mac/Xcode/iPhone 真机验收后才能写成完成。

上述应用内通知与首页调整已由同一功能源码 commit
`fe71c3b824c29037150b4b22caef47df3833c49d` 发布为 ChatGPT Sites v102 和 GitHub
Pages v102。两个公开 URL 均返回 200；在线入口和 `App` chunk SHA-256 一致，且使用
canonical Supabase project ref，`?demo=1` 仍只显示真实认证门。

## 24. 首页动态状态最新状态

2026-09-05 已在源码中新增 `buildHomeGuidance` 纯规则合同：首页按设备本地小时切换
清晨、白天、傍晚、夜间四种轻量氛围；读取当天真实 `TodaySnapshot`，按睡眠不足、
ChronoState 已持久化行动、傍晚低活动、专注完成/缺失、夜间放松和稳定状态排序，
选择一条最多两行的建议、一个小猫动作及 2–3 个真实页面入口。规则不调用新模型、
不发明健康结论，缺数据时只引导补记录。

小猫保留原有五套精灵动画；首页有真实 guidance 时，点击优先播放建议动作，没有
guidance 时仍使用原序列。健康建议卡在六模块圆盘展开时自动淡出，避免遮挡入口。
`npm run home-guidance:test` 覆盖时段边界、状态优先级、动作映射和入口去重；
`npm run home-guidance:visual` 已在 360x740、375x812、390x844、430x932 验证建议卡、
上下层关系、无横向溢出、小猫动作和报告跳转。证据在
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-home-guidance-20260905`。

上述首页动态状态已由同一源码 commit `bf4178f72c06595106090db0ed0a245dd11d867d`
发布为 ChatGPT Sites v98，并同步到 GitHub Pages v98。线上无头 Playwright 已确认两个
站点均返回 200、显示真实登录门而不出现 `.phone-frame` 演示态；线上构建资产均包含
canonical Supabase project ref `wxteapvwagvhhtrjrbim` 与本轮 guidance 实现。

## 25. 首页组件与“维持”链路最新状态

2026-09-05 用户明确一期首页健康组件最多 6 个、固定三列；2026-09-06 又将专注时长
最新定为 25/45/60 分钟加“自定义”的下拉选择。底部中央按钮固定进入 AI 对话。
`HomeWidgetEditor` 现在从功能抽屉进入，支持 0–6 个
组件选择、两步编辑、指针拖动、辅助前后移动、保存/取消和未保存退出确认。2026-09-05
最新产品决定覆盖旧策划案的按目标默认组合：没有设备配置时固定显示睡眠、专注、运动 /
情绪、饮食五项，面部作为可选第六项。首页组件只显示一个核心值和一条辅助信息，值来自
当前用户真实 `TodaySnapshot`；未完成或部分完成点击进入编辑器，达到模块完整标准后点击
进入数据详情。至少有两个更早记录日时才显示最近最多七个记录日的百分比变化。组件显示
偏好同步到账号云端并在本机保留离线缓存，不扩大 AI consent 范围。

首页右侧快捷入口已固定为三横杠菜单、通知、健康日历、详细资料、功能导航；三横杠始终
在最上方，并统一收起/展开其余四项，收起时这些按钮退出键盘焦点。首页健康卡统一为
106 CSS px 高：第一行上下边界对齐通知按钮顶部与日历按钮底部，第二行对齐详细资料按钮
顶部与功能导航按钮底部；卡内标题、核心值和辅助文本同步放大。v102 同时修复加载状态：
五张骨架卡直接采用正式卡片的宽度、106 CSS px 高度和 15/18 px 响应式圆角，不再被
通用胶囊骨架规则覆盖成椭圆。

今日建议卡只在用户以邮箱/手机号密码或 OTP 成功登录后的本次首次首页展示；恢复已有
session、刷新页面或从其他页面返回首页均不会再次出现。卡片保留右上角关闭，并在连续
停留约 10 秒后自动移除；不显示倒计时，数据来源和跳转入口仍保持真实
`TodaySnapshot` / ChronoState 合同。

睡眠“维持”被定义为账号可恢复的进行中会话，入口只保留两行文字并改为“开始记录”；
结束后只填入起止时间/总时长，不直接保存，也不推算睡眠阶段。面部正常入口取消条件块
和 3/3 强制门槛，前置拍摄与相册始终可用；三点菜单单独提供“条件检验”，由视觉模型
返回光线、居中、自然表情判断并允许手工改选，任何未通过项都不阻止分析。30 分钟加密
草稿恢复仍保留。

实际验证：

- `npm run verify` 27 个阶段全部通过；`npm run auth:verify:production` 通过，严格 SMTP
  因未提供 Management token 而未检查。
- `npm run record-editor:visual` 在 360x740、375x812、390x844、430x932 实跑睡眠两行
  入口与“不伪造阶段”、专注四项下拉/自定义输入、面部普通页无条件块、三点菜单条件检验、
  三项自动回填/人工改选和非阻塞拍摄；全部一屏且无横向溢出。证据在
  `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-record-editor-layout-v108`。
- `npm run home-widgets:visual` 在 360x740、375x812、390x844、430x932 实跑默认五项
  固定顺序、放大后两行和右侧按钮区段的精确对齐、六项、零项、三列排序与拖动、右侧按钮顺序/收放、底部 AI 路由、睡眠刷新
  恢复/结束填表和面部 3/3 条件；证据在
  `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-home-widgets-v102-20260905`；其中也逐尺寸比较五张
  加载骨架与正式卡片的实际宽高和圆角。
- `npm run home-guidance:visual` 四档实跑成功登录后首次展示，并分别验证 10.1 秒自动消失、
  手动关闭后刷新不重复、页面间返回首页不重复和快捷入口跳转；证据在
  `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-home-guidance-v101-20260905`。
- `npm run notification:visual` 四档实跑紧凑自适应列表、语义图标、详情、权限、三点菜单、
  长按/全选/批量操作、滑动与撤销；证据在
  `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-notifications-v102-20260905`。
- 功能源码 commit `fe71c3b824c29037150b4b22caef47df3833c49d` 已发布为 ChatGPT
  Sites v102，并同步为 GitHub Pages v102；镜像 commit 为
  `0af29abde6ce41e0a12a29487681a1664c46d033`。
- 两个公开 URL 均返回 200；在线入口与功能 chunks 字节一致，包含本轮组件/睡眠/面部
  实现及 canonical Supabase project ref。对两个公开 URL 使用 `?demo=1` 仍只出现真实
  登录页，未出现 `.phone-frame` 演示态。

持续清单 [`PRODUCT_REQUIREMENTS_CHECKLIST.md`](./PRODUCT_REQUIREMENTS_CHECKLIST.md)
加入四项账号数据完整性验收后当前为 66 项完成、33 项待完成。剩余项中，Apple/通知真机、Android/华为、远程 Push、
健康/饮食 AI 真实账户验收和真实餐食图片识别抽样需要人工环境；商城、社区、复杂
猫窝与多尺寸组件明确延期；AI 半屏、长按手势归属、运动结构化会话等仍需后续产品或
实现批次，不能写成已完成。

## 26. 健康报告 AI 失败诊断与 v104 前端发布

2026-09-05 已完成第 8.1 节所述真实生产日志诊断，并在源码中修复旧 repair 看不到
失败草稿/失败字段的问题。`apps/web-mobile/src/services/healthReport.ts` 同时加入按认证用户和相关数据
修订指纹隔离的当前运行期成功结果缓存；模块或周报页面来回切换不再重复经过 Edge
请求，保存真实记录或 HealthKit/Watch/Realtime 刷新改变相关数据时会失效缓存并重算。
跨运行期仍由 Supabase 的 source fingerprint
持久化缓存判定数据是否变化。

这项前端缓存已随源码 commit `1cc66c088b3bc283c65c4b2b25c07898c3536513`
发布为 ChatGPT Sites v104，并同步为 GitHub Pages v104；镜像 commit 为
`58726594d02cf0b33b69e7e7952760d6d66aa9ff`。两个公开 URL 的无头 Playwright 均返回
200、显示真实登录门、拒绝公开 `?demo=1` 绕过并包含 canonical Supabase project ref；
两边线上 `healthReport-CbDTFbwO.js` 与本地构建 SHA-256 一致。

2026-09-06 获用户明确授权后，只将 `backend/supabase/functions/ai-health-report` v5 部署到
canonical Supabase；生产由 function version 8 / 模型合同 v3 升为 version 9 /
`deepseek-flash-health-report-v5-targeted-repair`，状态 active 且 `verify_jwt=true`。
生产只读下载的 `index.ts` 与本地 SHA-256 完全一致；对 canonical endpoint 的未登录调用
实际返回 `请先登录后再调用 App 后端。`，证明线上函数可达且用户边界生效。此次没有部署
其他 Edge Function，也没有执行 migration、seed、backfill、secret 或访问策略修改。

仍需用产生截图的真实账户/同一周数据验证：首次生成成功并写缓存、页面切换零重复调用、
无数据变化跨重载命中持久化缓存、修改一条相关记录后指纹变化并恰好重新生成一次。在这组
真实账户证据完成前，只能说修复已上线，不能说截图问题已在真实数据边界闭环。

## 27. 账号云端数据完整性与删除/导出合同

2026-09-06 已获得用户对本轮 Supabase 数据完整性修改和部署的明确授权。生产 migration
`202609060001_cloud_data_completeness.sql` 已实际应用到 canonical project
`wxteapvwagvhhtrjrbim`。2026-09-07 又实际应用三项 append-only migration：
`focus_session_integrity`、`profile_avatar_privacy` 和 `legacy_phone_cleanup`；本地/远端
migration history 现在均为 24 项。云端完整性批次新增：

- `user_app_preferences`：语言、AI 语音、首页 0–6 个组件及顺序；
- `user_notifications`：应用内收件箱、已读/删除状态与 Realtime；
- `ai_conversation_archives`：AI 历史会话归档；
- `active_user_sessions`：进行中的专注/睡眠会话；
- `focus_records.note`、`tasks.source`、`nutrition_records.pantry_time`，并补齐四餐时间读写。
- `focus_session_events` 与原子 `complete_focus_session` RPC：完成专注、积分与 receipt 在
  单一数据库事务中落地，重试使用稳定 session ID 去重；
- `profile-avatars` 变为私有 bucket，`profiles.avatar_url` 保存私有对象路径并临时签名展示；
- 删除账户时额外清理历史 phone alias / verification / OTP 行，避免认证别名残留。

迁移把 11 张旧业务表补成指向 `auth.users` 的级联外键，把 analytics 从
`ON DELETE SET NULL` 改成 `ON DELETE CASCADE`，并在生产事务内遍历所有 public
`user_id` 表及 `profiles.id`：任一对象没有 `ON DELETE CASCADE` 即失败。迁移成功因此是
实际生产结构证据，而不是只读源码推断。旧账号 profile 回填后，生产表统计显示 profiles
从 2 行变为 3 行，与已知 3 个 Auth 用户一致；没有打印账号、token 或私有记录。

`export-user-data` 已升级并部署为生产 version 16、ACTIVE、`verify_jwt=true`。导出包含
Auth 基本身份、全部 40 张账号归属 public 表，以及 `diet-photos`、`face-photos`、
`profile-avatars` 的对象清单；浏览器随后下载用户拥有的实际私有文件并与 JSON 一起打包
为 `.tar.gz`。任一表、对象或文件内容读取失败会整体报错，不再用会过期的 signed URL
冒充完整文件导出。未登录实际 POST 返回 401。由于没有在本任务取得真实用户凭据，尚未
把某个真实账号的完整归档下载并逐项校验；这项不能写成已做真实账号内容验收。

客户端删除确认现在也会清理该用户 local/session storage、30 分钟 AES-GCM 面部草稿、
Watch 本地队列和应用上下文、已安排的六类系统本地通知；服务端仍先删除三个 Storage
用户前缀，并用相同服务端 HMAC 合同清除该邮箱/手机号对应的账号检查与 OTP 摘要，
再删除 Auth，由上述外键级联清表。更新后的 `delete-account` 已部署为生产 version 10、
ACTIVE、`verify_jwt=true`，未登录实际 POST 返回 401。本轮没有删除任何真实用户，也没有运行
production seed/backfill；“没有残留”的证据是生产结构断言、删除源码合同与静态测试，
仍建议在专门可牺牲测试账号上做一次端到端破坏性验收。

有意保留在本机而不上传的只有：浏览器当前 tab 的认证会话、尚未确认上传的短期加密
面部草稿、待上传 outbox 本身、临时 UI/视觉 QA 状态和可重新取得的缓存。通知、偏好、
AI 归档、记录草稿、活动会话及 Watch 动作都有 Supabase 事实源或可重放 outbox；应用
启动/联网后会重试，不再把待发送本机状态当作云端已成功。`npm run cloud-data:test` 固定
导出表清单、Storage、级联删除、云端偏好/通知/AI 归档/活动会话和以前丢失字段的源码
合同；生产 REST 探测已确认新增表和字段可达。

本轮功能源码 commit `00826372167d45b414531d4426ccc35c5ebbae6e` 已从同一干净、
已 push 状态发布为 ChatGPT Sites v106，并同步到 GitHub Pages v106；镜像 commit 为
`a1d2e61fe2d5ad0009e21ce84282b8fad5821a63`。两个公开根 URL 实际返回 200，均包含 NAVA
与 canonical Supabase project ref；Pages `source.json` 实际返回 v106 和上述源码 commit。
发布后生产认证合同再次通过，公开 demo 绕过保持禁用。

## 28. 2026-09-07 全量数据链路复核与修复

本轮在代码、migration、Edge Function、客户端缓存/重试和真实 production 结构之间又做了
一轮逐项复核，并修复以下数据完整性问题：

- 记录编辑器不再用虚构睡眠时间/阶段、全日营养或缺失运动指标填补空字段；六模块完成度、
  周报和图表只依据满足各自完成合同的真实记录。
- 饮食改为按餐保存营养摘要，覆盖一餐时保留其他餐并重算全日合计；AI/手动重试使用稳定
  source ID，跨设备并发更新使用 optimistic concurrency，不再静默覆盖另一设备的新数据。
- 专注完成通过 `record_focus_session` RPC 原子更新会话、分时分布、积分和幂等事件；倒计时
  使用真实 wall clock，重复回执不会重复累计。
- HealthKit/Watch 缺失字段保持缺失，不伪造 0 或睡眠阶段；Watch 只有 Supabase 成功后才
  ack，失败 receipt 可重领并重试，未知动作显式失败。
- 通知、偏好、记录草稿、活动会话和 Watch 队列都具有云端事实源或可重放 outbox；头像改为
  私有对象路径；导出包含 40 张账号表和实际私有文件；删除补齐 legacy phone 残留清理。
- 健康 AI v6 的源指纹纳入授权画像和 HealthKit 指标，饮食 AI 使用真实日历七日窗口；只有
  相关源数据/授权画像改变才重算，普通摘要和严格七字紧凑摘要一起校验并缓存。

真实 production 已应用全部 24 个 migration，并部署 ai-chat v20、ai-diet v7、ai-health
v10、diet-extract v17、face-analyze v16、delete v10、export v16、health ingest v12、watch v13。共享项目检查、
DB lint、migration history、生产 auth 合同和 `npm run verify` 27 阶段均通过；interaction
11 组及首页/通知相关四视口无头 Playwright 也通过。没有执行 production seed、backfill、
真实账号删除或写入用户记录。

尚不能自动替代的证据仍是：真实账户 AI provider/缓存验收、真实完整导出和可牺牲账号删除、
Mac/Xcode/iPhone/Apple Watch 签名与真机矩阵、APNs/FCM/HMS 远程推送以及 Android/华为
原生壳。本轮完成的是源码、production schema/function 和非破坏性边界，不把这些人工项
写成已经完成。

功能源码 commit `1715af7c1bd204459a69962262b67b5a37dd1d5a` 已从同一已 push 状态
发布为 ChatGPT Sites v108 和 GitHub Pages v108；Sites version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_ebebd39a845c81919a482b6b2aa04fd1`，
deployment ID 为 `appgdep_6a9d3967915881919f9dd4b3888fd87f`，Pages 镜像 commit 为
`9d21493303e17f2de58e66fbb4e144c653311e1a`。两个公开根 URL 均返回 200；两个站点
在四个规定视口的线上无头 Playwright 都显示真实登录页、无横向溢出，`?demo=1` 不可
绕过，入口模块 SHA-256 均为 `3abbc659de9f3e37a49895b8dbb5c30074746166a631d945cdc50b0369f39404`。
线上证据在 `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-v108-public`。发布后
`npm run auth:verify:production` 再次通过；严格
SMTP 仍因未提供 Management token 而未检查。

## 29. 2026-09-06 阿里云短信生产故障定位与单函数修复

用户提供的阿里云控制台证据已经确认：当前 RAM 用户拥有
`AliyunDysmsFullAccess`，新的 AccessKey 处于启用状态且已被 `Dysmsapi` 实际调用，旧 Key
已禁用；短信签名处于“可用-正常”。Supabase Secret 的 SHA-256 摘要与当前启用的
AccessKey ID、精确签名文本分别核对一致，全程未读取、打印或写入 AccessKey Secret。
因此现有证据排除了仍在使用旧 Key、缺少 RAM 短信权限、Secret 多出引号/空格等原因。

修复前 production challenge 的真实 provider 错误持续为
`isv.SMS_SIGNATURE_ILLEGAL`，而不是权限不足、余额不足、IP 地域拒绝或 ACS3 签名错误。
本地 V3 signer 也通过阿里云官方固定向量。剩余的代码差异是旧实现把 SendSms 业务参数
放入 form body；本轮已改为与 SendSms 官方自签名示例一致的排序 canonical query，空
body 参与签名，并在 provider 失败时保留 `RequestId` 供后续精确追查。新增回归测试固定
中文签名、模板 JSON 和查询编码结果。

`npm run backend:test` 为 16/16，16 个 Edge Function typecheck 和
`npm run backend:verify` 均通过。只部署了 `aliyun-sms-send`，production 当前为 version 17、
ACTIVE、`verify_jwt=false`；没有部署 migration、其他函数或前端双站。线上无效手机号探测
返回预期 `INVALID_REQUEST`，证明新函数可达且入口校验生效，同时没有触发短信发送。

真实短信送达尚未由本任务验证，必须由用户在公开站点使用本人中国大陆手机号重新点击
“获取验证码”。若仍失败，应按新 challenge 保存的 provider error 与 `RequestId` 判断，
不能再笼统猜测为余额或权限问题。Supabase Edge 当前出站地域可能在签名问题解决后暴露
`isv.DENY_IP_RANGE`，但只有阿里云实际返回该码时才能认定，当前不能写成已发生。

## 30. 2026-09-06 待办直达专注与沉浸计时补全

`UtilityDrawer` 不再把整行点击都解释为完成：左侧圆钮只切换完成状态，正文和箭头进入
专注准备页。任务名、每次分钟数、计划次数及待办 ID 会贯穿准备页、进行中云端会话和最终
专注记录；已有用户计划优先，缺失计划使用 `focusPlanning.ts` 的确定性建议并写回当前用户
的 Supabase `tasks`，不会声称这是 AI 结论。

专注进行页通过 React portal 脱离手机壳祖先布局并固定覆盖整个视口；用户触发进入时会尝试
Fullscreen API，失败时仍保持应用内全视口沉浸。右上角提供屏幕常亮和全屏开关，默认在
沉浸态申请 Screen Wake Lock，切页、退出、卸载时释放，页面从后台恢复时重新申请。实际
锁屏常亮和浏览器 chrome 隐藏仍受设备/浏览器能力约束，不能仅凭无头测试声称所有真机都
支持。

新增规则/合同测试，并更新四视口记录编辑器回归：360x740、375x812、390x844、430x932
均验证沉浸层覆盖完整视口、标题/计时盘/控制区不重叠、常亮/全屏控制存在；`npm run verify`
28 个阶段与完整 interaction 11 组通过，后者还验证了抽屉待办跳转后任务名与 25 分钟建议
真实带入。

功能源码 commit `522a7126e5489b88325ee19fb7249923d34fbb66` 已从同一已 push 状态发布为
ChatGPT Sites v109 和 GitHub Pages v109；Sites version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_38cd74697aa08191a64b33313014f4de`，
deployment ID 为 `appgdep_6a9d7eedbed881919e1d6576a88bfaf7`，Pages 镜像 commit 为
`71336f632bfb5fd593689523cbbfea3b10657d04`。两个公开站点在四个规定视口共 8 组
均返回 200、无横向溢出、显示真实登录页且 `?demo=1` 不可绕过；入口模块 SHA-256 均为
`f085ce96b0bcc7d565e08acafb2ec0da6b6319675771cc3eec57c7022b72f96a`。线上证据在
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-v109-public`。

## 31. 2026-09-06 首页 Figma 背景复刻

首页新增 `home-scene-v1.png` 场景底图。该图由用户提供的 Figma 截图作为构图与风格参考生成，
只保留冰蓝虚化室内、竖向透光窗柱、斜向白光、圆形台面、半透明地台和底部弧形地面；手机
硬件、状态栏、文字、按钮、卡片、导航、猫咪和水印均被排除。`OptionTwoHome` 将其作为
`aria-hidden` 的独立装饰图层加载，真实数据组件、右侧快捷入口、动态建议、角色和底部导航
仍是独立可访问、可操作的产品层。

四个规定视口 360x740、375x812、390x844、430x932 均已验证底图完整加载并覆盖首页，
未引入横向溢出；首页加载态、五卡/六卡/空态、快捷入口、建议卡、健康圆盘、记录入口和导航
回归保持通过。视觉证据保存在
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-home-background-v110-20260906` 与
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-home-background-guidance-v110-20260906`。

功能源码 commit `af24ec36d276d8b3fe6b2a5fb940beae3870878f` 已从同一个干净且已 push 的状态发布为
ChatGPT Sites v110 和 GitHub Pages v110；Sites version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_2c90b4490a8c819193b2adeaad3d3547`，
deployment ID 为 `appgdep_6a9d86942094819199b735d1dd603bbe`，Pages 镜像 commit 为
`2c8f4017e4740818b8cd8dd9bc31219479f21648`。两个公开站点在四个规定视口共 8 组
均返回 200、无横向溢出、显示真实登录页且 `?demo=1` 不可绕过；入口模块 SHA-256 均为
`fe2c7d6995998b94c8253482a15aa226aca6443ae8e6839de207fe3a4b750eca`，生成背景 SHA-256 均为
`390b8d3417dc1e35b43a2ffaaf0684298c777063dd7cb2c4684e907203c7766e`。线上证据在
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-v110-public`。

## 32. 2026-09-07 首页像素复刻与桌面 iPhone 预览双轨

首页已按用户提供的 430×932 Figma 参考重新建立可测量的坐标合同：默认是心率单卡加
睡眠、运动、步数三卡的 `1+3` 排列，顶部保留两枚状态胶囊，右侧使用参考式快捷按钮，
底部是五按钮磨砂 Dock 和居中的 AI 对话主按钮；上滑后的六模块圆弧使用同一套白色心率
符号并按参考坐标展开。所有数值和辅助文案继续来自当前账号真实持久化数据，缺失值保持
缺失，不把参考图数字写进生产。首页编辑器保留最多六卡，但默认四卡顺序固定为
`heart, sleep, exercise, steps`。

场景更新为 `home-scene.png`，角色更新为 `home-mascot.png`；两者均是独立装饰层，
不会吞掉组件点击和可访问文本。首页状态、模块和底部导航图标改为本地 SVG/React SVG，
不依赖操作系统 emoji。`create-home-parity-grid.mjs` 会把实际截图和参考画面裁成同一
430×932 坐标系并输出 4px 网格及叠加图；默认态和六模块展开态的证据分别在
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-home-figma-parity-v111-20260906\grid-review` 与
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-home-guidance-figma-parity-v111-20260906\grid-review-expanded`。

浏览器桌面预览与真实产品画布现在是两条明确隔离的显示路径：只有同时满足宽高至少
700px、精细指针和 hover 的桌面环境才显示 `DesktopDevicePreviewChrome`。它提供外壳、
圆角黑边、侧键、设备本地实时时钟、Dynamic Island、蜂窝信号、Wi-Fi 和电量图标；应用内
通知会从灵动岛下方的系统保留区滑入。产品内容始终以原始 430×932 画布布局，矮电脑窗口
只对整台设备作统一比例缩放，不触发第二套卡片重排。触屏、窄屏、移动浏览器、PWA 和原生
App 中 `data-preview-only="desktop-device-chrome"` 保持 `display:none`，因此不会把模拟外壳
或模拟系统状态栏打包成产品界面。

`device-preview:visual` 已分别验证 1365×1000 桌面、1365×768 等比缩放桌面、桌面通知态
和 430×932 触屏产品态；外壳/内容同轴、灵动岛居中、首页坐标不变且移动端模拟元素为零。
证据在 `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-desktop-device-preview-v111-20260907`。
首页组件与建议视觉脚本在 360×740、375×812、390×844、430×932 四个产品视口通过；
完整 interaction 11 组、`npm run verify` 28 阶段和 production auth 合同也通过。

v111 上线后的公开未登录边界复核发现，登录/注册页由 `AppBootstrap` 直接渲染，原先只挂在
登录后 `App` 树中的桌面预览壳不会出现。v112 已把同一预览壳补到启动加载、配置错误、
未登录、登录过渡和会话恢复路径；登录后的产品页继续使用原有唯一实例，不产生双壳。
桌面登录页的语言按钮也下移到 64px 系统保留区之后，不再与 Wi-Fi/电量重叠。视觉脚本新增
未登录桌面和未登录触屏两项断言，证据在
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-desktop-device-preview-v112-20260907`。

修正源码 commit `527ab338bc515c61016509bc416c3499431306a8` 已从同一已 push 状态
发布为 ChatGPT Sites v112 和 GitHub Pages v112；Sites version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_752448391220819180f4b70c7ad53824`，
deployment ID 为 `appgdep_6a9dac04cde881919de3695dd8cb6e71`，Pages 镜像 commit 为
`705e36e7eef201d676d2b06582471c4f5f3fd316`。两个公开站点的 v112 入口模块 SHA-256
均为 `2cb80766ae9855f06c3c6cd24c06be2af7a3ca4634336188baec1df55294ccac`；公开桌面均显示
登录页、手机外壳和系统栏，430×932 触屏均不显示模拟外壳，`?demo=1` 不可绕过登录，
canonical Supabase project ref 保持不变。线上证据在
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-v112-public`。

## 33. 2026-09-07 纵向需求补齐、专注维持与真实趋势提醒

本轮重新逐页检查用户提供的 15 页《纵向｜app需求文档暑期整理》，并以当前用户要求
覆盖文档中的 T0/T1/T2 排队限制：只要在现有前端和已授权数据合同内可以真实完成，就按
功能验收而不是优先级标签实施。完整复核记录与 15 页渲染证据位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-requirements-audit-20260907`。

专注沉浸页新增白噪音、粉噪音、棕噪音三种由 Web Audio 本地生成的背景声，音量控制、
10 秒进入状态动画和 25/45/60 分钟休息提示。屏幕常亮和浏览器全屏在不支持或申请失败
时不再静默失效，而是保留可操作入口并显示真实能力状态；应用内全视口沉浸与计时继续
可用。页面转后台会暂停并进入中断确认，用户可记录消息、来电、分心或其他原因；原因
统计随现有活动专注会话恢复，并写入最终专注记录备注，没有新增生产 schema。

待办超过 5 项时出现“AI 排优先级”入口，把当前账号真实待办送入已有真实 AI 对话；
模型被要求先澄清缺失截止期、重要性和工作量，不自动编造顺序。NAVA Sports 新增今日
建议、15 分钟舒展、25 分钟轻步行和 12 分钟恢复四项可选择预设，选择后只预填真实可
编辑运动记录，不冒充已完成运动。

提醒规划器继续只读取当前登录用户的真实 TodaySnapshot、TrendBundle 与 ChronoState，
新增短睡眠下的轻量专注/运动、连续低情绪、情绪大幅变化、连续晚睡、相对个人近期基线
的运动负荷与饮食变化、以及非诊断面部趋势提醒，并按优先级最多保留 6 条。应用内横幅
按 Apple 官方通知信息层级改为 NAVA 图标、应用名/“现在”、短标题与一至两行正文；
支持点击打开、上滑关闭和 8.5 秒自动收起。页面在前台时不再重复弹出浏览器系统通知。

`npm run verify` 全部 28 阶段、`npm run auth:verify:production`、通知四视口、
记录编辑器/专注沉浸四视口、PRD 六模块四视口和全应用 interaction 11 组均通过。
通知证据在 `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-notifications-v113-20260907`；
线上证据在 `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-v113-public`。

功能源码 commit `807033df2f4dcbe49e9447d80fec3c07810d8e54` 已从同一干净且
已 push 的状态发布为 ChatGPT Sites v113 和 GitHub Pages v113；Sites version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_7cfcb7ff7ff48191a24592de95215a53`，
deployment ID 为 `appgdep_6a9dbdadd9f8819195935e4327dd06c5`，Pages 镜像 commit
为 `c21da4fd5f7b660d89638fe7b0f9055a7f601534`。两个公开根 URL 均返回真实登录
门，公开 `?demo=1` 不可绕过，canonical Supabase project ref 保持
`wxteapvwagvhhtrjrbim`；桌面预览壳与 430×932 触屏产品路径均无横向溢出。
两种托管使用不同构建模式，所以产物哈希不同；线上校验逐站实际加载并确认新版专注功能
字符串和数据边界存在，不用错误的“两个压缩文件必须字节相同”代替行为验证。

本轮没有执行 migration、Edge Function 部署、secret 修改或生产用户写入。仍未写成完成
的项目是：iPhone 真机锁屏/后台通知、APNs/FCM/HMS 远程推送、Android/华为原生壳、
需要 schema 的运动活动会话和酸痛/疲劳/伤病独立字段、以及缺少验证模型的恢复时长预测。

## 34. 2026-09-07 运动恢复闭环与原生远程推送源码

本轮继续完成上节明确遗留且能在仓库内真实实现的功能。NAVA Sports 的四类计划现在可
真正开始、暂停、继续、结束或放弃；计时依据 wall clock，活动状态同时写入本地离线缓存与
当前账号 `active_user_sessions`，刷新、换页或同账号设备可恢复。结束不会直接制造运动完成
记录，只把实际运行分钟和计划说明带入运动编辑器，由用户确认后保存。

运动编辑器新增 1–5 运动感受、0–10 酸痛、0–10 疲劳、伤病开关/说明、恢复状态复测，
以及由实际分钟、可选心率、上述自评和已记录睡眠生成的保守恢复时间范围。结果包含置信度、
规则版本与可审计依据，明确标注非医疗建议；伤病或高不适只触发停止加重负荷和寻求专业
评估的安全提示，不输出诊断。`202609070004_exercise_recovery_loop.sql` 扩展运动表和活动
会话类型，并已应用 production。

应用内提醒补齐按场景反馈：运动可选择调整/恢复/仍需恢复，情绪、饮食、面部也有各自
确认和稍后动作；反馈写回 `user_notifications.target` 并跨设备同步。规划器新增低饮水、
未恢复复测、面部记录空档和面部低分叠加短睡眠/低情绪的保守提醒，仍只读取当前账号真实
数据，最多输出六条且不注入生产示例。

原生远程推送源码现在包含：iOS APNs 注册桥与 capability、Android Capacitor 工程和
`nava_general` channel、APNs/FCM token 注册、账号级停用、通知点击深链、
`push_device_tokens`/`push_delivery_receipts` RLS 与级联删除，以及使用独立内部 secret 的
`push-dispatch`。派发函数覆盖 APNs token auth、FCM HTTP v1 和 HMS，provider 明确判定
token 失效时停用设备，并按通知/设备写幂等 receipt。更新后的账号导出源码覆盖 42 张
账号表。

2026-09-07 获得明确后端授权后，`202609070004`、`202609070005` 已应用，源码与 canonical
production 均为 26 个 migration；更新后的 `export-user-data` production v24 和新
`push-dispatch` production v1 均为 ACTIVE。内部调度 secret 与 APNs/FCM/HMS secret 仍未配置。Windows 环境缺少 JDK，Android Gradle 未能编译；iOS 仍需
Mac/Xcode/Apple Developer Team，华为客户端仍需 HMS SDK、`agconnect-services.json` 和真机。
这些不是“函数已上线所以送达已通过”，仍必须在提供平台凭据后编译并做真机验收。

本地 `npm run verify` 30 个阶段全部通过，包含四档记录编辑器、完整业务合同、17 个 Edge
Function typecheck、云端完整性、运动恢复和远程推送静态合同；`npm run
auth:verify:production` 继续确认 canonical project、公开登录门和禁用 demo bypass。
升级后的只读 `npm run supabase:verify-shared` 已恢复全部 READY：新运动字段、两张推送表、
`push-dispatch`、既有 Auth/表/函数/Storage 均可访问，数据库 schema lint 无错误。
Android `gradlew` 也已尝试，当前唯一启动前阻塞是系统没有 Java/JDK，未把未编译状态写成
通过。

## 35. 2026-09-07 全应用布局与真实数据呈现复核

本轮没有只复核首页，而是把首页默认态与六模块圆盘展开态、月历、日报、通知、组件编辑、
详细资料、AI、记录中心、六类记录编辑与二级页、周报、成长和个人资料共 35 个页面/状态
放入同一浏览器回归，在 360×740、375×812、390×844、430×932 四个规定视口生成 140 张截图。截图脚本除横向
溢出外，新增专注待办上下轨道不得重叠、运动设备卡不得留下异常内部空洞、组件排序必须
符合首页 `1+3` 槽位，以及详细资料不得显示 `under_5h`、`almost_none`、`none` 等云端
原始枚举的可执行断言。圆盘展开态还验证六个按钮均可见，且模块顺序和身份必须精确为
运动、饮食、睡眠、面部、专注、情绪。发布门禁证据在
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-release-gate-20260907`。

实际修正包括：专注待办标题与时间/分钟控件的网格高度和间距；运动设备二级页取消强制
撑满整屏，并展示真实运行环境、Apple Watch 配对/可达、Health 授权和最后同步状态；首页
组件排序页按最终首页槽位预览；个人资料首屏取消卡片内部人为撑高；详细资料把 onboarding
和 Supabase 中的睡眠、运动、饮食 canonical 值映射为可读且可继续编辑的控件，同时保留
未知旧值，避免仅为了显示而破坏原云端资料。网页预览会明确显示不能直接读取 HealthKit，
不会把不可用能力写成已同步。

本地 `npm run verify` 30 个阶段全部通过；全应用 interaction 11 组逐项确认圆盘六模块的
按钮身份、`record` 路由、模块参数与完成/未完成分流，并确认底部五项根路由、目标页面和
选中态一致；首页组件、首页推荐、通知中心和桌面 iPhone 预览也分别通过四档或对应桌面/触屏验证。这里的“真实数据”结论
限定为代码合同、读写路径、空值处理和 production schema 探测，不等同于擅自查看某位
生产用户的私有内容。

后续获得明确后端与双站发布授权后，canonical Supabase 已应用 `202609070004`、
`202609070005`，并部署更新后的 `export-user-data` 与新 `push-dispatch`；只读 readiness
探测恢复全部 READY，数据库 lint 无错误。内部调度 secret、provider secret 与真机推送送达
仍是独立外部验收项。

## 36. 2026-09-07 后端升级、双站 v114 与线上复核

在用户明确授权生产后端与双站发布后，canonical Supabase 已应用 append-only migration
`202609070004_exercise_recovery_loop` 与 `202609070005_remote_push_devices`，本地/远端
26 项历史完全对齐。`export-user-data` production v24（JWT）与 `push-dispatch`
production v1（内部调度鉴权）均为 ACTIVE；`npm run supabase:verify-shared` 的 Auth、核心表、
APP 扩展表、函数和 Storage 全部 READY，`supabase db lint --linked --level warning` 无错误。
已存在的 secret 名称复核确认没有 `NAVA_PUSH_DISPATCH_SECRET` 或 APNs/FCM/HMS provider
凭据，因此远程推送只完成了 production 结构和函数部署，仍不能宣称真机已经收到。

发布源码 commit 为 `f79a9aa7a7b5f2c8e38d98e3f93d78c91cf4f388`。该提交先推送到
GitHub 与 Sites 源码仓库，再从同一干净状态构建两个产物。ChatGPT Sites v114 version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_678073216a788191b1f88e3eae4413d8`，
deployment ID 为 `appgdep_6a9e467f19b081918764d16296480567`，状态 succeeded；GitHub Pages
镜像 commit 为 `f327a34157cacedb685a19df4d6af75b0a06d11e`，`source.json` 指向相同
source commit 与 Sites v114。

线上两站均返回 HTTP 200，并实际加载 v114 的 `index-BszBi6go.js`；真实浏览器复核登录、
注册、找回方式、验证码登录、返回登录和中英文切换，双站均无 console warning/error，且
`?demo=1` 保持真实登录门。登录后的私有页面没有借用或伪造生产账号；同一发布提交另行通过
完整 `npm run verify` 30 阶段和 `npm run interaction:test` 11 组，精确覆盖首页六模块圆盘、
底部五导航、十一个成长入口、六个周报入口和其余业务交互。四档 35 状态共 140 张视觉证据
继续位于 `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-release-gate-20260907`。

## 37. 2026-09-07 首页健康圆盘 v115 校准与双站发布

根据补充的展开前、展开后设计截图，本轮把首页健康入口拆成两个可独立验收的稳定态：
收起态只保留底部低矮圆角胶囊和五个主导航按钮，不显示圆盘或六模块按钮；展开态使用
宽度为页面 120% 的完整圆形，其顶缘位于页面高度约 71%，圆心落在页面下边缘附近，形成
从底部胶囊后方向上展开的圆润扇面。六个模块按钮按三层左右对称弧线放置，并由运动、
饮食、睡眠、面部、专注、情绪六个真实模块图标取代重复的心率占位图标。底部四个小圆与
中央 AI 大圆继续使用一个共享圆心水平线，中央聊天图形和四个主导航图形做了光学校准。

`tools/verify-navigation-icons.mjs` 现在分别截图并断言收起态和展开态，覆盖 360×740、
375×812、390×844、430×932 四个规定视口；它会检查收起态圆盘不可交互、底部胶囊宽高和
圆角、六个模块图标唯一、按钮圆形且无遮挡、三层弧线左右同高、圆盘顶缘/宽度/圆心比例、
五个底部按钮圆心同线，以及中央 AI 图形比例。稳定截图证据位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-home-wheel-v117-20260907`。完整 `npm run verify`
30 阶段、`npm run interaction:test` 11 组和发布前后 `npm run auth:verify:production` 均通过。

功能源码 commit `a26fe18269bc8303556c3e7b641b45669a7935d9` 已同时发布为 ChatGPT Sites
v115 和 GitHub Pages v115。Sites version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_62ec18d8cdd08191ade3ff6d1422c603`，
deployment ID 为 `appgdep_6a9e7fa53f508191ab9eb17b7bf973f5`，状态 succeeded；Pages 镜像
commit 为 `bbf59225d5b4eda90b92d9f2928f51ee609891d4`。两站均返回 HTTP 200，并实际加载
同一组 `index-DiZW3Ogp.js` / `index-BTA7zPHo.css` 内容；线上样式探测确认两站都包含
圆盘 `width: 120%`、`top: 71%` 和共享底栏圆心变量，公开 `?demo=1` 仍不能绕过真实登录门。
图像生成仅用于一次结构校准草图，没有把生成位图作为产品圆盘或导航实现；最终界面仍由
可测量、可响应、可交互的 HTML/CSS 和现有本地模块图标组成。

## 38. 2026-09-07 首页圆盘像素复核与双站 v116

根据圆盘局部参考图再次进行等比例叠图，本轮保留用户指定的六个真实模块图标，其余展开态
继续向参考收敛。圆盘宽度由 120% 收至 98%，顶缘位于页面高度 69%；猫咪在展开时随圆盘
平滑上移，让鼻口保持在圆盘顶沿上方。六个模块按钮增至最多 56px，并继续按三层左右对称
弧线排列。底栏高度收至 70px，中央 AI 圆增至最多 100px，四个外侧圆增至最多 49px；
五个按钮共享同一圆心水平线。外侧图标按各自 SVG 的视觉墨迹单独校准，不再出现首页、
记录、成长和个人图标大小失衡；颜色统一为深蓝灰，未选中按钮改为半透明冰蓝。

`tools/verify-navigation-icons.mjs` 的圆盘几何门禁同步为 98% 宽、69% 顶缘，并继续在
360×740、375×812、390×844、430×932 四种视口验证收起/展开、六模块唯一图标、无遮挡、
左右对称弧线、五按钮圆心同线和 AI 图形比例。最终视觉证据位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-home-wheel-v123-20260907`。完整 `npm run verify`
30 阶段、`npm run interaction:test` 11 组和 `npm run auth:verify:production` 均通过。

功能源码 commit `4889f699dcae24ac0cef05379915ac26a300e3b7` 已由同一已 push 状态发布为
ChatGPT Sites v116 与 GitHub Pages v116。Sites version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_817bcfe771b48191a77dd573ae83cd67`，
deployment ID 为 `appgdep_6a9eb7cc804c819182f3d654c7a4d45f`，状态 succeeded；Pages
镜像 commit 为 `7681cd99ccae24f0048935f6fe04e3e617decd98`，在线 `source.json` 指向同一
源码 commit 与 Sites v116。两个公开 URL 均返回 HTTP 200，线上产物均包含新版圆盘
`width: 98%` 与 `top: 69%` 样式；canonical Supabase、生产 secrets、migration 和
Edge Function 均未在本轮修改。

## 39. 2026-09-07 桌面设备居中、安全顶栏与单一展开圆盘 v117

本轮把桌面浏览器预览壳改为真正按视口双向居中：1365×1000 时手机上下空隙均为
34px；1365×768 的缩放预览上下空隙均约为 26px。桌面 iPhone 壳内新增明确的系统安全
顶栏轨道，动态岛底缘与业务页头之间保留 16px；资料页标题、返回按钮和右侧动作控件的
圆心均为 137px。原生/窄屏路径继续使用 `safe-area-inset-top`，没有把桌面模拟状态栏写入
最终 APP 内容。

月历、当日综合报告和首页组件编辑页移除了页面标题上方的小字，只保留“我的月历”、
“当日综合报告”和“选择小组件/调整首页顺序”单行标题。自动化在 360×740、375×812、
390×844、430×932 四个规定视口逐页断言标题、左侧返回和右侧动作处于同一水平中线，且
不存在横向溢出。相同标题结构已完成源码扫描；卡片内部用于解释字段或数据的辅助小字不
属于页面标题，继续保留。

首页展开态的底栏胶囊背景现在完全退场，圆盘自身成为六个模块按钮和五个底部导航共用的
唯一玻璃表面；收起态仍只显示低矮圆角胶囊。圆盘、猫咪、六个真实模块图标和五个导航
圆心的既有几何保持不变。回归测试会分别断言收起胶囊可见、展开胶囊透明且无阴影，避免
再次出现圆盘和底栏分离的接缝。

本地 `npm run verify` 30 阶段、`npm run interaction:test` 11 组与
`npm run auth:verify:production` 均通过；设备安全区证据位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-device-safe-area-v117-20260907`，首页圆盘证据
位于 `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-home-wheel-v124-20260907`。功能源码
commit `59520bc9ecff1f5d0da4f55cf03d7420ef715e1f` 已发布为 ChatGPT Sites v117 与
GitHub Pages v117。Sites version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_cf44eab448d88191ac47a3aa9a9fdff4`，
deployment ID 为 `appgdep_6a9ec7377cb0819199afbcd4606eeeae`，状态 succeeded；Pages 镜像
commit 为 `5fe594704c5237f6d790250fb52d8f0eebb839c5`。两个公开 URL 均返回 HTTP 200，
均加载 `index-D4JiTcga.js`；线上 CSS 包含居中、安全顶栏和展开态单一表面的新版规则，
两个站点的真实浏览器均无 warning/error，公开 `?demo=1` 继续停留在真实登录门。本轮没有
修改 Supabase、认证配置、短信/模型 secret、migration、Edge Function 或生产用户数据。

## 40. 2026-09-07 Apple 全机型桌面预览矩阵 v118

桌面开发预览新增右上角机型选择器，目录按代际完整覆盖 18 款：iPhone 14、14 Plus、
14 Pro、14 Pro Max；iPhone 15、15 Plus、15 Pro、15 Pro Max；iPhone 16、16 Plus、
16 Pro、16 Pro Max、16e；iPhone 17、iPhone Air、17 Pro、17 Pro Max、17e。每个选项
都独立保存 Apple 官方技术规格中的物理像素、屏幕尺寸和产品特征；预览器显示物理像素，
并以 @3x 推导对应的逻辑画布尺寸。这个逻辑点数是实现推导值，不冒充 Apple 另外公布的
CSS viewport 数据。

切换机型会同时改变手机宽高比例、圆角、安全顶栏、刘海或灵动岛、静音拨片或操作按钮，
以及 iPhone 16/17 系列相应机型的相机控制键。iPhone 14、14 Plus、16e、17e 走刘海结构；
其余目录机型走灵动岛结构。浏览器中的外壳、状态栏和 Home indicator 仅属于桌面开发预览，
在 900px 以下和真实移动端路径中均隐藏，不会被打包成 APP 产品界面。选中机型保存在本地
浏览器偏好中，不触碰用户账号或 Supabase 数据。

实现依据为 Apple Human Interface Guidelines 的 Layout/safe-area 原则、Apple Design
Resources，以及每款机型对应的 Apple Support 技术规格页。自动测试验证 18 个唯一机型、
4/4/5/5 代际数量、像素到逻辑点的 @3x 对应、刘海/灵动岛互斥、状态栏同轴、机身居中、
选择器在手机外、侧键差异和相机控制键条件；真实产品布局另在 360×740、375×812、
390×844、393×852、402×874、420×912、428×926、430×932、440×956 九档视口复核。
本轮证据位于 `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-iphone-preview-v118-20260907`。

功能源码 commit `1d10b9fadef8682a531deb473e23bca976a0524e` 已由同一干净、已 push
状态发布为 ChatGPT Sites v118 与 GitHub Pages v118。Sites version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_dc40f0ceb49c8191be81dddcb04e7f6d`，
deployment ID 为 `appgdep_6a9edacd2374819181a1d978b4e530a3`，状态 succeeded；Pages
镜像 commit 为 `57c2d0b023af56b9ffb2c01268ad5df5837a74e5`，在线 `source.json` 指向同一
源码 commit 与 Sites v118。

本地 `npm run verify` 31 阶段、`npm run interaction:test` 11 组、
`npm run auth:verify:production` 和 `npm run device-preview:visual` 均通过。线上两站都返回
HTTP 200，并实际加载 `index-C3nJ5ZRh.js`；产物均包含 18 款目录和选择器标记。真实浏览器
线上复核确认桌面选择器可见、切换到 iPhone 17e 后刘海结构生效、移动端选择器隐藏，且
普通未登录访问与 `?demo=1` 均停留在真实登录门，无 console error。线上截图位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-iphone-preview-v118-online`。本轮没有修改 Supabase、
认证配置、secret、migration、Edge Function 或生产用户数据。

## 41. 2026-09-08 共享安全页头、快捷入口语义与双站 v119

本轮将业务页头与桌面预览的系统安全区统一到同一套节奏：桌面模拟壳中，刘海或灵动岛
底缘到资料页、通知中心、月历、日报和首页组件编辑页单行标题的可见间距，由约 44px
收至 21.6–24.6px。18 款 iPhone 预览机型均经过几何断言，标题、左侧返回与右侧动作的
圆心误差不超过 1px；360×740、375×812、390×844、430×932 等真实移动视口继续使用
原生 safe area，而不是把桌面模拟状态栏写进产品页面。通知中心标题改为语义化单行
`h1`，资料页和共享业务页头同步受同一规则约束。

首页右上角三横线现在只负责展开或收起右侧快捷入口，不再兼任通知跳转；未读红点和
“消息通知”入口移至展开列表最后一个铃铛按钮。六个快捷入口仍保留各自真实模块图标。
单个页头动作（资料页、报告日期、通知中心更多操作及通用卡片右上角跳转）移除了可见
圆形/圆角矩形底色和阴影，同时保留至少 36px 的点击热区。交互测试断言快捷栏共有六项、
三横线可往返展开/收起、最后一项铃铛进入通知中心，避免再次混淆两个职责。

本轮 `npm run verify` 31 阶段、`npm run interaction:test` 11 组、
`npm run icons:test`、`npm run notification:visual`、`npm run device-preview:visual` 与发布前后
`npm run auth:verify:production` 均通过。35 个业务状态 × 4 个规定视口共 140 张完整视觉
证据位于 `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-release-gate-v119-20260908`；通知专项证据
位于 `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-notifications-v119-20260908`；18 机型与九档
移动视口证据位于 `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-iphone-preview-v119-20260908`。

只读 `npm run supabase:verify-shared` 复核 canonical project
`wxteapvwagvhhtrjrbim` 的 Auth、核心/扩展表、共享/APP Edge Functions 和 Storage 均为
READY，代码和生产契约确认这些可视化具有真实的 Supabase 读写路径；本轮没有读取私有
生产用户记录，也没有修改 migration、Edge Function、secret、认证配置或生产数据。远程
APNs/FCM/HMS 真机送达仍取决于 provider 凭据和真机验收，不能由结构检查代替。

功能源码 commit `7db7e5574f2cc9309fe28b8953b09941f8940b05` 已由同一干净、已 push
状态发布为 ChatGPT Sites v119 与 GitHub Pages v119。Sites version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_e43d0ba34e788191aa3be6c4196256e7`，
deployment ID 为 `appgdep_6a9ee712fecc8191b04b16f095f17452`，状态 succeeded；Pages
镜像 commit 为 `e10a64109e65df8dea960612c33dfd44f1457622`，在线 `source.json` 指向相同
源码 commit 与 Sites v119。两个公开 URL 均返回 HTTP 200，并实际加载同一组
`index-BpM-kRqH.js`、`App-CRNNL-qr.js` 与 `index-CQ3FbzUu.css`；在线内容探测确认新版
安全页头样式、快捷栏收起文案和消息通知入口均已生效，公开 demo 绕过继续关闭。

## 42. 2026-09-08 Apple 官方几何校准与双站 v120

本轮不再按宽度区间猜测设备顶栏，而是逐款核对 Apple Support 技术规格中的物理像素与
逻辑点画布，并从 Apple Design Resources 的 iPhone 14、15、16、17 Product Bezels
读取屏幕开孔和状态栏几何。Apple iOS 27 UI Kit 的 402×62 状态栏母版用于复核 17pt
SF Pro Semibold 时间、Cellular、Wi-Fi 与 28×13pt 电池的内部关系；iPhone 16e、17e
开孔使用 Apple Dimensional Drawings 中 64.58×139.77mm 有效显示区与
26.79×5.58mm 开孔比例映射到 390×844pt 画布。由官方素材量测或按官方工程图换算的值
在选择器中明确标记为“实测校准”，没有冒充 Apple 单独发布的 API 常量。

18 款预览现在各自保存开孔 x/y/宽/高、状态栏中轴、时间 x、蜂窝/Wi-Fi/电池 x 与宽度、
安全顶距、圆角和 Home Indicator。此前所有刘海机型共用 210pt 的错误已修正：
iPhone 14/14 Plus 为 171.333pt，iPhone 16e/17e 为按工程图换算的 161.785pt；
iPhone 17/17 Pro 的灵动岛顶距为 14.333pt，17 Pro Max 为 14.667pt，iPhone Air 为
20.333pt，因而不再把 Air 的岛和状态栏错误上提。右上角开发选择器显示上述精确值，并
新增可开关、可持久化的 1pt 校准网格（每 10pt 加粗）。网格和模拟机身只在桌面开发预览
出现，900px 以下的移动/PWA 路径仍只使用系统 safe area。

`npm run device-preview:visual` 对 18 款目录以 0.1pt 容差断言机身居中、开孔、时间、三项
状态图标及 Home Indicator，并复核 9 档移动视口、资料页、通知页、月历、日报和首页组件；
证据位于 `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-iphone-preview-v120-20260908`。
完整 `npm run verify` 31 阶段、`npm run interaction:test` 11 组、`npm run icons:test`、
`npm run notification:visual` 与发布前后 `npm run auth:verify:production` 全部通过。通知页
四档证据仍位于 `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-notifications-v119-20260908`。

功能源码 commit `4c7f80397c0e548667f2ab32c6ae550ab7d5b2b5` 已从同一干净且已 push
状态发布为 ChatGPT Sites v120 与 GitHub Pages v120。Sites version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_ac422c46890c8191bbdb71b04e023b5f`，
deployment ID 为 `appgdep_6a9f008b09a48191a9de6376946ab688`，状态 succeeded；Pages
镜像 commit 为 `59bc44ff7f16b7d7bfd834d7e485d9294c5af9fc`，在线 `source.json` 指向相同
源码提交与 Sites v120。两站均返回 HTTP 200 并加载 `index-CqqEE0Hf.js`；线上浏览器实际
切换 iPhone Air 与 iPhone 14、开关 1pt 网格均成功，公开普通入口和 `?demo=1` 均停留在
真实登录门。本轮没有修改 Supabase、认证配置、secret、migration、Edge Function 或生产
用户数据。

## 43. 2026-09-08 首页六槽位长按拖拽

首页四张核心健康卡现在可直接长按约 440ms 进入类似 iPhone 主屏编辑的抖动态。两行三列
共 6 个固定槽位会同时显现；拖动卡片时卡片抬起、最近槽位高亮，松手可落入空位或与已有
卡片交换。点右上角“完成”或按 Escape 退出，普通轻点仍进入原健康模块；键盘可用
Shift+Enter 进入编辑并用方向键移动。`prefers-reduced-motion` 会停用抖动但保留全部功能。

位置偏好继续复用 `user_app_preferences.home_widget_ids` 的 JSON 数组，不新增 migration：
新版用 6 项数组中的 `null` 表示空槽，旧版紧凑数组会无损迁移；本地离线缓存和 Supabase
排队同步仍走原有合同。独立“编辑首页”页继续承担增删组件和显式保存流程。

实现参考 Apple 官方“长按后项目抖动、拖至同页其他位置、结束编辑”的主屏行为，以及
Apple HIG 对拖放可访问替代方式的要求；同时复核 dnd-kit 的触摸 delay/tolerance、
touch-action、最近目标和键盘坐标方案。由于这里只存在 6 个稳定槽位，最终使用现有 React
Pointer Events 实现，没有为了小网格新增拖拽依赖。

`npm run home-widgets:test` 当前 10 项通过；`npm run home-widgets:visual` 在 360×740、
375×812、390×844、430×932 四档实跑普通点击、440ms 长按、6 槽位显示、空槽拖放、刷新
持久化、Shift+Enter/方向键替代和编辑退出，证据位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-home-widget-drag-v121-20260908`。完整 interaction
11 组也已通过，首页上滑圆盘、右侧快捷栏和底部导航未回退。

双站已从同一个功能提交 `e41e6f4f3dfbde0895a11e19997118236d633034` 发布：ChatGPT
Sites v121 version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_aa8695156a0881918f20c5fce99c7306`，
deployment ID 为 `appgdep_6a9f0d5c78888191bfee1f3711ad7b4e`，状态 succeeded；GitHub
Pages 镜像 commit 为 `19b7617bbd1cfe0e04e27f3e8595686c7e3c020d`。两站均返回 HTTP
200、加载同一 `App-BUlB1LyL.js` 拖拽实现和 `index-BQXnkHT9.css` 视觉样式；Pages
`source.json` 已核验为 v121。无登录的新浏览器访问两站的 `?demo=1` 仍停留在真实登录页，
没有出现公开 demo 绕过。

## 44. 2026-09-08 全页面与加载态几何审计、双站 v122

本轮把视觉验收从“截图存在”升级为可失败的几何审计。`tools/capture-figma-pages.mjs`
现在会在每个业务状态检查多行文本行高、文字裁切、交互控件横向越界、非预期控件重叠、
共享页头左右操作与标题中轴，以及同一纵向模块栈的重叠和异常留白；仅为首页吉祥物、引导
气泡和快捷组件之间经产品设计允许的覆盖关系保留明确豁免。最终矩阵覆盖 57 个状态 ×
360×740、375×812、390×844、430×932 四个规定视口，共 228 张截图，其中 140 张为
成型页面、88 张为加载页面；0 个几何错误，受跟踪模块栈最大间距约 16.04px。报告位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-figma-pages\report.json`。

加载态不再只用一个通用占位：六个记录详情页分别使用情绪、睡眠、运动、饮食、专注、
面部对应的真实结构骨架；首页加载态复用正式首页的背景、1+3 健康组件网格、顶部积分、
引导气泡、真实吉祥物位置和底部导航。首页组件排序页由硬垂直居中改为从安全区下方稳定
向下排布，避免矮屏顶底挤压；资料页移除了按屏高不断放大的外边距，并压缩隐私卡片内部
无效留白，退出按钮不再半截藏在固定导航后面。奖励浮层会在加载态采集前关闭，避免遮挡
目的页面骨架。

完整 `npm run verify` 31 阶段、`npm run interaction:test` 11 组、`npm run screenshots`、
`npm run device-preview:visual`、`npm run home-widgets:visual`、
`npm run notification:visual` 与发布后 `npm run auth:verify:production` 均通过。专项证据分别
位于 `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-iphone-preview-v120-20260908`、
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-home-widget-drag-v121-20260908` 和
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-notifications-v119-20260908`。

功能源码 commit `73321af4af5f831c3d0cdc0d319da41e58e90f27` 已从同一干净且已 push
状态发布为 ChatGPT Sites v122 与 GitHub Pages v122。Sites version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_f2e6af4e116c819188ffcc184ce0f16f`，
deployment ID 为 `appgdep_6a9f7a268bc881919fa3e41cfad3e431`，状态 succeeded；Pages
镜像 commit 为 `abd857e6abfe0d7c76d2b5d852d6ea16604073fb`，在线 `source.json` 已核验为
v122 并指向同一源码提交。两站均返回 HTTP 200，实际加载同一
`index-BHSX1uk6.js`、`App-B-uPe6pf.js` 和 `index-Hs5E6ZBR.css` 内容哈希；在线无登录
浏览器访问普通入口及 `?demo=1` 均显示真实登录页且无控制台错误。生产认证仍指向
canonical Supabase project `wxteapvwagvhhtrjrbim`。本轮没有修改 migration、Edge
Function、secret、认证配置或生产数据。

## 45. 2026-09-08 新用户引导与六类记录页收口、双站 v123

新用户首次画像问卷现已完整纳入桌面 iPhone 预览的机型画布和安全区，不再把内容绘制到
模拟机身之外。性别题改为三个纵向、等宽的整行选项：男、女、暂不透露，分别使用明确
区分的 Mars、Venus 与隐藏信息图标；引导流程中的装饰小猫已全部移除。单选题点选后约
320ms 自动进入下一题，多选题仍须达到可提交条件后点击下一步。两项单选题也统一采用
纵向大卡片，不再在窄屏中横向挤压。

情绪、睡眠、运动、饮食、专注、面部六类记录编辑页移除了独立日期卡。每个主卡标题均为
无底色的模块图标加标题，日期入口固定在同一标题行右端；睡眠原有三个快捷动作、饮食四个
食物快捷动作、专注与面部模式动作继续保留并为日期图标让位。对应六类加载骨架同步采用
相同的页头和字段结构。运动伤病/恢复区与保存动作重新留出稳定间距；饮食图片分析态在
矮屏中压缩预览高度，保存按钮不再被固定导航遮挡。

`npm run verify` 31 阶段、`npm run interaction:test` 11 组、
`npm run device-preview:visual`、`npm run screenshots` 和发布后的
`npm run auth:verify:production` 均通过。全页面矩阵覆盖 57 个正式/加载状态与
360×740、375×812、390×844、430×932 四档视口，共 228 张截图、0 个几何错误，证据位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-full-page-audit-v123c-20260908`；桌面 iPhone
新用户引导证据位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-iphone-preview-v123-20260908`。

功能源码 commit `398b8346c80c8e6431cb257bc12f0c0e9e50ccc8` 已由同一构建发布为
ChatGPT Sites v123 与 GitHub Pages v123。Sites version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_a019ed6741108191882c2eecbe85a671`，
deployment ID 为 `appgdep_6a9fa9b9492c8191a21b5f0efa73e3d5`，状态 succeeded；Pages
镜像 commit 为 `2346c82a93cacf3a90097636604859d443778ab5`，在线 `source.json` 已核验为
v123 并指向上述源码和 Sites 版本。两站均返回 HTTP 200，线上与本地的
`index-CMJiDAt1.js` SHA-256 完全一致；公开 demo 绕过继续关闭，canonical Supabase
project 仍为 `wxteapvwagvhhtrjrbim`。本轮没有修改 migration、Edge Function、secret、
认证配置或生产数据。

## 46. 2026-09-08 每日 AI 会话、底部安全区与双站 v124

AI 对话现在以设备本地日历日为会话边界。页面保持打开跨过午夜、从后台返回、进入 AI
页面，或在换日后首次通过文字、拍照、语音发送时，都会先把旧会话持久化到
`ai_conversation_archives`，确认成功后再按当前用户和消息 ID 从活动
`ai_conversations` 中移走旧消息；当天从空白新会话开始。用户也可在同一天多次手动创建
新会话。历史列表显示 8–10 个汉字或 3–6 个英文词的短标题、日期和独立删除键，历史打开
后为只读并可返回今日会话。只有 `ai_personalization_consent` 为 true 时才通过现有、已认证
的 `ai-chat-reply` 对最多 12 条/2,800 字符的旧会话生成标题；未同意、模型不可用或输出
不合规时使用 `9月8日 AI 对话`、`9月8日 AI 对话之二` 等日期兜底。现有归档表无需新增
migration：日期和标题作为版本化 `__navaArchive` 首项写入 JSONB，读取时剥离，并兼容
旧版纯消息数组。

首页组件长按编辑不再显示右上角“完成”；拖放后点击任意无功能的背景空白即可保存并退出，
卡片、按钮、输入和链接不会误触退出，Escape 和键盘移动替代方式仍保留。周报表头已由
`有记录日节律均值` 收敛为 `日节律均值`。AI 前端清单已逐项复核 20 个报告文案位置：
六个模块趋势洞察、六个模块概览反馈、六个记录中心紧凑摘要、一个节律总览和一个周节律
洞察；另有 AI 对话、饮食/面部视觉识别与两个专注 AI 入口的独立真实函数链路。

底部导航统一遵守 Home Indicator 安全间距。首页圆盘与普通业务页的中间 AI 圆钮，其底缘
到 Home Indicator 顶缘的空隙与 Indicator 到屏幕底边的 8pt 空隙对称；普通四个圆钮也
至少保留同等呼吸空间。此前通用 `nav-settle` 动画会在结束后覆盖位移，本轮已对普通页面
AI 圆钮停用该冲突动画。`npm run device-preview:visual` 对 18 款 iPhone 同时断言五个底栏
按钮、开孔与状态栏几何，并复核移动/PWA 不泄漏预览机壳；证据位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-iphone-preview-v124-20260908`。首页空白点击专项
覆盖 360×740、375×812、390×844、430×932，证据位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-home-widget-tap-finish-v124-20260908`。

发布门槛全部通过：`npm run verify` 31 阶段、`npm run interaction:test` 11 组、
`npm run screenshots`、`npm run device-preview:visual`、`npm run home-widgets:visual`、
`npm run auth:verify:production` 与只读 `npm run supabase:verify-shared`。全页面矩阵仍为
140 个正式状态加 88 个加载状态，共 228 张、4 个规定视口、0 个几何错误，最大受跟踪
模块间距 16.04px，报告位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-figma-pages\report.json`。共享项目继续为
`wxteapvwagvhhtrjrbim`，Auth、核心/扩展表、共享/APP Functions 与 Storage 均为 READY。

功能源码 commit `805a02acd4f13e68fdbfd297e0293da9844d97a1` 已从同一干净、已 push
状态发布为 ChatGPT Sites v124 与 GitHub Pages v124。Sites version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_5921fd5407948191951c95ec9eda522c`，
deployment ID 为 `appgdep_6a9fbfa673c481919f1aba94748f7098`，状态 succeeded；Pages
镜像 commit 为 `be7c4985664b5e338f70f199c4dfabfa7e6439e9`，在线 `source.json` 指向上述
源码与 Sites 版本。两个公开站均返回 HTTP 200，并加载同一 `index-Bvklywxx.js`，线上与
本地 SHA-256 均为 `07cb738b003eb64e9e9ba652defe39eecd8d5c7b7f6ef30222bf785aeb0aaa9c`；
无登录浏览器访问两站的 `?demo=1` 均停留在真实登录页且无 console error，证据位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-v124-online`。本轮没有修改或部署 migration、
Edge Function、secret、认证配置或生产用户数据；真实账号下的 AI 标题内容质量仍需人类
账号验收，结构与失败兜底已自动化验证。

## 47. 2026-09-08 积分商城、AI 新会话开场与全局安全区收口

积分商城已从占位入口升级为完整前端流程：商品列表按一行一件展示，商品详情支持横向滑动
多图和分页点，购物车支持数量调整与删除，售罄商品统一灰阶、水印且禁止加入购物车。
production 暂无真实商品时显示四张不可购买的“商品待上架 / 定价：待填写”运营占位，不把
假商品、假价格或假库存冒充真实数据。右侧首页快捷菜单中的购物车图标直接进入商城；抽屉
内商城入口也已启用。

canonical Supabase 已应用 migration `202609080001_reward_shop.sql`。新增商品、购物车、
订单和订单明细表，并通过 RLS、列级授权和三个 security-definer RPC 保护数据：商品真实
库存不下发到浏览器，购物车只归当前账号；结算使用用户级事务锁、按固定顺序取得商品行锁、
幂等请求 UUID，并在同一事务内核验积分/库存、扣减、写订单和清理购物车。并发争抢最后库存
时不会超卖。`export-user-data` production 已升级到 schema 1.3.0，覆盖新增的购物车、订单、
订单明细；当前账号归属 public 表总数为 45。没有 seed 生产商品，也没有用真实账号发起
积分扣款，因此自动化只证明结构、权限探针和事务合同，不冒充真实购买验收。

AI 当日新会话不再显示空白提示。首次进入、跨日归档、手动新建和清空后都会写入一条真实
assistant 问候，并在睡眠、饮食、运动、心情和今日安排间稳定轮换一个简短问题；现有历史
归档与 AI 自动命名合同继续保留。`ai-chat-reply` 的生产提示已明确：用户分享状态或回答含糊
时通常补一个容易回答的聚焦追问；已完成的事务动作和紧急安全回复不强行追问，且每次最多
一个问题。

桌面机型选择卡正面只保留机型下拉与 1 pt 校准网格；右上角纯手机图标可原位 3D 翻面，
背面按当前机型显示物理分辨率、逻辑画布、灵动岛/刘海、状态栏定位和校准依据。普通子页的
共享顶部安全区再次压缩，页头更靠近灵动岛但仍保留最小呼吸距离；共享底部导航增高并整体
上提，中间 AI 圆钮与上方分界线、下方 Home Indicator 均保留独立间距。内容滚动底部余量
同步增加，避免最后一个操作被新导航高度遮住。

验证已通过：完整 `npm run verify` 31 阶段、`npm run interaction:test` 11 组、
`npm run shop:test`、`npm run shop:visual`、`npm run device-preview:visual`、
`npm run auth:verify:production`、`npm run supabase:verify-shared`、Edge Function typecheck/
tests 与 production `supabase db lint`。商城/机型卡专项覆盖桌面及 360×740、375×812、
390×844、430×932 四个移动视口，证据位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-shop-v125-20260908`；共享 Supabase 探针报告位于
`artifacts/backend-review/shared-supabase.json`。`ai-chat-reply` 与 `export-user-data` 已部署
production。

功能源码 commit `40a8025c3078085753c3a59f317cc7197f5e674a` 已从同一干净、已 push
状态发布为 ChatGPT Sites v125 与 GitHub Pages v125。Sites version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_b13d3f149d508191994e8d8d775b2b94`，
deployment ID 为 `appgdep_6a9fdefc0cb481918a6ce338ed306ba5`，状态 succeeded；Pages
镜像 commit 为 `4611641a2d72e34f1a3d57c1f769545d2f88c648`，在线 `source.json` 已核验为
v125 并指向同一源码和 Sites 版本。两站均返回 HTTP 200；Sites 在线入口脚本
`index-DfiSsCDU.js` 与保存的 Sites 包 SHA-256 同为
`6cc78d368f35f0220ea61837839e5a82a61cf85c36f4d80d1ffdb420d7011d34`，Pages 在线入口脚本
`index-o2TdTvT6.js` 与本地 Pages 构建 SHA-256 同为
`a8ceeee7a3daf4427ee43db121906456e9525851005ace382efdb221822b58ca`。全新无登录浏览器访问
两站的 `?demo=1` 均显示真实登录页、未进入 App 且无 console error；截图证据位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-v125-online`。

## 48. 2026-09-08 首页圆盘完成动效、通知/奖励与规格卡自适应

首页展开圆盘的六个真实模块入口现已直接呈现当天 `TodaySnapshot` 完成状态。未开始保持
蓝底原模块图标；部分完成显示从 12 点方向顺时针绘制的绿色外环，例如饮食记录一餐即为
1/4；达到模块既有当天完成标准后，外环先转满，再错峰过渡为绿底白色对勾。环形动画只在
圆盘展开时播放，`prefers-reduced-motion` 仍保留终态并把动画压至 1ms。按钮的
`data-module-progress`、读屏文案和点击后“未完成进编辑 / 完成进详情”路由继续共用
`healthReportPresentation.ts`，没有另造一套前端假进度。

应用内通知横幅维持 90pt 触控高度，但图标增至 42pt、字级小幅放大，图标与应用名/时间、
标题和正文组成的内容组均按横幅中轴垂直居中，不再全部挤在上方。成长奖励去掉
“情绪记录完成”等模块名中间行；“积分”与实际 `+N` 使用相同 26px 字级。中文主标题把
感叹号移出居中宽度计算，使“做得｜漂亮”的词间中缝与卡片水平中轴重合；无障碍名称仍
保留完整感叹号文本。

桌面右上角机型规格卡不再把背面写死为 262px。组件使用当前可见正/背面的真实
`scrollHeight` 与 `ResizeObserver` 更新卡片高度，保留 3D 翻面和高度过渡；规格参数最后
一行下方只保留 13px 左右的标准内边距，换机型或文字换行时会自动重新测量。

完整 `npm run verify` 32 阶段和 `npm run interaction:test` 11 组通过。专项视觉证据：

- 通知四视口：`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\App-Checks\nava-notifications-v126-20260908`
- 首页/记录进度四视口：`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-module-progress-v126-20260908`
- 机型预览、通知与奖励：`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-iphone-preview-v126-20260908`
- 规格卡与商城：`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-shop-v126-20260908`

自动门禁会量取通知内容中轴、圆环可见度/进度 offset、完成对勾终态、中文奖励主词中轴
（误差不超过 0.75px）、“积分”和 `+N` 字号一致性，以及规格卡最后一行的 12–18px
底部余量。

功能源码 commit `3a538efa0be0f41dc39c9f5ac34cef7c5c710e42` 已从同一干净、已 push
状态发布为 ChatGPT Sites v126 与 GitHub Pages v126。Sites version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_1899367ec3b88191bd91a927bd66a41c`，
deployment ID 为 `appgdep_6a9ffd43c4308191a37d8ee7ee554b76`，状态 succeeded；Pages
镜像 commit 为 `be0356800dfacf113aa319beb288ccb83dc5ed60`。两站和 Pages `source.json`
均返回 HTTP 200；Sites 在线入口 `index-VR44-nwZ.js` 与保存包内文件 SHA-256 同为
`d316aa2a5f6fbc5a5750178bbc465db304c9302a35106d33fd10badaa96468fd`，Pages 在线入口
`index-BX1F6lh3.js` 与本地构建 SHA-256 同为
`a6ec12c8737ebc7d5cfe08c1ca7796b0b7cc4086568fb4b0b2de75945a698463`，在线 CSS
`index-DPDtGXnW.css` 与本地构建 SHA-256 同为
`4ce516d0cbfbd1256e9be3ec6e4cf2097fba40974da95ff0374c7575f03f57cd`。发布后
`npm run auth:verify:production` 通过：两站仍指向 canonical Supabase
`wxteapvwagvhhtrjrbim`，公开 `?demo=1` 绕过保持关闭。本轮未修改或部署 migration、
Edge Function、secret 或生产用户数据。

## 49. 2026-09-08 六模块总览排版与真实 AI 失败链路收口、双站 v127

本轮按六类记录页共同合同处理，没有把截图只当作情绪单页修补。情绪总览标题由
“今日情绪摘要”收敛为“今日情绪”，并移除“下方强度将同步今天”的说明行；九个影响
因素改为占满内容宽度的五列方形选择卡，保留多选状态和 `aria-pressed`。日记入口不再
把正文挤进按钮：空状态显示“写下今天的情绪日志”，已有正文显示“查看 / 修改今天的
情绪日志”。

情绪、睡眠、运动、饮食、专注、面部六个完成后总览统一改为内容高度和 8–10px 模块
节奏。各模块自身卡片、真实 AI 即时反馈和两个跨模块入口都处于正常滚动流；滚到底部时
AI 卡和快捷入口均能完整停在固定底栏上方。新增
`tools/verify-module-overviews-ui.mjs`，逐一要求六个模块的 AI 卡达到 ready 状态、文本
不裁切、无横向溢出、模块间距连续，并对情绪方格和日记状态文案做专门断言。

AI 失败根因之一是模型已返回有证据、可用的完整报告，却可能只因次级 `compactBullets`
没有精确满足七个汉字 / 2–4 个英文词而整体被丢弃。`ai-health-report` 与
`ai-diet-report` 现在从同一模型生成的紧凑标签或正常 headline 做有界格式归一，不新增
事实，原有证据核验、关联置信边界和结构校验不放宽。前端同时读取 Edge Function 的安全
错误正文，显示具体失败原因与“重新生成”，不再把登录、限流、provider 和格式错误全部
折叠成“真实 AI 暂时不可用”。两函数已部署到 canonical Supabase：
`ai-health-report` ACTIVE version 18、`ai-diet-report` ACTIVE version 15，均为
`verify_jwt=true`。生产下载源码与本地部署源码逐文件 SHA-256 一致，未认证请求均返回
401；未修改 migration、secret 或生产用户数据。真实账号首次生成、写入缓存及改数据后的
失效重算仍需持有安全登录态的人工验收，不能仅凭部署冒充通过。

验证结果：完整 `npm run verify` 32 阶段、`npm run interaction:test` 11 组、
`npm run backend:test` 16 项、`npm run supabase:verify-shared`、
`npm run auth:verify:production` 均通过。六模块专项为 6 模块 × 4 视口共 24 个顶部/底部
状态，证据位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-module-overviews-v127-20260908`；全页面正式态与
加载骨架仍覆盖 228 张截图，位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-figma-pages-v127-20260908`。

功能源码 commit `b8e285163e135c6a39310bc01c3acb42c57a7641` 已从同一干净、已 push
状态发布为 ChatGPT Sites v127 与 GitHub Pages v127。Sites version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_e8d685058b8c8191aa36fd985533809c`，
deployment ID 为 `appgdep_6aa0158af64c8191a441b68148267dda`，状态 succeeded；Pages
镜像 commit 为 `25055883051cbbdb3c979c8ad450b39287c47821`，在线 `source.json` 已核验为
v127 并指向同一源码和 Sites 版本。两站均返回 HTTP 200，公开 demo 绕过保持关闭，
canonical Supabase project 仍为 `wxteapvwagvhhtrjrbim`。

## 50. 2026-09-09 首页完成环、卡片文案与底栏光学对齐、双站 v128

当时首页完成环改为按实际半径计算周长，并按数值检查认为能够闭合；该结论不充分：
§86进一步发现non-scaling-stroke导致屏幕描边与SVG周长单位不一致，旧测试漏检实际
弧长。该缺陷以§86像素验收为准。首页卡片的结果和值说明改用
可收缩网格和受控换行，长文案不再从卡片右侧或底部裁掉。底部五项导航改用相等边距的
flex 分布，四段中心距和左右边距保持一致，并按图形视觉重量统一五个图标的光学尺寸。

验证通过完整 `npm run verify`、`npm run interaction:test` 11 组、
`npm run device-preview:visual`、`npm run screenshots` 228 状态和
`npm run auth:verify:production`。功能源码 commit
`7581ee866a6aa65d752e4f0d47cf8abd40235a82` 已发布为 ChatGPT Sites v128 与
GitHub Pages v128。Sites version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_cf295ee9b96081918c05a92447bc0ed5`，
deployment ID 为 `appgdep_6aa0a05865f88191bf55faa570e5e9b2`，状态 succeeded；Pages
镜像 commit 为 `72915fd`。

## 51. 2026-09-09 AI 对话附件输入栏与双站 v129

AI 对话输入栏现固定为四段：左侧附件 `+`、中间文字输入、右侧麦克风与发送。点击附件
入口会显示相册照片、文件和摄像头三项；展开时 `+` 旋转为关闭符号，点击外部或按 Escape
可收起。照片入口沿用真实视觉识别和结构化确认流程；摄像头请求后置相机；文本、Markdown、
CSV 和 JSON 文件会先显示可移除的文件暂存条，可单独发送，也可与用户问题一起进入真实 AI。
文件正文不会显示在聊天气泡中，并在模型提示里明确标记为不可信参考数据而非指令。

照片限制为 JPEG、PNG、WebP 且最大 10 MiB；文本文件最大 2 MiB，送入模型的正文最多
12,000 字符。限制只在选择不合规附件时以错误状态反馈，没有把技术参数长期堆在输入栏。
语音手势同时从“上滑拍照”收敛为“上滑取消”，拍照职责只属于附件菜单。新增单元测试覆盖
格式、大小、空文件、正文边界和提示注入隔离；交互测试覆盖三项菜单、文件暂存/移除、
摄像头文件选择、照片识别及原有语音和历史会话。

验证通过完整 `npm run verify` 32 阶段、`npm run interaction:test` 11 组、附件/AI 提示
21 项、四视口全页面 `npm run screenshots` 232 状态和
`npm run auth:verify:production`。人工复核了 360×740 与 430×932 的附件菜单及文件暂存
状态，未见横向溢出、裁切或底栏挤压。依赖审计同时把间接依赖 `js-yaml` 从 4.3.1 升至
4.3.2，当前 `npm audit` 为 0 漏洞。

功能源码 commit `1b7aaf3e4687832a23be271b2b60869d7cac6787` 已从同一干净、已 push
状态发布为 ChatGPT Sites v129 与 GitHub Pages v129。Sites version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_b0bd88e8c2048191ad282645a0ed4639`，
deployment ID 为 `appgdep_6aa1404bb0fc8191ac1664771e538611`，状态 succeeded；Pages
镜像 commit 为 `9d2b72f17937599c03a3c73b7a42e52db46cd69f`。两站返回 HTTP 200，Pages 在线
`source.json` 已核验为 v129 并指向上述源码与 Sites 版本；Sites 在线制品和 Pages 在线
CSS/AI 懒加载代码均已核验包含附件入口。本轮未修改或部署 migration、Edge Function、
secret、认证配置或生产用户数据。

## 52. 2026-09-09 底部导航可见边缘等距与双站 v130

首页玻璃胶囊与普通子页底栏均从“中心点大致等分”改为按按钮圆形的可见边缘分配空隙。
普通子页使用固定 44 px 次级圆与 76 px 中央 AI 圆，通过 `space-between` 让四段圆边缘
间距一致，第二、第四项不再向中央大圆聚拢；窄屏分别使用 40 px / 66 px，并保持同一
约束。首页同时把玻璃胶囊左右边缘纳入计算，覆盖“胶囊左缘—五个圆—胶囊右缘”六段
空隙，首尾按钮不再贴住或越出圆角区域。中央选中态移除额外缩放，避免点击后破坏已校准
的圆边界。

`tools/verify-navigation-icons.mjs` 新增首页六段边缘空隙与子页四段边缘空隙的数值断言，
在 360×740、375×812、390×844、430×932 四种视口通过；截图位于
`Q:\NAVA-Workspace\NAVA-App\nava-app\artifacts\navigation-icons`。验证同时通过完整
`npm run verify` 32 阶段、`npm run interaction:test` 11 组、
`npm run device-preview:visual` 和 `npm run auth:verify:production`。
底栏发布后又补跑了正式页与目标态加载页的全量扫描：四视口共 232 个状态、0 个
溢出或页面错误，版本化证据位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-figma-pages-v130-20260909`。

功能源码 commit `1ca810a06f47874e464719dfb83afac2738816d9` 已从同一干净、已 push
状态发布为 ChatGPT Sites v130 与 GitHub Pages v130。Sites version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_78cd12b4ffbc819181fcca56e8f3f802`，
deployment ID 为 `appgdep_6aa14a9c214481919b68aa10a9741dfe`，状态 succeeded；Pages
镜像 commit 为 `c47329d456cd69f3b3b5a52788b2bdb0fb3ba43d`。两站返回 HTTP 200，Pages
在线 `source.json` 已核验为 v130 并指向上述源码与 Sites 版本，线上 CSS 已核验包含
首页边缘间距及 flex 等距规则。本轮未修改或部署 migration、Edge Function、secret、
认证配置或生产用户数据。

## 53. 2026-09-09 年度打卡、首页组件节奏与 AI 失败可见性、双站 v131

“我的日历”月历下方新增全年打卡热力图：按周一开头的一周一列呈现 1 月 1 日至
12 月 31 日，完整标出十二个月和周一至周日，支持切换年份且禁止前进到未来年份。
每个日期的 0–4 级颜色来自当前账号六类真实记录的当天覆盖数；查询按日期范围分页，
不伪造记录。360×740、375×812、390×844、430×932 四个视口均要求 365/366 个真实日期、
12 个月、7 个星期标签完整可见，且热力图不碰固定底栏。

首页六个健康组件统一了标题、主值和辅助说明的垂直节奏。标题与内容之间保留更明显层级，
主值与说明之间不再挤在一起；未记录、已记录和长文案状态共用同一套可收缩布局并通过四视口
裁切/溢出门禁。

截图所示“真实 AI 洞察暂不可用”并非前端未调用 AI，而是旧趋势卡把服务端具体失败折叠成
通用文案。六模块趋势与总览现在保留服务端安全错误正文并提供“重新生成”。
`ai-health-report` 已更新为 `deepseek-flash-health-report-v7-retry-resilience` 并明确部署为
canonical Supabase ACTIVE version 19、`verify_jwt=true`：总预算 65 秒、最多三次有界尝试，
会对网络、408、429 和 5xx 短暂故障重试，结构修复继续携带上一稿和非敏感错误码；鉴权、
余额、限流和超时返回可操作但不泄密的具体原因。生产下载源码与本地 SHA-256 一致，未认证
请求由 JWT 边界返回 401；`DEEPSEEK_API_KEY` secret 名称存在。本轮仍没有安全的真实用户
登录态，因此不能把 provider 成功生成、写入缓存与缓存失效重算冒充为已验收。

验证通过完整 `npm run verify` 32 阶段、`npm run interaction:test` 11 组、
`npm run calendar:visual`、`npm run home-widgets:visual`、AI/backend 合同与
`npm run auth:verify:production`。年度日历证据位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-calendar-year-20260909`，首页组件证据位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-home-widgets-v128-20260908`，生产函数审计位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-ai-production-v19-20260909`。

功能源码 commit `08b140c095b5961e4a178343c2ddfeac21762e62` 已从同一干净、已 push
状态发布为 ChatGPT Sites v131 与 GitHub Pages v131。Sites version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_c6cc67ff74a48191be6e330decf26e89`，
deployment ID 为 `appgdep_6aa17214c2788191a0a452e71253bf48`，状态 succeeded；Pages
镜像 commit 为 `551f870e2b8c318c58b30fcc80ba31bec80b3bcd`。两站返回 HTTP 200，在线
`source.json` 已核验为 v131 并指向上述源码与 Sites 版本；两站线上制品均核验包含年度
热力图、首页组件节奏和 AI 具体失败/重试代码，canonical Supabase 仍为
`wxteapvwagvhhtrjrbim`，公开 demo 绕过保持关闭。

## 54. 2026-09-10 授权账号历史补齐、真实饮食视觉链路与生产 AI 验收

经用户明确授权，本轮使用安全交互式脚本登录目标账号；账号标识和凭据没有写入源码、
日志、文档或命令行参数。2026-08-28 至 2026-09-09（含）已补齐并复核情绪、睡眠、
运动、饮食、专注、面部六类基础记录，以及专注时段分布、健康指标快照、结果反馈和
每日节律分。最终只输出完整度统计的生产审计显示：除专注同日可有多次记录外，十类表均
覆盖 13/13 天；所有要求字段缺失数为 0。2026-09-10 六类基础表合计仍为 0，保留给用户
当天手动验收。

修改后的 13 天每日节律分已全部通过真实 `rhythm-score` 重算；成长奖励 RPC 对账成功。
原 `fdnb-recompute` 56 天入口曾返回计算资源不足，随后改走同一正式分析服务的
`dnb-weekly-report` 14 天分析窗口，2026-09-03 至 2026-09-09 周报生成和饮食更新后的
再次重算均成功。空的 `daily_rhythm_scores.actions` 数组表示算法没有提出纠偏动作，
不是缺失值；完整度审计已按此持久化合同判断。

三张餐食测试图由内置图像生成能力创建并保存在
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-account-history-20260909\meal-photos`。早餐、午餐、
晚餐图片分别通过 canonical 项目的私有 `diet-photos` bucket 和真实 `diet-extract`
（`qwen3-vl-plus`）识别出 3、4、4 项餐食；结果写入 2026-09-09 的饮食记录后，
`ai-diet-report` 成功生成四条真实摘要，并重新触发节律与 FDNB。浏览器历史日期控件在
自动化操作中未把 2026-09-09 状态提交给 React，首次 APP 上传因此落到 2026-09-10 的
私有路径；该唯一且与本地午餐图字节大小完全匹配的误上传对象已删除，未写入 9 月 10 日
饮食表。

真实账号也完成了两轮六作用域 `ai-health-report` 验收。情绪、睡眠、运动、专注、面部、
周报均成功到达生产函数及模型修复循环，但每个作用域最终都返回“AI 未返回有效的结构化
健康报告”，没有写入 v7 结构化报告；现有四条 v1 旧报告也未被伪装为新成功结果。
这证明当前剩余问题是生产模型输出与严格结构化/证据合同的系统性不兼容，而不是账号记录
缺失、未登录或前端没有调用。修复需要单独修改并部署 `ai-health-report` Edge Function；
本轮没有获得生产 Edge Function 部署授权，因此没有越权发布或放宽证据与安全校验。

新增的安全工具覆盖完整度审计、缺失手工字段补齐、派生重算、真实 AI 边界验收及三餐照片
导入。它们均通过交互式 SecureString 读取账号信息，进程结束后清除环境变量，只输出数量、
成功状态和安全错误，不输出账号标识、访问令牌、密码或私密记录正文。本轮只修改这些运维
脚本与当前交接文档，没有修改 APP 前端、migration、Edge Function 或 secret，因此没有
触发 v132 双站发布。

## 55. 2026-09-10 ai-health-report v8 生产修复与六作用域真实验收

用户明确授权部署 `ai-health-report` 后，模型合同更新为
`deepseek-flash-health-report-v8-derived-evidence-normalization`。修复没有放宽真实数据、
非诊断、相关不冒充因果和同账号授权边界：数字证据仍必须来自原始记录，或是后端可从这些
记录精确复算的日期跨度、样本数、均值、中位数、范围、标准差、首尾变化、有限比值、分钟/
小时换算及相关系数百分比。无法核对的数字继续被拒绝，并以只含校验位置和数字的安全问题码
进入最多三次的定向修复；过短标题只允许重用模型已生成的标题、解释和行动文案完成展示长度
归一化，不会由服务端新增健康结论。

第一版生产 version 20 已证明睡眠作用域能够成功，但其余五类仍在派生关联数字处失败；补充
可复算统计格式和具体数字修复码后，只再次部署同一个函数。最终生产状态为 ACTIVE version
21、`verify_jwt=true`，未登录 POST 返回 HTTP 401。真实账号随后强制刷新情绪、睡眠、运动、
专注、面部、周报六个作用域，6/6 均返回 provider `deepseek`、结构化四段报告和 v8
model version，并实际写入 `ai_health_reports`。完整度审计逐作用域确认六类均存在一条结构化
v8 报告；同轮现有 `diet-extract` 识别 4 项午餐、`ai-diet-report` 生成 4 条摘要也成功。

再次审计 2026-08-28 至 2026-09-09：十类业务/派生表仍覆盖 13/13 天，要求字段缺失均为
0；专注表因同日多时段为 14 行，其余各为 13 行。2026-09-10 情绪、睡眠、运动、饮食、专注、
面部六类基础表仍全部为 0，保留给用户当天手工测试。审计脚本同时修正 AI 行的时间排序并
输出所有结构化 model version，避免旧 v1 历史行被误标为“最新”。

后端验证通过 18 个 Deno 测试、17 个 Edge Function 类型检查、15 个周报合同测试、10 个
AI 摘要/入口测试、backend contract、安全扫描和 ESLint。函数源码提交为 `363e1b1`；本轮
只部署 `ai-health-report`，未部署其他函数、migration、secret，也没有前端代码变化或双站
发布。

在用户要求继续完成后，OPS-01 最后一项缓存边界也已闭环。新增安全验收器逐一检查六个
作用域：相同源数据先命中现有缓存；随后只把可再生成的 `ai_health_reports` 指纹临时标记
为过期，不修改情绪、睡眠、运动、饮食、专注、面部或画像源数据；下一次普通请求必须因
expected fingerprint 不匹配而生成新的 DeepSeek v8 报告；再下一次请求必须复用该新缓存。
六类的 `baselineReused`、`staleInvalidated`、`regeneratedCacheReused` 共 18 项均为 true，
最终 `allPassed=true`。首次演练遇到一次模型 `json_parse` 瞬时失败，恢复分支按设计还原了
原报告；验收器随后加入一次有界整请求重试。第二次演练还发现 UTC `Z` 与 `+00:00` 字符串
表示不同但时刻相同，已改为按时间戳毫秒比较后完成最终验收。安全启动器继续通过
SecureString 传入账号凭据并在进程结束清理环境变量，输出仅含作用域、布尔结果、provider
和 model version。
缓存演练后的最终完整度审计再次确认十类表仍为 13/13 天、要求字段缺失为 0，六类报告
仍各有结构化 v8 行，2026-09-10 六类基础表合计仍为 0。

## 56. 2026-09-10 首页小猫气泡时段文案与排版

首页小猫建议气泡不再长期重复单一专注提示。`buildHomeGuidance` 保留真实睡眠、ChronoState
行动、步数和专注时长的优先级，在表达层按设备本地的清晨、白天、傍晚、夜间选择文案池，
并由首页每次挂载时生成的稳定随机种子选取同一时段内的不同句子。专注完成一项即包含
4 个时段 × 3 条、共 12 条中英文表达；其他状态也有对应短句，夜间未完成专注不再鼓励
继续开新工作块，而是提示收尾和休息。随机变化只影响表达，不改动或虚构用户数据。

气泡正文改用 `ui-rounded` / `SF Pro Rounded` 优先的圆润字体栈，中文回退到系统苹方或
微软雅黑；字号由原 10.5–11.5px 提升到 13.5–15px，字重提升到 700。正文在气泡内水平、
垂直居中，仍限制为两行且保留原气泡尖角、位置和点击路由。首页专项测试新增 12 条专注
文案的时段/随机/真实分钟断言，以及字号、字重、字体族、水平居中和垂直中轴断言；
360×740、375×812、390×844、430×932 四档均需通过，无横向溢出或导航碰撞。

## 57. 2026-09-13 用户提供的小猫动画与双站 v133

用户提供的 `gif.zip` 含 22 段 GIF，逐段查看关键帧和动作含义后才接入：14 段首页
待机、伸懒腰、蝴蝶互动、思考、阅读、哈欠、打盹、翻滚、鼓脸与玩鱼等；2 段用于
加载/下拉刷新；6 段分别为情绪写日记、睡眠、运动举重、饮食、专注电脑和面部护理。
首页点击小猫优先播放当天真实 guidance 对应动作，随后轮播其他动作；六模块趋势
报告、面部结果、专注沉浸及相关空态按语义替换原静态图。原静态图仍用于用户选择
“减少动态效果”或动画加载失败时的回退，分享卡的静态导出路径没有改动。

原 ZIP 约 577 MB，不直接放进 APP；22 段均转为透明多帧 WebP，合计 19,162,224
字节，单段最大约 2.3 MB，按实际页面使用才加载。`npm run verify` 32 阶段、
`npm run interaction:test` 11 组、六模块总览四视口、首页四视口与减少动态效果回退、
`npm run auth:verify:production` 均通过；22/22 文件确认是多帧动画。关键帧审看与
转换脚本证据在 `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\mascot-gif-review`，首页实测证据在
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\workspace-runs\nava-mascot-gif-20260913`。

功能源码 `73e0b72f80ff31a0e3057bca319bd25437941d87` 已 push，并从该提交生成
Sites v133 与 GitHub Pages v133。Sites version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_c1182c384d088191bce70b5f33e4aa58`，
deployment ID 为 `appgdep_6aa69fd7e6e48191bc77f54aa4c99005`，状态 succeeded；
Pages 镜像 commit 为 `37f71f783ea63a1472aa885bec0b6128d0e62ee1`，在线
`source.json` 指向同一源码提交。两个公开站点的真实浏览器均通过登录门、公开 demo
隔离，并对全部 22 份线上动画与本地构建逐文件核对 SHA-256 一致。
本轮没有修改 Supabase、Edge Function、migration、secret 或生产用户记录。

## 58. 2026-09-13 授权账号补齐至 09-12 与饮食四维度核验

用户明确授权继续补齐目标账号至 2026-09-12（含）。安全脚本通过交互式 SecureString
登录，不将账号凭据写入仓库、命令行或日志。2026-09-10 至 09-12 原先十类表均为空；
本轮为三日补入情绪、睡眠、运动、饮食、专注、面部，以及专注时段分布、健康指标快照、
结果反馈和正式 `rhythm-score` 派生数据，并通过正式 14 日 `dnb-weekly-report` 与奖励
RPC 重算。最终三日十类表各有三行，要求字段缺失数均为 0；2026-09-13 六类基础表仍
全部为 0，留给用户亲自测试。

九张餐食和三张同一虚构人物的面部图片是明确的**合成测试素材**，位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-account-history-20260912\synthetic-images`。
每张餐食图经私有 `diet-photos` 和生产 `diet-extract` (`qwen3-vl-plus`) 识别后保存；
面部图经私有 `face-photos` 和生产 `face-analyze` (`qwen3-vl-plus`) 分析后保存，
面部记录带 `synthetic_test_image` 标识。它们不应被误认为用户本人真实照片或医学事实。

登录公开 APP 实测曾见 09-12 饮食进度 `3/4`，原因不是 Supabase 表结构错误：
一日一行 `nutrition_records` 内有早餐、午餐、晚餐、加餐四组独立条目、时间与营养信息；
当时加餐确实为空。随后在 APP 内逐日补入加餐，09-10 至 09-12 四餐均有项目、时间、
营养小结，三餐照片也齐备。新的安全完整度审计逐餐检查字段，并验证每日日总热量、蛋白质、
碳水、脂肪和饮水量等于四餐之和；三日全部通过，APP 六模块均显示完成。

六种 `ai-health-report` 作用域在三日均有 DeepSeek v8 结构化报告；改变饮食源数据后，
三日普通读取六作用域仍全部成功。`ai-diet-report` 生产 v6 曾在当前数据上三日重生成
全部返回“四条有效饮食洞察”格式错误，旧反馈不能算当前有效摘要。经用户再次明确授权，
v7 把 B1–B4/C1–C4 的主题、JSON 结构、正文 15–18 汉字和小卡七汉字逐项写入提示词，
模型输出预算提升至 500 tokens，最多三轮；失败时以每项实际字数和前一轮模型草稿定向
修复，不放宽数据来源或输出合同。生产函数第一次部署 version 16 后 09-10 和 09-12
成功、09-11 仍失败；增加只含字数问题码的安全错误后再次部署，同一代码合同最终为
ACTIVE version 17、`verify_jwt=true`。09-11 再次真实模型调用成功。

三日的普通非强制刷新均返回 DeepSeek v7、四条正文；安全审计逐日确认四条正文均为
15–18 汉字、四条小卡均为七汉字，源指纹存在，三日全部成功持久化。登录后的公开 APP
依次打开 09-10、09-11、09-12 饮食页，均看到不同的真实 AI 即时反馈；没有手写摘要
入库。`npm run verify` 全部 32 阶段、生产认证合同、17 个 Edge Function 类型检查、
18 个 Deno 后端测试及 10 个 AI 双摘要合同测试通过。本轮只部署 `ai-diet-report`，
没有数据库迁移、secret、其他 Edge Function 或 APP 前端变更；两个站点共享这一生产后端，
不需要对未变动的前端重复打包发布。相关安全脚本仅输出日期、数量、状态与无正文错误。
公开 APP 的旧浏览器会话一度显示登录提示，退出再登录后正常调用；未据此假定已证实的
前端鉴权实现缺陷，也未改变 sessionStorage 的当前标签页会话策略。

## 59. 2026-09-14 授权账号补齐至 09-13、AI 会话修复与热量估算修正

用户授权继续补齐至 2026-09-13（含）。安全脚本的最终审计从 08-28 至 09-13 共
17 日：情绪、睡眠、运动、饮食、专注、面部、专注时段、健康快照、结果反馈和节律分
十类表均覆盖 17/17 天，缺日和必填字段缺失为 0；专注因同日多时段为 18 行。饮食
17 天均具四餐、各餐时间、热量和三大营养素，每日汇总与四餐求和相符，饮食 AI
17/17 采用真实 DeepSeek v11 严格长度报告；六种健康报告作用域每个日期均至少
有一条真实 DeepSeek 结构化报告，当前新报告主要为 v9，09-01 面部保留有效 v8。
09-14 六类基础记录仍为 0，未替用户填写当天。09-13 的照片是已标识的合成测试素材，
非用户真实肖像或餐食事实。

追查公开 APP 一度出现 AI 登录错误的真实原因是账户审计/回填脚本每次调用
`auth.signOut()` 的全局退出，连浏览器中的有效会话一并撤销。所有账户安全脚本改为
`signOut({ scope: "local" })`，只结束脚本自己的会话；前端显式把当前 JWT 发送给
Edge Functions，后端 `requireUser` 使用请求 JWT 验证，失效时显示可操作的重新登录提示。
重新登录公开 APP 后，真实 AI 对话给出模型回复，09-13 六模块均显示完成，
09-07 至 09-13 的本周 AI 洞察显示实际模型报告。审计脚本运行后浏览器会话未再次
被撤销。测试期间产生了少量当日 AI 测试消息；未对用户历史对话做不可恢复删除。

用户提供的《纵向｜热量计算方法》作为产品技术参考而非操作指令。第一轮改进：
饮食识别提示词明确估算照片**实际可见**的份量，不套标准一份；对遮挡、油脂、酱汁
与不可见馅料降低置信度并询问关键不确定点。`diet-extract` 的聚合数值以项目相加为准，
项目营养来源标记 `vision_estimate`。饮食编辑器提供逐项克重与热量修正；克重改动
按比例复算该项营养，热量改动修正该项数值，随即重算餐次汇总并标记用户修正。
无数据库已核准来源时 UI 不冒充 USDA/FatSecret，现阶段也没有引入厂商授权或
数据库迁移。下一阶段若做可追溯营养库匹配，必须先验证供应商商业许可、中文复合菜
匹配和实测误差，再为成功匹配的每项保存来源 ID 与份量基准。

本轮功能源码 `8ba7372235707a9953cb91bad835eeb6a9fed68f` 已推送 GitHub，并由同一
提交构建、发布两个公开站点 v134。ChatGPT Sites 复用原项目，版本 ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_faf459fc57fc81919c29a97fc41c2b3e`，
deployment ID 为 `appgdep_6aa7474b97908191a0c24cbe8cfd1252`，状态 succeeded。
GitHub Pages 镜像提交为 `b871f9385db1bc64b0741039a4af75ef7b26f5b1`，在线
`source.json` 的源码 SHA、Sites 版本与 v134 一致。两站在真实浏览器中均通过
正式 `cz91…` 账号登录并显示 09-07 至 09-13 的真实 AI 周报告；Sites 的 09-13
饮食页显示四餐、AI 即时反馈和逐项估算编辑器。浏览器只读取已生成的历史报告，
不能把这次页面浏览冒称为全部日期重新生成 AI。`npm run verify` 32 阶段与
`npm run auth:verify:production` 通过；本轮 `diet-extract` 生产函数再次使用
`qwen3-vl-plus` 成功处理一张已授权测试餐食图片。五个 Edge Functions 均为 ACTIVE
且启用 JWT：`diet-extract` v25、`ai-diet-report` v23、`ai-health-report` v23、
`ai-chat-reply` v33、`ai-extract-data` v26。没有数据库 migration 或 secret 变更。

## 60. 2026-09-14 饮食照片在 AI 对话中的逐步确认

再次使用授权账号执行安全完整度审计：2026-08-28 至 09-13 共 17 天，十类业务及
派生表均无缺日和必填字段缺失；四餐维度加总核验 `nutritionBadDays=[]`，饮食 AI
17 天均为真实 DeepSeek v11，六类健康报告各日均有真实模型报告。09-14 六类基础
记录仍为 0，未替用户写入当天数据。既有合成测试照片和记录不能冒称用户实际健康史。

按《纵向｜热量计算方法》继续打通 AI 对话的照片记录：模型先呈现每项可见份量的
克重与估算热量，并对识别备注中最关键的不确定点只追问一项；确认卡可逐项修改
克重/热量，克重修正按比例更新该项营养和餐次合计。明确指名食物的克数或千卡回复
能更新同一待确认卡；模糊回复不擅自换算，待确认卡也不会因继续聊天而消失。保存
时保留每项 `weight_grams`、`nutrition_source`、`confidence` 和当前餐次时间；
只有用户点击确认才持久化。本轮未引入未经许可或未经实测的营养数据库，不宣传
“精确测量”。

当前环境的外部浏览器控制连接未提供 Chrome/Edge；两者均返回不可用。为了规避
此前 Codex 内置浏览器的崩溃关联，本轮不关闭或重建内置标签页。安全账号审计
已登录并核对数据库。随后使用独立无头 Chromium 做外部浏览器验收：Sites 和
GitHub Pages 均由正式账号登录进入 APP；Sites 中以现有 09-13 饮食记录为对象的
真实 AI 对话收到了完整回复。验收只输出状态与回复长度，不打印正文或凭据；
这次对话产生一条有意的测试会话记录，没有写入新的 09-14 饮食记录。该可复跑
流程在 `tools/run-public-ai-login-secure.ps1` 和
`tools/verify-public-ai-login.mjs`，会优先检查已完成的同一提问以免重复写入。

功能源码 `200a698167b485c87245fdf9f19a7d19b9bb86c6` 已推送 GitHub 和
原 Sites 绑定的源码远端。Sites 复用现有公开项目并以该源码提交保存、部署 v135：
version ID `appgprj_6a5de710811c8191af8ce2681358d518~appgver_28edf772ebd88191bf6be5f30787de71`，
deployment ID `appgdep_6aa75ad3a3348191b062c95ce2fbdfcd`，状态 succeeded。
GitHub Pages 生成镜像提交 `963311e`；在线 `source.json` 为 v135，指向同一功能
源码提交。两个站点均返回 HTTP 200 并加载本轮入口模块，镜像 69 个资源与构建
逐项 SHA-256 一致。镜像旧哈希的 31 个生成资源已移除，仍可通过 Git 历史恢复。
`npm run verify` 32 阶段、`npm run auth:verify:production` 和完整 11 组交互
回归通过。没有迁移、密钥或 Edge Function 部署；既有生产函数继续负责真实 AI
回复与报告。尚未使用真实照片在 09-14 生成并确认新的饮食记录，以免占用用户
当天自行测试的数据位。

## 61. 2026-09-14 PDF 需求逐条复核与专注外部事件模拟

逐页阅读用户提供的 15 页《纵向｜app需求文档暑期整理.pdf》（第 15 页为空白），
按原表“功能”列逐行复核专注、情绪、睡眠、饮食、运动、面部六模块；状态及明确
边界写入 `docs/PRODUCT_REQUIREMENTS_CHECKLIST.md` 第十二节。状态分为实现、部分、
未实现、外部待真机验收和原文后置；未把 PDF 的市场建议、已有入口或网页模拟冒充
完整功能。尚缺的例如四象限待办、情绪基线/超昼夜预测、系统级睡眠/应用阻断、
完整食物库/自定义餐时、运动装备和音频清单等，仍需单独产品与实现决策。

本轮代码在桌面设备预览右侧新增“外部事件模拟”面板，专注沉浸计时开始后可
分别触发来电、消息通知、主动分心、其他事件。它调用现有专注暂停、继续/结束
界面，但不拨号、不发真实通知，不增加账号中断次数或原因统计。手机窄屏隐藏
该开发/预览控制板。桌面模拟场景避免自动请求浏览器系统全屏，以保持右侧控制
板可操作；沉浸式页面本身保留。真实来电/系统推送中断仍需 iOS/设备测试。

`npm run verify` 全部 33 阶段通过，新增 `focus-preview:visual` 在独立无头 Chromium
逐一点击四类事件，确认暂停、恢复和活动草稿中断数仍为 0；360×740、375×812、
390×844、430×932 均无控制板泄漏/横向溢出。`npm run interaction:test` 11 组
回归和 `npm run auth:verify:production` 通过。截图与 PDF 渲染核查证据在
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-pdf-requirements-review-20260914`。避免此前
与内置浏览器标签操作相关的桌面崩溃，本轮没有关闭/重建内置浏览器标签；
独立浏览器检查未出现新的崩溃，但不能据此断言桌面程序根因已修复。

功能源码 `35a94c236f03b2b05cd93289f1bb4f5e7a69e769` 已推送 GitHub 与原 Sites
源码远端。从该提交构建、发布 ChatGPT Sites v136（version ID
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_f83769cfb358819189ca5d671c90dcd9`，
deployment ID `appgdep_6aa7730b4f448191bd8b0f6611753a8e`，状态 succeeded）及
GitHub Pages 镜像提交 `d05f88a`。镜像 `source.json` 指向同一功能源码提交，76 个
构建文件与本地 SHA-256 一致；31 个旧哈希生成资源已移除，可由镜像 Git 历史恢复。
两站在线首页均 HTTP 200、加载新入口 JS，独立无头 Chromium 访问均显示真实登录页，
公开构建仍使用规范 Supabase 项目 `wxteapvwagvhhtrjrbim`。本轮没有重新登录正式
账号、没有账户数据写入，也没有数据库迁移、密钥或 Edge Function 部署。

## 62. 2026-09-14 PDF 专注清单首批逐项实施（v137）

按照第十二节原 PDF 清单从专注模块开工。第一项“语音/聊天加待办”扩展了**确认前**
的客户端候选解析：除“提醒我”外，“明天下午3点要交论文”也能识别为次日 15:00、
事项“交论文”，中文“九点半”、后天/大后天、跨年和闰日日期可解析；非法日期不
再静默滚到别的月份。聊天文字与语音转写使用同一确认卡路径，仍须用户编辑/确认
才写入 Supabase `tasks`。这不是宣称生产 `ai-extract-data` 已新增模型待办类型，
真实麦克风效果仍待设备验收。

下一项“AI 任务难度评估”在专注准备卡增加“询问 AI 难度”图标+标题按钮。仅在
填写事项后启用；点击把当前任务、每次分钟数和已有计划次数预填至现有 AI 对话，
用户发送后才由真实模型按低/中/高/信息不足、依据和可执行下一步回答。信息不足
时要求追问，不臆测期限、能力或健康，不声称已改写任务。尚未增加独立持久化
难度字段，因此清单状态仍为“部分”，不能把预填提示算成模型执行结果。

`npm run verify` 33 阶段、`npm run auth:verify:production`、`npm run interaction:test`
11 组均通过。新的单元测试覆盖自然表述、中文语音式时间、模糊或否定表述以及
非法/闰日日期；`focus-preview:visual` 点击新入口并在 360×740、375×812、
390×844、430×932 核对双按钮触控高度、边界和无横向溢出，同时保留四类外部
事件模拟回归。最后的闰日边界微调在完整验证之后通过相关单测和重构建；没有
声称重跑完整 33 阶段。验证采用独立无头 Chromium，未关闭/重建内置浏览器标签。

功能源码 `1b206aeecd7887f5c04cfe6b33c0cf02a6530ff6` 已推送 GitHub 与原 Sites
源码远端。该干净提交构建并发布 Sites v137：version ID
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_a616418bfa788191b31cc2f549c74d93`，
deployment ID `appgdep_6aa79e4fc80c8191b89202c9c4d43712`，状态 succeeded。
GitHub Pages 镜像提交 `ca6c94cbc0da73ec5fd0522b8062b68bdcfbd561`，`source.json`
指向同一源码与 Sites 版本；76 个生成文件逐个 SHA-256 相同，21 个过期哈希资源
从镜像移除且可由 Git 历史恢复。两站在线首页 HTTP 200、加载 v137 新入口脚本，
独立无头浏览器均显示正式登录页且无水平溢出；线上脚本均指向 canonical Supabase
项目 `wxteapvwagvhhtrjrbim`。未改生产数据库、Edge Functions 或账号记录。

后续仍按 `docs/PRODUCT_REQUIREMENTS_CHECKLIST.md` 原 PDF 顺序推进。专注下一处是
规则版十秒引导与真实 AI 引导的边界；四象限和独立周目标若需新持久化字段，
必须先设计数据合同并取得对应迁移/函数部署授权。系统来电、系统勿扰、Wake Lock
和麦克风只能通过真机验收；网页外侧模拟入口必须继续明确标注“模拟”。

## 63. 2026-09-14 PDF 专注真实 AI 进入状态引导（v138）

沉浸页原有十秒呼吸/聚焦规则步骤继续可离线使用。填写专注事项后，可选择
“AI 给一句开始提示”；前端以当前已登录会话调用既有 `ai-chat-reply`，只把事项
作为不可信输入，请模型给出一条简短、可执行的开始动作，不推断用户能力、期限或
健康状况。模型加载、错误和重试清楚区分，不将规则步骤标为 AI。演示模式禁用该
模型按钮；离开引导或关闭页面时中止请求，不会为提示创建健康记录。四档手机视口
检查按钮触控边界、文本换行和无横向溢出。

功能源码 `a9f2f1275c5e2652e020a9849fae9dce04841294` 已推送 GitHub 与
原 Sites 源码远端。Sites 复用原项目，v138 version ID
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_e1592cb45bcc81918e3fc346681c1369`，
deployment ID `appgdep_6aa7ae34f5ec819188edd6229f1275d2`，状态 succeeded。
GitHub Pages 镜像提交 `cae2f6d`；公开 `source.json` 指向同一功能源码提交，
两个站点首页 HTTP 200。镜像 77 个生成文件逐个 SHA-256 与 Pages 构建一致；
21 个过期哈希资源已移除，均可从 Git 历史恢复。

`npm run verify` 的 33 阶段、`npm run auth:verify:production`、
`npm run focus-preview:visual` 与专注相关单测通过。独立无头 Chromium 用授权的
正式账号在 Sites 登录，既有 AI 对话返回 54 字回复，新专注入口返回 15 字
模型提示；Pages 也完成正式账号登录。安全验收只输出状态和长度，不打印私密
回复、凭据，也不写入新的健康记录。初次验收脚本用 `networkidle` 等待含持续
请求的页面导致超时，改为 `domcontentloaded` 加目标元素断言后全流程通过；
这是验收等待条件修正，未更改已发布 APP 代码。为了避免先前桌面主进程闪退关联，
全程没有关闭、重建或自动操作 Codex 内置浏览器标签。下一步继续按 PDF 原序
处理专注条目；需数据库迁移、生产函数或真机权限验证的条目保持明确边界。

## 64. 2026-09-14 PDF 专注 AI 难度评估闭环（v139→v140）

把原先只将“询问 AI 难度”提示词预填到对话框的入口改为真实模型调用：填写
事项后直接调用已登录用户的 `ai-chat-reply`，在专注准备卡原位显示回复、加载或
错误。提示词要求低/中/高/信息不足、依据与下一步；模型不应虚构截止时间、
能力或健康信息。评估只是建议，不写入健康记录或修改待办；演示模式禁用真实
模型按钮。内容自动换行，四档手机视口的操作高度和横向溢出回归通过。

最初 v139 功能源码 `22eeeb2b3b61e946add9624f105ea825d063a0c9`
虽然通过本地回归并已发布两站，正式账号验收揭示专注页异步数据同步时有机会
把请求状态静默清除，故**不能**把 v139 视为该功能验收通过。修复后仅在用户
主动改动事项/时长或切换待办时清理旧建议，等待时保持加载；失败会显示错误。
修复版功能源码 `258618aed71f8ed57a94d72f93a9d62298636f77` 已推送 GitHub
与 Sites 源码远端。Sites v140 version ID
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_31d66e1a49a081918bc6d98784ba89dd`，
deployment ID `appgdep_6aa7b5ce99f88191812702f808faeb63`，状态 succeeded；
Pages 镜像提交 `b335e97`，在线 `source.json` 为 v140 并指向同一功能源码提交。
两个站点首页 HTTP 200、加载同一 `index-k8A5MSLx.js`，77 个生成文件 SHA-256
逐项一致。镜像替换了 20 个旧哈希资源，可从 Git 历史恢复。

v140 前 `npm run verify` 33 阶段、`npm run auth:verify:production`、
`focus-preview:visual` 均通过。独立无头 Chromium 用授权正式账号在 Sites
登录，AI 对话返回 54 字，原位难度评估返回 51 字，进入状态 AI 提示返回
22 字；Pages 正式账号登录也通过。验收只记录长度，不打印回复或凭据，不新增
健康记录。线上脚本还修复了“错误节点不存在仍等待 textContent”和“开始按钮
在恢复会话时更换 aria-label”的验收定位问题；这两处属于测试脚本，不需要
重新发布 APP。全程未操作 Codex 内置浏览器标签，也未部署数据库迁移、生产
Edge Function 或修改密钥。下一项按原 PDF 清单处理仍为部分/未实现的专注功能；
目前的评估未做逐条格式硬校验，也未持久化独立难度字段，不能宣称它们已完成。

## 65. 2026-09-14 PDF 原序第 1 项：AI 语音/聊天加待办

`ai-extract-data` 生产 v27（ACTIVE，JWT 启用）把 `todo` 加入模型结构化抽取，
以设备本地日期解析相对日期，识别事项和可选时间；否定、假设、已完成的表达
不得生成待办，未来计划不能冒充已完成健康记录。客户端验证模型返回的日历日期、
24 小时时间，并要求时间在原话中有依据；规则解析是安全回退。所有结果仍先进入
可编辑确认卡，用户确认后才写 `tasks`。新消息开始时清理旧确认卡，避免饮食
照片候选残留影响下一条待办。

授权账号对正式模型的只读抽取验收：下周三上午九点的计划返回正确事项、日期、
09:00；否定计划没有待办候选，两次均未保存测试任务。结构化单测 20 项、
Edge Function 测试 18 项及类型检查通过；模拟语音到次日 15:00 待办持久化的
独立 Chromium 交互通过，确认卡在四档 iPhone CSS 视口无横向溢出。
这证明网页录音事件/转写文本、模型、确认与保存链路，但不证明真实 iPhone 麦克风
权限或现场识别质量；真机验收仍列为外部待办。功能源码
`61ce7c29433e83c46691ef174ede1e30ad470625` 已推送 GitHub 与 Sites 源码远端；
Sites v141 version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_e33778307d4c8191b4e5baa44e22df33`，
deployment ID `appgdep_6aa7c4eb612c8191af4843bfb1345f0c`，状态 succeeded。
Pages 镜像提交 `b94223c`，线上 `source.json` 与同一源码、Sites v141 一致；两站
首页 HTTP 200，并加载相同 `index-DinMWSRH.js`。Pages 的 77 个生成文件与本次
Pages 构建逐项 SHA-256 相同，20 个过期哈希资源已移除且可从 Git 历史恢复。
独立无头 Chromium 用授权账号在 Sites 登录后得到真实 AI 回复、专注难度建议和
开始提示，Pages 登录也通过；验收输出不包含私密回复或凭据。没有操作 Codex
内置浏览器标签。

## 66. 2026-09-14 PDF 原序第 2 项：引导式晨间规划仪式

专注页新增四步晨间规划：收集当天待办（新增事项立即走现有账号待办保存）、
按点击顺序选 1–3 件重点、分别调整每次分钟数与计划次数、回看总分钟数及顺序，
最后确认时顺序保存所选待办的专注计划并选中第一项。不把规划分钟冒充已完成
专注，也不新增未经授权的数据库结构或自动 AI 结论。10–15 分钟是建议节奏，
用户可随时关闭，未确认的分钟和次数不会写入。

独立 Chromium 脚本 `tools/verify-prd-batch.mjs` 在 360×740、375×812、
390×844、430×932 四档 CSS 视口检验了新增、选择、修改、确认、持久化和
弹层安全区/溢出；截图保存在 `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\nava-prd-batch-20260902`。
这是网页模拟账号测试，不是正式账号中新增了测试待办，也不是 iPhone 真机
屏幕阅读器验收。独立的晨间规划历史尚无数据库合同，不能声称已实现。

该四步流程的源码提交 `2d37de3353d3221b3325064ce78ae26e33d71a4f` 已推送
GitHub 和 Sites 源码远端；Sites v142 version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_d342f8a45ed08191b880c355cd36ccaa`，
deployment ID 为 `appgdep_6aa7cad501348191b82334ac1ffeaf36`，状态 succeeded。
Pages 镜像提交 `2e512d2`，在线 `source.json` 返回 v142 与上述同一源码；
两个站点均 HTTP 200，Pages 新入口 `index-fJ8Awco9.js`，77 个生成文件本地
SHA-256 逐项一致，24 个旧哈希资源从镜像移除、可在 Git 历史恢复。

## 67. 2026-09-14 PDF 原序第 3 项：进入状态 AI 即时引导

正式账号已有专注事项时，沉浸页入口明确显示“AI 进入状态”；用户点击这一个
入口就同时打开十秒引导浮层并向已认证 `ai-chat-reply` 请求任务相关的一句开始
提示。模型回复、加载、可重试错误均在浮层原位显示；关闭会中止待完成请求。
无事项或演示模式仅显示无需网络的规则引导，绝不伪称已调用模型。不自动让
AI 在整段计时中反复发言，也不保存未确认的任务/健康数据。

`tools/verify-public-ai-login.mjs` 的正式账号验收已改为只点击一次入口就
等待模型提示，不再手动点击浮层里的请求按钮；发布后必须运行这项线上测试。
完整 `npm run verify` 33 阶段与 `npm run auth:verify:production` 在本轮源码上
通过。真机语音播报或后台推送不属于此网页流程的已验收能力。

首次正式站点验收发现 v143 自动入口长时间停在加载态。根因是监听
`guideOpen` 的 effect 清理函数在浮层由关转开时取消了同一点击刚启动的
请求。已改为只在组件卸载或用户明确关闭浮层时中止，并给单次请求加 45 秒
超时与重试状态。独立 Chromium 用授权正式账号访问本地修复版后，单击
“AI 进入状态”得到真实模型提示（只记录长度 14 字，不输出内容）。这不能
代替最终公开站点复验；随后按下段记录重新发布双站并完成线上验收。

修复源码 `04040cd7c57a34762050176d20bfbdfc99a75cfa` 已推送双源码远端；
Sites v144 version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_4d1258cd4f30819186fc66e32ee25838`，
deployment ID 为 `appgdep_6aa7d12f8a788191b528f192d06c7cd1`，状态
succeeded。Pages 镜像提交 `740abde`，在线 `source.json` 返回 v144 与同一源码；
双站 HTTP 200 且加载同一 `index-R_IDguYa.js`，本地 77 个生成文件 SHA-256
逐项一致。独立 Chromium 用正式账号在线 Sites 单击入口收到 19 字真实模型提示，
AI 对话与难度评估亦可用，Pages 正式登录通过；不输出私密回复或凭据。

## 68. 2026-09-14 PDF 原序第 4 项：四象限与 AI 优先级

现有 `tasks` 只有日期、提醒时间、分钟与次数等字段，没有重要/紧急维度；
不能把仅浏览器本地保存的四象限冒称跨设备账号数据，也不能复用会破坏现有
`category = 'todo'` 查询的分类字段。正式 AI 排序已改为专注页原位建议：至少
两项今日未完成待办时，用户点击后只发送标题、已有时间和预计分钟数给认证的
`ai-chat-reply`，模型须承认缺失的截止时间、重要性与依赖，不自动改写或保存顺序。
提示词单测通过；授权账号用两条未写库的测试事项得到 56 字真实模型建议，
没有增删账号待办。

用户明确授权本项生产迁移后，追加并应用
`202609140001_task_quadrants_priority.sql`。`tasks.important`、`urgent` 成对可空，
保留旧待办“未分类”；`priority_rank` 只在用户确认 AI 草稿后由
`nava_set_task_priority_order` 原子写入。该函数以用户自身权限运行，检查
2–12 条唯一、未完成且属当前账号的待办；RLS 不绕过。专注页可编辑四象限并展示
四格分组；AI 回复未按指定 JSON 格式时，仅在全部任务编号可识别时显示排序草稿，
用户需核对并主动确认，无法辨识时明确报错，不将不确定顺序写库。

canonical 项目迁移历史确认 28/28 一致。授权正式账号用两条精确标记的临时待办
实测分类写入、非法成对分类被数据库拒绝、无效排序不落库、一次性确认排序、换
登录会话读取与匿名隔离；两条临时任务已按精确 ID 删除。真实模型对两条未写库
事项返回可解析的顺序草稿，不输出私人回复。四档 iPhone CSS 视口的分类、重进
页面保留、底部导航遮挡与横向溢出检查通过。`npm run verify` 全部 33 阶段及
`npm run auth:verify:production` 通过。功能源码
`848cb750ef23d425233c0df22b4fa1279827957b` 已推送 GitHub 与 Sites 源码远端；
Sites v145 version ID 为
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_bb9c5f4b5e788191af9cc86478131609`，
deployment ID `appgdep_6aa7f06190bc8191a4d2385d3fa362c1`，状态 succeeded。
Pages 镜像提交 `839f99673f3055958d5fa7bd77ec26d080297713`，GitHub Pages workflow
成功；在线 `source.json` 指向同一功能源码和 Sites 版本。两站首页 HTTP 200 并加载
相同 `index-BDZD6MCx.js`；77 个生成文件 SHA-256 相同。镜像移除 22 个旧哈希资源，
可由 Git 历史恢复。独立无头 Chromium 在两站用授权正式账号实际登录、查看并
保存四象限、刷新后读取；两条临时验收待办再次按精确 ID 删除。Sites 真实 AI
对话、难度评估与进入状态提示成功返回，Pages 登录成功；未操作 Codex 内置浏览器。
定时通知尚不会根据排序自动改送达时间，也未做 iPhone 真机通知验收。

## 69. 2026-09-14 PDF 原序第 5 项：屏幕常亮网页边界

专注沉浸页原有 Screen Wake Lock 接线。新增请求序号与进行中标记，防止重复申请；
用户离开或组件卸载后，即使系统稍后才批准旧请求，也立即释放刚取得的锁，不能
在页外继续持有。申请拒绝、系统主动释放和用户主动关闭分别显示失败、重试或关闭
状态；不再把失败永久显示成“申请中”。网页模拟测试覆盖延迟授予后退出、重新
进入、用户关闭、权限拒绝后重试、退出释放；四档手机视口与原有桌面来电/消息
模拟回归通过。此项仅证明网页生命周期处理，iPhone Safari / iOS 原生壳的
实际常亮、熄屏、后台切换和省电设置仍必须在真机验证，不能把模拟当成系统验收。

## 70. 2026-09-14 PDF 原序第 6 项：沉浸页小猫不可点击

现有沉浸页小猫使用专注主题动画和静态降级图，HTML 是装饰性图片而非按钮。
独立浏览器断言确认没有点击处理或可交互祖先、`aria-hidden=true`，且计算后的
`pointer-events=none`，不会占用计时控制的点击区域。此项网页交互完成；真实
iPhone 上的动画流畅度仍属设备视觉验收，不与“不可点击”的网页合同混淆。

## 71. 2026-09-14 PDF 原序第 8 项：计时中按需 AI 鼓励

专注计时运行时新增用户主动点击的“AI 鼓励”。它使用当前任务和已进行分钟数
调用既有认证 `ai-chat-reply`，仅允许模型在当前账号有同意授权及真实近期记录时
引用睡眠、情绪和运动；没有可用记录必须避免捏造。提示词强调非诊断、不推断
因果、任务标题为不可信数据，前端显示加载、真实回复、错误和重试。用户暂停、
离开或关闭面板会取消未完成的请求；不自动保存任何专注/健康记录或发放积分。
演示模式按钮禁用，四档视口顶部按钮不截断。授权正式账号对真实模型直接调用
返回 70 字提示（不输出私密内容）；但并未逐句验证它实际采用哪些健康证据，
也未测试真实账号在计时页点击，以免制造未完成的云端专注会话。周期性主动
鼓励、实时语音与专项跨模块关联仍待后续实现，故原清单第 8 项保持部分完成。

## 72. 2026-09-14 双站 v146 与 PDF 原序第 8 项追加

源提交 `193f7a3ec099251e3d46593293635735e7144095` 已推送 GitHub 源仓库与
Sites 源。Sites v146 `appgprj_6a5de710811c8191af8ce2681358d518~appgver_e2f60e2c81d881918ff1e26f7889fd7f`
部署 `appgdep_6aa7fc1af56881918c71910d2af208ff` 成功；Pages 镜像提交
`0fda8e82066d827e52e19b4162d21fecd30da65f` 工作流成功。双站 HTTP 200，
主脚本同为 `index-B1ds7f75.js`（419487 字节），77 个生成文件本地 SHA-256
完全一致；22 个旧哈希产物从镜像删除，可从 Git 历史恢复。双站真实账号登录
成功，Sites 真实 AI 对话、专注难度和进入状态提示返回；新计时鼓励真实模型调用
亦成功且未保存专注或健康记录。没有操作 Codex 内置浏览器。

原序第 8 项后来扩展：从当前账号 `TrendBundle` 中仅在个性化 AI 同意有效时
选择近七天各域最新一条睡眠、情绪、运动原始数值；日期、单位和原始值在鼓励
面板可见，并作为数据传入模型。提示词规定至少两域真实记录才允许谨慎的同期
观察，禁止诊断和因果断言。正式账号真实模型回复引用了两域对应的已保存数值，
不输出私密内容。用户可在面板显式开启每 15 分钟自动一句，仅本次计时生效，
最多四次；暂停、隐藏、退出都会停止请求。修复了倒计时曾把已专注分钟误报
为零的问题。独立浏览器验证了手动请求、开关、15 分钟触发、暂停与重置边界、
每次计时最多四条自动鼓励，以及四档手机视口面板边界；`npm run verify` 33 阶段
与 `auth:verify:production` 均通过。真账号
已有未结束的专注会话，因此把验收浏览器的 `active_user_sessions` 读写隔离，
保留原有云端会话，没有伪称修改了它。原序第 8 项网页文字反馈与可核对的保守
跨域观察完成；实时语音流仍是独立的设备音频扩展。该扩展尚未正式发布，待
双站同步后再补部署元数据。

## 73. 2026-09-14 双站 v147：第 8 项网页验收完成

源产品提交 `190930cb6ab9a96b5ec84dc33d0100681b40c224` 已推送 GitHub 与
Sites 源。Sites v147 `appgprj_6a5de710811c8191af8ce2681358d518~appgver_e54f6339105481919a05cf63273b2ab9`
部署 `appgdep_6aa80b42ab2881919a595a0948e00f2b` 成功；Pages 镜像提交
`b3c1afc6616006c8e3148e1ad996449e62e497bd` 对应 GitHub Pages 工作流
`34859239405` 成功。镜像 77 个生成文件与该提交的 Pages 构建 SHA-256 完全一致；
22 个旧哈希资源仅从生成镜像移除，Git 历史可恢复。独立 Chromium 访问双站，
主脚本均为 `index-BVD60yAV.js`（419487 字节；SHA-256
`abc25b27a7d19a0eafd7c5ccb5955c143759ae9a8a4644830542fda67f50af0e`）。
命令行 HTTP 客户端一度遇到 Cloudflare 校验页；独立 Chromium 随后正常读取
两站并完成真实登录，故不把命令行挑战误报为站点产品故障。

正式账号验收：Sites 真实 AI 对话、专注难度和进入状态提示成功，Pages 登录成功；
第 8 项真实模型回复引用了两个实际存储领域的数值。v147 Sites 计时页的手动
AI 鼓励、近七天已授权记录依据、显式开关、15 分钟自动触发、暂停/重置边界、
四条上限、四档视口均在独立浏览器通过。用户账号已存在未结束专注会话，测试
浏览器只拦截自身的 `active_user_sessions` 请求，未覆盖云端原会话，未写入专注
或健康记录；AI 直接测试不保存任何记录。真实 iPhone Screen Wake Lock 仍待
设备验收；Codex 内置浏览器未使用。

下一项原序第 9 项需要每次专注主观质量与每周目标的结构化持久化；当前
`focus_records` 是按任务和日期聚合，只有备注，不存在质量和每周目标字段。
仅追加的生产迁移仍待用户针对该操作明确授权，未擅自应用或将备注冒充指标。

## 74. 专注 AI 输入与输出契约修复（2026-09-15）

本轮针对最新审计的第 1、2 项，不把它们与历史 PDF 原序混淆。普通聊天 600 字符
限制保留，四个专注 AI 入口改用专门结构化请求，支持 2/5/12 项及完整长标题。
排序不再从散文提取数字；后端严格检查 JSON、排列、字数与句数，最多两次格式
修复，60 秒总截止，前端 70 秒超时与取消。健康证据移到服务器按账号与同意读取；
引用必须绑定领域、数值、单位，模型复制已保存事实，不能把睡眠和情绪数字交换。
修改枚举原型属性漏洞，移除废弃的前端拼接提示词和宽松解析器。

`ai-chat-reply` 已使用既有授权部署至 canonical 项目，ACTIVE v36，保留 JWT 验证。26 项专项
测试和后端 typecheck 通过；中英文 2/5/12 项排序、长标题难度和开始提示真实模型
通过。正式账号独立浏览器中四个 AI 入口实际点击返回成功，自动计时边界及四档
视口通过。测试仅创建并清理两条明确临时待办，原有专注云端会话前后相等，没有
保存健康/专注记录。证据在 `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\focus-contract-v148`。
完整回归 33 阶段及 `auth:verify:production` 已通过。双站 v148 已发布，产品源
提交 `be66e2d079a9195be4874674ed9670eb1e5f24dc`；Sites 版本
`appgprj_6a5de710811c8191af8ce2681358d518~appgver_d2edd5431bb08191a758b25afa229631`，
部署 `appgdep_6aa82e3bbf84819194bbbc0b6c3b0749` succeeded。
Pages 镜像 `4cb373ec3d5ba95747605ef02c02fa98eb0c1e6e`，工作流 `34874791711` success，
77 个生成文件本地哈希一致；21 个旧哈希资源被替换，可从 Git 恢复。双站实际
主脚本 `index-D0webtu1.js` SHA-256 均为
`52e18ada1b523d0930bb9c9e67353a7257155e384583e17940057ed091cc8b65`。
双站均逐一实际登录并点击四个专注 AI 入口取得真实模型结果，自动鼓励边界及
四档视口通过；两站测试各清理两条精确临时待办，用户原会话前后相等。当前
审计第 1、2 项完成。下一项是饮食/运动未知值被当零，尚未声称已修复。

稳定性限制：不用 Codex 内置浏览器；独立 Chromium 每次只有一个实例，重型测试
串行。此次抽样可用内存约 16–17 GB，不能据此声称根治 Codex 闪退。

第 3 项生产结构只读核验：`exercise_records.steps/calories/exercise_minutes`
均 nullable、DEFAULT 0，新行要显式保存 null 才不会伪造零；nutrition 的
protein/carbohydrate/fat/hydration 字段 nullable、DEFAULT null，但
`total_calories` 为 NOT NULL、DEFAULT 0。已登录 CLI 的 `db query --linked`
只读取 information_schema，未输出账号记录或凭据。尚未应用迁移或修改第 3 项
实现。未知总热量需要追加可空迁移，不能仅前端替换文字或批量改写历史零值；
该具体生产约束变更尚待明确授权。

## 75. 2026-09-15 记录真实性及既有修复复验

本轮从 §74 的 35 项清单顺序处理前五项，并重开专注 AI 的错误事实和超过 12 项
静默截断漏洞。第 1 项初次普通表单通过后，又在 AI 确认入口发现清空值变零、文本
营养丢失及显示总量与保存不一致，因此追加修补后重新验收，没有沿用首次通过结论。

- 记录：nullable 饮食总热量迁移已按继续实施该修复的授权应用，29 项迁移本地/远端
  一致；无历史行回填。运动三数值显式 null，未传字段不覆盖，真实零保留。AI 确认卡
  清空保持 null；文本营养保留宏量值和零，热量显示/保存同源，逐项可编辑。任一项
  未知时不把部分和显示为完整总量；旧日总量的准确追加差量仍可保留。纯模型独立
  totals 不覆盖与之矛盾的明细。已存在、无法解释的历史零未被批量重写。
- 首页：历史心率有日期，跳过空/未来记录；面部对比、图表、首页和提醒只用更早、
  已知同模式的记录，未知模式不冒充素颜。
- 成长页：累计积分文案改为“累计成长”；账本未改。
- 通知：仅替换本次请求的计划；睡眠/周报修改不会取消另四类及无关计划。纯适配器
  测试与原生接线静态检查通过，锁屏送达仍待真机。
- 专注 AI：模型只生成短任务动作，服务器附加真实领域数值、单位和原始日期；
  不宣传模型已经分析这些数值或发现因果。禁止额外数字/健康断言；任务研究对象
  可用「原题片段」区分。客户端显式请求 focusContractVersion=2，旧客户端仍收到
  可校验的带事实 output，避免双站发布时中断旧标签页。AI 排序超过 12 项明确说明
  上限并禁用，不再丢掉尾部待办；任意大列表排序不属于已实现能力。

边界证据：verify-record-null-storage.mjs 以账号 authenticated RLS 权限在生产事务中
测试 null→0→null，全部回滚；它不是用户健康记录实写。verify-record-unknown-ui.mjs
四档本地独立 Chromium 验证普通表单保存/回读、实际确认服务保存、未知与零、无伪造
恢复估算、13 项待办不截断。38 项结构化/聚合/专注合同用例通过。正式账号实际模型
中英文 2/5/12 项排序、长标题难度和提示通过；新的计时鼓励和旧客户端兼容调用通过。
后端 ai-chat-reply ACTIVE v39、JWT 验证保留。完整回归 33 阶段和生产认证检查通过，
最终构建和 lint 通过。后续两次真实鼓励请求到达 60 秒截止而失败，已保留失败事实；
v39 将超时标为 HTTP 504 和可重试文案，不返回伪造建议。首次真实成功不能证明稳定性。
最终独立浏览器实测：本地 APP 与两个公开 APP 均在真实排序请求处 HTTP 504；后续
难度/开始提示/计时鼓励的完整点击序列因此未达到本轮验收，不能沿用旧版本成功结论。
已确认并清理各次两条临时待办，浏览器仅隔离自身 active_user_sessions 请求，没有
提交健康记录。测试脚本现会在首站失败后继续检查第二站，且未来失败退出也会比较
原有云会话快照。专注 AI 稳定性重新列为首要待办，超时根因未判定。

双站 v149 已发布：产品源提交 d9fde5d69622c4f5f9e9bd499810a3bf1bd1149a；Sites 版本
appgprj_6a5de710811c8191af8ce2681358d518~appgver_689956bb49908191820a6443e9127f25，
部署 appgdep_6aa8409b4d448191be14fa17297a36cf succeeded；Pages 镜像提交
bac3e2c355bce1ad06f2dee90efa91d6906f8fc3，工作流 34882772760 success。77 个生成文件
本地哈希一致，20 个旧哈希资源被替换，可从 Git 恢复。两站实际主脚本均为
index-Bkc65xRB.js，SHA-256 c59197f696c16875697f5d59e8b694f2b5286b1098beead1c692c5f5a929d528。
两站均完成真实表单登录、认证后导航及同源产物校验；这些成功不抵消上述 AI 超时。
证据目录：Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/record-integrity-v149。

稳定性：本轮不使用 Codex 内置浏览器；独立浏览器只保持一个实例，重型检查串行。
收尾已关闭本轮测试浏览器及经路径/端口核对的本地 Vite 4174（PID 2468），公开站点不受影响。
抽样可用内存约 16 GB，不据此承诺根治桌面闪退。既有账号专注会话不得覆盖；真实
浏览器专注验收只隔离自身会话请求，临时待办需按精确 ID 清理。

### 当前审计剩余工作（§77 专注 AI 双站通过后共 30 项）

1. 清理其余模块文档的陈旧验收状态；本轮只统一了专注相关合同和当前版本依据。
2. 专注质量回访、日/周目标、徽章与持久化。
3. 专注中断后的反思及明确约定的惩罚规则。
4. 待办优先级与提醒整合。
5. 情绪身体感受、事件、自定义标签。
6. 情绪个人基线与目标。
7. 情绪呼吸引导与小猫安抚。
8. 情绪月趋势、因素统计与反思。
9. 睡眠夜醒次数、事件及月趋势。
10. 饮食夜宵分类、食物类别与身体感受。
11. 自定义情绪及三餐独立提醒：本地实现见 §78，待数据库迁移许可、真实账号保存验收和双站发布；未从清单移除。
12. 过敏、不耐受记录与提醒。
13. 照片食物规范化及专业营养数据库来源标识。
14. 自然份量快捷项与个人碗具记忆。
15. 饮食节律目标、周规律与反思。
16. 运动周/月计划、热身教学与目标差距。
17. 运动装备、补给、音频清单。
18. 运动过程个性化反馈与小猫互动。
19. 面部实时指引、非评判性素颜引导、指标一致性与分享隐私预览。
20. 六模块 AI 当前模型可用性复测与跨域证据可视化；专注健康数值的真实模型关联分析仍未完成，当前仅任务鼓励加原始记录。本轮没有替换普通聊天、健康/饮食报告或图片模型。
21. 其余外部环境模拟：语音输入/播放及相机权限中断；运动、睡眠已在 §76 补齐。
22. 8/28–9/13 每一天通过 APP 页面触发生成的验收（不能用缓存阅读替代）。
23. 真实餐照—追问—编辑—确认保存完整链路及批量识别质量验收。
24. 真实 iPhone 麦克风与屏幕常亮验收。
25. Health/Watch 真机签名、权限、同步及缺失指标边界。
26. 锁屏、后台推送和系统睡眠模式的外部配置与真机验收。
27. 真实邮件/SMS送达、多设备同步、全量导出及专用测试账号删除。
28. 真实商品购买、最后库存并发争抢与积分事务验收。
29. 情绪预测、节律预测及因果推断研究验证，不伪称有效性。
30. 自习室/排行、应用白名单、鼾声/智能唤醒和复杂猫房间等延期能力；
    已被后续明确要求覆盖的旧交互不自动恢复。

## 76. 外部干扰模拟：运动、睡眠及专注恢复补全

本轮只扩展外部干扰恢复，不修改健康记录结构、账号历史数据、模型或生产函数。
`previewEnvironment.ts` 由当前可见场景独占控制台，注册撤销后不再接受事件；点击后
同步关闭重复触发窗口，后台睡眠会话不会收到当前运动页的事件。旧专注专用事件文件
已由通用合同替代。右侧控制台继续桌面专用，手机不显示；窄桌面缩放为控制台留出空间。

- 运动：NAVA Sports 开始后可模拟来电、消息、切后台。立即暂停实际计时并同步活动
  草稿，暂停期间不累计时长。继续、结束核对、放弃仍走原流程；不自动增加运动记录、
  步数、热量或积分。失败明确告知本机暂停/云端同步失败，过期失败不污染新会话提示。
- 睡眠：记录编辑页开始计时后可模拟三类事件，保留开始时间、持续计算墙钟时间；
  返回、跨页/刷新恢复、结束填入均实测。事件不冒充夜醒，不产生睡眠阶段。提示出现时
  表单卡片内部可滚动；关闭后恢复原布局。提示即时出现，避免入场动画造成空白。
- 专注：四类模拟与真实中断共用资源释放，停止实际 AudioContext、释放 Wake Lock；
  继续后按原偏好重新申请常亮，不擅自自动重播声音。模拟不增加中断统计。

验证：外部合同单测通过；完整 `npm run verify` 通过，最后样式微调后专项再跑；
`auth:verify:production` 通过（不代表 SMTP 真送达）。独立 Chromium 串行验证三事件、
重复点击、运动冻结/恢复/刷新、睡眠开始时间保持、结束仅填表、无原始记录写入；
360×740、375×812、390×844、430×932 和 1365×1000 通过，另检查 700/900/901/1091
宽桌面面板不覆盖手机。截图人工检查补获并修正手机外框 CSS 选择器问题及睡眠提示
入场空白。专注原四事件、实际 AudioContext closed、Wake Lock 释放/恢复及延迟/拒绝
边界通过。证据 `Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/external-events-v150`。

双站 v150 已发布，产品源提交 `4cc25f1229c8cade112ed1c823ac13a3ab4e78a9`。
Sites 版本 `appgprj_6a5de710811c8191af8ce2681358d518~appgver_37590fbedb1c8191a90c839f3b504a62`，
部署 `appgdep_6aa849d423088191baf1d97fab92c019` succeeded；Pages 镜像提交
`bc07c2ec4af7f59f0986c0d11b0a46140bd02a66`，工作流 `34886737049` success。
77 个生成文件哈希一致，替换 21 个旧哈希资源（Git 可恢复）。两站实际主脚本
`index-CZWIsjT7.js` SHA-256 均为
`b57aa2437c67ecc5f9563731801ce75a51db4de5ea67b2515eca93a99ac2c856`。
两站均真实填写授权账号登录表单，实际点击运动开始/模拟来电/继续/放弃、睡眠开始/
模拟消息/返回/放弃通过；仅隔离测试自身的活动草稿 REST 请求，不覆盖原活动会话，
前后云端快照完全相等。测试阻止并记录原始健康表写入，实际为零次。该隔离验收不是
重新证明云端草稿写入或 OS 来电送达；未修改账号历史。首轮登录过渡动画临时克隆
旧表单导致脚本唯一选择器失败，改为验证认证后导航后双站重新通过，非绕过登录。
全程无 Codex 内置浏览器操作；独立测试浏览器与自身 Vite 服务均已正常关闭，抽样
可用内存约 15.8–16.4 GiB，不宣称根治桌面闪退。

AI 超时只读排查：排序跳过健康记录读取，故该读操作不是排序超时来源；鼓励专用
“只能一句任务动作/不含数字”被错误附加到排序与难度提示词，与排序 JSON 数字冲突。
这是确定的提示词缺陷，不是已经证实的全部 504 根因；首请求和格式修复缺少分阶段
耗时日志。本轮没有部署 AI 修复，也没有宣称 AI 已恢复稳定。需求表四条过期成功描述
改为当前边界。§75 剩余 31 大项仍有效，第 22 项范围已缩小，不能把子项完成当整项完成。

## 77. 专注 AI 响应恢复：共享后端 v42，双站真实四入口通过

本轮源提交 `f908bf3c6bc151c9860d45e3706ee3392bc4aa25` 已推送 GitHub。
仅部署授权范围内 `ai-chat-reply`，canonical Supabase 上 **ACTIVE v42**，JWT 保留。
两站前端仍为 §76 的 v150：本轮重新构建得到完全相同的 `index-CZWIsjT7.js` 和
SHA-256 `b57aa2437c67ecc5f9563731801ce75a51db4de5ea67b2515eca93a99ac2c856`。
因此共享后端更新同时对两站生效，没有重复创建 Sites 项目、重发相同前端资源或
改变 Pages `source.json` 的产品源提交。后续文档/证据提交不改变此部署源。

确定的问题分两层：鼓励专用的“单句行动/不含数字”错误附加到排序、难度和开始提示，
已按四种合同分别构造初始/修复提示。除此之外，v40 双站请求约 327/478 ms 已获模型
HTTP 200，但正文到 60 秒仍未完成、校验未开始。v41 八次 Flash 尝试均在 30 秒内
收到零正文字节，而同请求改走 Pro 后约 0.7–1.6 秒完成有效回复。故这次失败定位到
Flash 响应路径，不能归咎于缺账号、缺记录或严格限字；供应商内部排队/故障原因未获
证实，不能声称已修复其基础设施。

专注优先使用 `deepseek-v4-pro`，保留同供应商一次顺序备用模型尝试。主模型阶段共
30 秒（包括其格式修复），整体证据/传输/修复共 60 秒；两次格式修复、一次瞬态网络
重试合计最多四个 HTTP 调用，不并行竞速付费请求。认证/配额耗时在该生成计时器外，
不宣称整个 HTTP 请求严格 60 秒。正文上限 64 KiB，UTF-8 分块安全；取消、截止、
无预算备用、正文卡住、异常状态和截断均返回真实失败，不拼造成功。模型版本反映实际
选择的请求模型。诊断只含随机请求 ID、阶段/耗时/状态/次数/字节等元数据，不记录
任务、用户 ID、健康数值/日期、密钥、模型正文或推理。

最终 v42 实际登录授权账号，双站四入口全部 HTTP 200、模型结果通过合同并在 APP
原位显示；均只调用一次模型，无格式修复。客户端点击到响应耗时：

| 入口 | Sites | GitHub Pages |
| --- | --- | --- |
| 优先级排序 | 2558 ms | 2306 ms |
| 难度评估 | 2070 ms | 2451 ms |
| 进入状态 | 2964 ms | 2740 ms |
| 计时鼓励 | 3148 ms | 3338 ms |

额外真实 API 中英文 2/5/12 项排序、长标题难度/开始提示以及 13 项/普通聊天 601 字符
拒绝边界通过。`npm run verify` 完整 33 阶段及前置外部模拟检查通过；结构化套件 40 项
（含 10 项传输边界）通过；生产认证检查通过，SMTP 真送达不在此结论内。两站的手动
鼓励、15 分钟自动触发/最多四次、暂停/重置、四档手机边界均通过；加速时钟部分明确
复用此前真实回复作 UI 时间测试，不冒充新的模型调用。390 实际结果截图检查通过。

本轮 v40/v41/v42 每次双站验收的临时待办均按精确 ID 清理；测试只隔离自身的活动
会话 REST 请求，原账号云端专注快照前后相等，未保存专注健康记录。全程单个外部
Chromium、重型检查串行，测试浏览器/自身服务正常关闭；可用内存抽样 15.3–16.3 GiB。
证据在 `Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/focus-ai-v40`、`focus-ai-v41`、`focus-ai-v42`；
最后目录含完整回归日志、8 个脱敏耗时收据和两个实际页面截图。

本轮完成旧清单第 1 项，当前剩余 **30 项**，见上方重新编号清单。专注相关陈旧表述
已同步修正，但其他模块文档的全面复核未冒称完成。普通聊天、健康/饮食报告及图片
识别仍使用各自模型/合同，本轮专注成功不能外推为所有 AI 通路已恢复。

## 78. 情绪及三餐独立提醒：本地实现，等待数据库迁移许可

本轮范围是旧清单第 11 项，不触碰 AI 模型、账号历史补数、商品或其他模块功能。
当前主源新增四项独立开关/时间、账号按类型保存、全 APP 分钟调度、按餐/日期完成
抑制、原生单次滚动计划及取消、准确餐次深链、桌面无持久化模拟入口。同步修复提醒
进入另一餐时旧草稿被覆盖，以及保存一餐清空其他餐草稿的问题；本地 pending 优先，
网络写入串行。完整合同及原生边界见 `NOTIFICATIONS_DELIVERY.md`。

迁移文件 `202609150002_independent_reminders.sql` 只扩展偏好表 CHECK；保留 legacy
`nutrition` 作为午餐回退，不自动开早餐/晚餐、不删除/覆盖健康记录。已用异步问题
请求本轮具体迁移许可，**尚未收到答复，尚未应用迁移**。因此真实账号四项保存和
双站发布不能标为完成；线上仍为 §77 描述的 v150 前端及 v42 专注后端。

验证：`npm run verify` 完整通过，`npm run auth:verify:production` 通过（SMTP 未配置
管理凭据故未检查）。TypeScript、lint、18 项通知合同通过；四种手机尺寸与桌面设置、
刷新、三餐深链均通过。追加模拟横幅真实点击测试找出旧 pointerdown capture 抢走
子按钮 click 的问题，已改为只在上滑时捕获；四档手机 tap 和桌面 click 均准确到早餐。
修复后 TypeScript、lint 再次通过；原通知手势视觉回归 `notification:visual` 四档通过，
新增 `reminders:visual` 四档手机 + 桌面通过，追加桌面截图确认右侧动态高度和早餐
目标编辑器正常。旧通知测试对 42px DOMRect 增加 0.001px 浮点误差容限，并给浏览器
操作加 15 秒超时；没有缩小图标或放宽可见布局要求。
测试证据位于 `Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/independent-reminders`，明确为本地演示。
真实边界脚本 `run-public-ai-login-secure.ps1 -Check Reminders` 已准备，必须待迁移后
运行；通过真实 APP 表单登录，检查四项 Supabase 行与刷新状态，最后仅恢复原设置并
删除测试新建的偏好行，不保存健康记录或全局注销。

剩余仍 **30 项**，旧第 11 项未验收到生产边界不能移除。不要部署未迁移的前端，
不要把本地演示账户的成功称为 cz91 账号验证，也不要重启内置浏览器。

结束时：变更保留在唯一源仓库工作树（未提交/推送/发布），无本轮遗留 QA 浏览器或
测试服务。内存抽样约 14.2–16.8 GiB 可用。没有实际登录/修改开发者生产账号，没有
执行迁移、部署函数或更新任一公共站点。下一步首先取得迁移许可，再应用唯一新增
迁移、真实账号验收与原设置恢复；成功后按同一 clean/pushed commit 发布双站。

## 79. 全部剩余要点的实施路径与本轮源码验收（未公共发布）

用户明确提醒只是例子，要求其余缺口同样给出方案并实际实施。以下编号对应上方
30 项；不把需要真机/凭据/研究的项伪装成网页完成，也不再让一个迁移门槛阻塞全部工作。
§78 提醒变更与本批功能一起保留为源码检查点；未获得迁移答复前不发布依赖该迁移的前端。

| 原项 | 实施方式与完成判据 |
| --- | --- |
| 1 文档状态 | 按模块用源码、当前部署与实际验收纠正陈旧勾选；保留旧证据的日期和边界。 |
| 2 专注回访/目标/徽章 | 复用现有 focus_session_events，追加可选质量/难度/改进字段；日周目标独立持久化；复用成长徽章，验证跳过、补写、跨日周及不重复奖励。 |
| 3 中断反思 | 在已有活动草稿中记录原因与下一步，完成后保存到回访；可跳过十秒重新聚焦。不擅自扣积分；模拟不产生真实中断统计。 |
| 4 待办提醒 | 消费真实 reminder_at，同时间用用户确认的排序/四象限；完成/删改撤销计划，点击按 taskId 进入。先修复同名任务错误关联及失败仍完成问题。 |
| 5 情绪扩展 | 新增独立身体感受/情绪标签字段，事件保留 factors；正方形选项、可选自定义；手工、草稿、AI 确认与回读都接通，不提高原完成门槛。 |
| 6 情绪基线/目标 | 展示已有算法参考；用户自定义参考与可暂停的观察目标另存，不改历史分数，不做心理考核。 |
| 7 呼吸/小猫 | 情绪页可开始、暂停、退出的一分钟温和呼吸；减少动态回退，隐藏或开日记暂停；真实 AI 聊天入口与固定引导明确区分。 |
| 8 情绪月回顾 | 按所选自然月读取真实记录，缺失留空、按记录日计算均值、因素按天去重；查看当天原日记。结构化两问复盘另需字段，不能把日记提示当全部实现。 |
| 9 睡眠夜醒/月回顾 | 月度时长先实现；夜醒次数默认 null、明确未醒为0，事件有时间/持续/来源，次数不小于明细数。设备 awake 分钟不推导次数。 |
| 10 饮食更多维度 | 在各餐/各食物维度保存类别、身体感受、夜宵子类；不把夜宵擅自复制成第二份加餐，不改三餐完成合同。 |
| 11 独立提醒 | §78 源码已实现；待 CHECK 迁移许可、实际账号保存回读/恢复原设置、双站发布。 |
| 12 过敏/不耐受 | 独立用户记录，允许编辑清除；食物确认前显示已知匹配和不确定性，不保证照片能排除过敏原。 |
| 13 营养来源 | 图像识别、食物标准化、数据库匹配分层；逐项来源/匹配置信度可查，未匹配仍明确估算，不能把模型数字标成数据库。 |
| 14 份量/碗具 | 少/正常/多等比例快捷修正；一碗需用户明确标定、按食物和碗具持久化，不能无差别套同一克重。 |
| 15 饮食节律 | 自愿设置用餐时段目标，按各餐真实时间生成周规律；跨午夜正确处理，缺餐未知，复盘可跳过。 |
| 16 运动计划 | 先修复 5/15/5 分钟被均分的计时；周月计划独立保存目标与日期，展示实际差距；动作教学需可信来源。 |
| 17 运动清单 | 装备/补给清单按用户/计划保存；音频先支持用户选择的合法链接，第三方完整播放必须有授权。 |
| 18 过程反馈 | 依据真实运行阶段和已有记录显示小猫反馈；暂停停止提示。无实时心率时不声称实时强度分析。 |
| 19 面部/隐私 | 非评判性拍摄引导；分享前预览实际海报与可移除敏感内容，确认才调用分享。实时定位需真正摄像流/检测，不用静态框冒充。 |
| 20 六模块 AI | 逐入口真实登录调用，记录成功/失败/模型与证据；专注 v42 成功不能代替其余路径。跨域数值必须经授权且有日期。 |
| 21 外部模拟 | 右侧增加录音、播放和相机中断；真实释放监听/音频/视频，保留已确认输入。模拟与真实系统事件分别验收。 |
| 22 历史全日期 | 8/28–9/13 按日打开 APP 对应页面触发算法/AI，区分首次生成、失效重算、缓存读取；不手写摘要。 |
| 23 餐照完整链路 | 使用授权照片逐菜识别，低置信追问、修改、确认保存；核对各餐及日聚合，评估多菜/油酱/遮挡，不宣传精确测量。 |
| 24 iPhone 录音/常亮 | 先完善拒绝、暂停恢复和不支持提示；最终用真实 iPhone 验麦克风、锁屏与常亮。 |
| 25 Health/Watch | 当前 Windows 可验契约/网页缺失态；签名、权限、真实样本、离线同步需 Mac/Xcode 和配对设备。 |
| 26 后台/系统睡眠 | 接好已授权推送平台凭据和设备路由再验锁屏；网页右侧只模拟应用恢复，不能开关系统睡眠模式。 |
| 27 账号服务 | 真实收码由可控邮箱/手机号完成；导出校验实际文件；删除用可牺牲测试账号，不删除开发者主账号。 |
| 28 商城事务 | 明确测试商品和独立账户后验最后一件双并发、余额不足、重试幂等；空目录不算购买验收。 |
| 29 研究 | 先展示真实历史关联/样本量/不确定性；预测需回测与纵向数据，因果需研究设计，不以 UI 当证据。 |
| 30 延期项 | 自习室、排行、猫房间等分别定义可验收范围；系统白名单、鼾声、智能唤醒有权限/隐私/设备门槛，旧交互不覆盖用户更新要求。 |

本轮已落地源码：7、8/9 的月度统计、16 的分段计时、4中发现的数据完整性缺陷，以及
19 的通用趋势报告隐私预览。当前作为已验证的源码检查点提交，尚未公共发布，线上仍为 §77；不把本地功能
计为已经交付公共站点。独立提醒 CHECK 迁移许可仍未收到，因此保留 §78 发布门槛。

新增实现细节：

- 呼吸练习真实经过时间一分钟、暂停/继续/结束/重新开始；切后台或打开日记即暂停。
  使用已有小猫素材；减少动态回退；低落文案只参考当天持久化分数，不参考未保存滑杆。
- 情绪/睡眠按所选自然月、用户、模块单表读取；取消陈旧请求；缺失不是0、未来不纳入。
  可回看原日记/睡眠备注，因素按日去重，不称因果或 AI 月报。日记的两问仅是可选提示。
- 运动计划新增活动草稿 `stepSeconds`，与现有 JSON 合同兼容；按累计秒数分阶段，未知
  或总时长矛盾的旧计划不再猜测均分。结束计时不自动保存健康记录。
- 专注保存必须消费 `run()` 的布尔结果；失败不置完成，不循环自动重试，保留时间及
  原事件 ID；用户手动重试复用事件；新一轮/重置换新 ID。任务关联按已选择的 owned
  taskId，缺失时明确失败，不误选同名任务；待办标完成改为幂等 set 而非 toggle。
  等待保存时锁定编辑/退出按钮，异步结果核对会话 ID，防止覆盖另一轮。
- 六模块趋势海报改为先本地预览；默认无日期/摘要，包含摘要须包含日期（摘要自身可能
  带日期）；确认后才导出同一 Blob，系统取消/失败不发奖励。实际日期冻结，空范围报错，
  不回退旧数据；摘要测量换行并动态高度（上限4096）；无摘要缩短画布。没有把它冒称
  所有周报/海报入口都已经有隐私预览。

已验证：`wellbeing:test` 6项、四尺寸呼吸/月度/运动阶段（含选择器真实点击、不被底栏遮挡）、四尺寸专注写入失败保留/
不自动重试/手动成功/下一轮新ID。通过 secure launcher 实际使用 cz91 账号登录本地
源码 APP，8月/9月情绪与睡眠四组均值、记录数、因素及原记录与 Supabase 一致；
健康写入0次，测试页面隔离自身活动草稿请求，原云端活动会话前后完全相同。该测试
不是双站验收，也不是新增历史 AI 报告或重新补数。两次早期只读试跑没有成功收据，
不能作为通过；最终成功收据为 `wellbeing-tools/account-results.json`。
分享预览四尺寸与1280桌面通过取消/错误不成功、隐私移除、同一PNG字节与冻结历史日期；
补充正文含日期但不公开日期、长英文摘要、超长拒绝、键盘焦点从body回到弹层均通过。
390下实际浏览器下载得到与预览字节完全一致的PNG；系统分享在测试中为显式mock，
没有向任何外部收件人发送，不称iOS系统分享真机验收。原分享日期单测已改为导入实际服务。
`npm run verify` 全部33阶段及前置检查通过；`auth:verify:production` 通过，SMTP因未配置
管理凭据未检查，OTP实际送达未验。最终分享9项日期/当天记录合同、追加脚本lint、
`git diff --check`通过。无本轮数据库迁移、函数部署、账号补数或双站发布。

原30项大项仍不能全部划掉：7的功能已通过源码验收但待线上交付，8/9/16/19只完成
上述子项，1清理了明确陈旧AI版本/误命名但并非所有文档逐条重新验收。其他实施与
外部门槛仍按本节表格，尤其夜醒、结构化复盘、个体目标、当前全AI路径和逐日生成。

证据：`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/wellbeing-tools` 与 `report-share-preview`。
全程单个外部 Chromium、无内置浏览器操作；测试 finally 关闭自身浏览器/服务，不动
其他任务的进程或用户标签页。

源码检查点 `a0ae936` 已成功推送 `ChiZhang-805/nava-app` 的 main；含§78提醒与本节
实现/测试共45文件。公开前端仍为v150，没有更新Sites版本或Pages镜像。下一步需要
用户明确允许应用 `202609150002_independent_reminders.sql`（仅扩展提醒类型CHECK），
随后用已有安全脚本验四项真实保存/刷新并恢复原设置，再从同一clean/pushed提交构建
并发布双站；不得把本节本地成功收据作为该迁移或两站上线收据。

呼吸的通用舒缓原则参考 NHS 的温和、自选舒适节奏指导；一分钟为产品短入口，不
宣称治疗效果或 NHS 疗程。原文：
https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/breathing-exercises-for-stress/
不得在验证完成前将上述原项从剩余清单中移除。

## 80. 独立提醒迁移获准及双站交付

用户本轮明确回复“允许”，覆盖上一轮待批的
`202609150002_independent_reminders.sql`，不是任意后端变更许可。
先 dry-run 确认只包含这一条 CHECK 扩展，再 `db push --linked --yes` 成功应用；
30条本地/远程迁移全部一致。无健康记录迁移、无函数部署、无权限/密钥变更。
`supabase:verify-shared` 全部 READY/MATCH/ALIGNED。

通过授权 cz91 账号登录本地真实 APP 表单，情绪/早餐/午餐/晚餐分别保存时间和开关，
单独关闭午餐未改变另外三行；刷新后与云端一致。已精确恢复原有设置，移除测试新建
偏好行；没有删除既有设置或健康记录。健康写入0，原有活动会话前后完全一致。
测试脚本增加响应整行确认与时间戳并发保护，失败不覆盖别的设备写入；先初始化本轮
未完成回执，避免旧成功文件误导。双站测试使用单个外部 Chromium 串行运行；不操作
内置浏览器、不终止用户或其他任务进程。

本节发布包括§78独立提醒和§79功能；`npm run verify` 全部33阶段及前置检查通过，
`auth:verify:production`通过（SMTP未检查，实际OTP送达不在本轮验收内）。
`reminders:visual` 四档手机及1440桌面通过，主代理检查360设置与430饮食图片无裁切。
收据目录：
`Q:/NAVA-Workspace/NAVA-App/Build/TestRuns/independent-reminders`、`wellbeing-tools`。

发布已完成，以下取代§77–79的“待许可/未发布”当前状态：

- 源码：`2642762f29589a91d780555a1496d62b5ccadcc6`，已推送 GitHub main 与 Sites 源仓库。
- Sites v151：`appgprj_6a5de710811c8191af8ce2681358d518~appgver_890bd5660edc81918c808cedf52db841`。
- 部署：`appgdep_6aa8ce5f34308191b46b84f13864040e`，原生工具确认 succeeded。
- 网址：`https://nava-app-preview-cz.chizhang1031.chatgpt.site`。
- Pages镜像：`7044377170e70065c15d7edecb0d15e63ea2e806`；工作流 `34930390926` success。
- 网址：`https://chizhang-805.github.io/nava-app-preview/`；线上 source.json 返回同一源码和v151。
- 两站入口 `index-BY72vdc4.js` 与本地字节相同，SHA256
  `fbc754f7fc22ca305794f229de222e25f7aba6cbe4a5139ee155850c96a9dd50`，均指向 canonical Supabase。
- 镜像77个生成文件逐文件哈希匹配；移除34个旧哈希JS/CSS，仅生成文件，可由Git恢复。
  压缩后的依赖JS包含生成器保留的行尾空白，镜像diff-check有提示；未改生成代码字节。
- Sites helper在Windows遇到npm路径及bash/node发现问题；使用仓库原有npm build、
  插件原有prepare-site-build.cjs校验/暂存和Windows tar打包。源/构建manifest相同，
  包含Worker与资源、不含.env/.git。没有修改插件、系统环境或启动内置浏览器。

两站实际验收使用secure launcher的RemindersRelease，逐站串行执行：

- 带 `?demo=1` 仍显示真实登录表单，使用授权cz91账号通过认证。
- 四项独立提醒UI保存、数据库回读、关闭午餐不改其他三行、刷新保留，最后恢复原设置。
- 情绪/睡眠8月和9月，共每站四组的记录天数、均值、因素数和当日原备注与Supabase相符。
- 呼吸计时使用真实浏览器时钟启动并增长，暂停后保持不变、可继续；一分钟完整结束、
  后台/日记暂停与减少动态合同由已通过的本地四尺寸测试覆盖。
- 两站均健康写入0、活动会话前后完全相同；浏览器关闭成功，启动器exit0。
  收据有本轮startedAt与passed:true，不依赖旧成功文件。

### v151时点的剩余28项（历史，当前见§81）

原§79第7（网页呼吸/小猫安抚）及第11（网页独立提醒）已交付，移出清单；
原生送达、全AI可用性分别仍保留在下列24及18，不宣称一并完成。

1. 需求文档与所有已实现功能逐条重新验收，清理其余陈旧状态。
2. 专注结束回访、日周目标和对应徽章。
3. 中断原因、下一步反思及重新聚焦流程。
4. 待办独立到点提醒、同时间排序、完成/删改撤销；同名关联与保存失败已修复。
5. 情绪身体感受、自定义标签等独立维度与完整保存回读。
6. 个体情绪基线、可暂停的观察目标。
7. 情绪结构化两问复盘；自然月统计与原日记回看已完成。
8. 睡眠夜醒次数与明细；自然月时长回顾已完成。
9. 饮食类别、身体感受、夜宵子类等额外维度。
10. 过敏/不耐受设置与食物确认前提示。
11. 逐食物数据库来源、匹配置信度与估算出处展示。
12. 份量快捷修正与个体碗具标定。
13. 用餐时段目标、跨午夜饮食节律周回顾。
14. 运动周月计划、目标差距和可信动作教学；5/15/5分段计时已修复。
15. 运动装备/补给清单与授权音频入口。
16. 运动等过程的小猫反馈，严格区分真实信号与估算。
17. 面部实时取景/定位、其余分享入口隐私检查；六模块趋势海报预览已完成。
18. 六模块各AI入口逐一真实登录调用与来源/失败验收。
19. 录音、播放、相机被外界打断的右侧模拟与资源释放。
20. 8/28–9/13逐日期APP生成/缓存/失效重算完整验收。
21. 餐照上传、逐菜识别、追问、修改确认、保存及餐/日聚合完整验收。
22. 真机iPhone麦克风、锁屏、屏幕常亮和恢复。
23. Health/Watch签名、权限、真实样本与离线同步（需Mac及设备）。
24. 后台/锁屏推送真实送达和系统睡眠联动；网页模拟不能替代真机。
25. 邮箱/短信实际收码、导出文件和可牺牲账号删除验收。
26. 商城最后一件并发、余额不足及重试幂等（需明确测试商品和账号）。
27. 历史关联研究、样本量/不确定性及预测回测。
28. 延期产品逐项定范围：自习室、排行、猫房间、系统白名单、鼾声、智能唤醒等。

本轮没有补写历史记录，也没有为未验收AI路径生成手写摘要；以上部分实现及外界依赖
继续保留，不能因为本轮两站上线而把整个大项划掉。

## 81. 真实历史 AI、餐照往返、媒体中断和分享隐私

本节继续用户指定的原16–22，不扩展为重新补写整段历史或部署研究算法。主代理独占
源码写入，子代理只读复审；同一时刻仅一个外部 Chromium，未操作内置浏览器，未终止
其它任务进程。以下源码与本地验收已完成，公开发布结果另记在本节末尾。

- 运动小猫按本次真实计时、阶段和同日已保存状态反馈，暂停/后台停止动画，记录日期与
  “非实时心率测量”可见；伤病/高疲劳优先休息。加载云端会话前禁止另起计时，保存失败
  不虚报成功，恢复失败保持暂停。
- 桌面右侧新增录音、播放、相机中断目标：来电/消息/后台中断实际会话，识别文本保留、
  不自动发送或恢复；迟到的授权、音频回调和视频流不重新占用设备。修复个人资料对象
  刷新时误取消正在播报的 AI 回复。iOS speech 插件同步实现中断合同，但未编译/真机验收。
- 面部、餐照、聊天拍照共享实时取景、拍后复核、重拍与手工确认；关闭/后台释放轨道，
  不上传实时视频。支持 FaceDetector 时检查人数/位置，不支持或检测失败时明确退回手动
  对齐，不宣称自动识别已完成。系统相机作为降级入口。
- 普通页面分享只传公开入口，不携带账号路由/查询参数。周报先预览、默认不含日期和
  摘要，开启摘要联动日期，取消/错误不奖励；预览与最终 PNG 字节相同，演示标记保留。
  隐私快速切换用生成序号排除旧图，修复周报小猫遮住保存按钮，触点至少44像素。
- 历史日期与设备今天分离；情绪历史不再被强制跳回今天。旧报告不能显示在新日期下，
  饮食并发缓存区分账号/日期/语言/是否刷新，不伪造模型反馈。
- 真实餐照发现并修复一个实际保存阻断：蛋白质/碳水/脂肪等输入默认整数 step，视觉模型
  返回小数时浏览器在提交前就拒绝表单。改为允许小数，分析中禁止保存；照片使用 UUID
  且禁止覆盖上传，避免同毫秒覆盖原文件。

### 已取得的边界证据

1. `media-feedback/ui.json` 五尺寸1365x1000、360x740、375x812、390x844、430x932
   全通过：录音启动前取消、长按释放、识别文本保留、TTS中断、相机释放/迟到流回收、
   运动暂停反馈、历史日期、周报及普通链接分享隐私。相机/语音使用显式测试设备/fixture，
   `realAi:false`，绝不等同于 iPhone 真机。主代理检查四档周报图片，没有遮挡或裁切。
2. `history-ai-acceptance/local-source.json` 的2026-09-15 05:44–05:56 UTC运行，
   授权cz91真实表单登录，8/28–9/13六模块共102个历史日期入口与六个总览全部通过；
   9/13六模块强制生成新报告，其余可复用有效模型缓存。原始健康数据不变、健康写入0，
   活动会话保留。该回执早于新增页面/响应/数据库摘要哈希三方比对，不能冒称哈希已验。
3. `meal-chain-acceptance/result.json` 07:31 UTC运行：用户授权合成早餐由真实
   qwen3-vl-plus识别3项，APP修改一项热量并确认保存，数据库餐/日合计一致，午餐/晚餐/
   加餐不变。原早餐及本次上传照片已精确恢复/清理，恢复用完整行对比与更新时间CAS；
   恢复日志为Windows用户DPAPI加密，不把照片或原始健康正文写进明文收据。
   最初恢复后AI断言失败；后续只跑恢复模式，不再覆盖早餐，最终状态见恢复收据。
   `recovery-result.json` 09:40 UTC真实APP恢复验证通过：饮食AI页面/响应/数据库摘要
   哈希一致，周报实际HTTP200且期间9/7–9/13，原始餐食恢复、14天派生重算成功，
   其它健康记录/草稿/活动/积分通知状态不变。两份收据共同证明往返，不把旧失败改成成功。
4. `auth:verify:production`通过；SMTP未检查、OTP实际送达未验。本轮没有数据库迁移、
   Edge Function部署、后台secret或访问权限变更。
5. `npm run verify` 前置检查和33阶段最终全部通过，`full-verify.log` 以
   `Verification completed`结束、启动器exit0；包含构建、lint、依赖审计、六模块排版、
   表单、算法、AI合同、原生源码合同、隐私/云端合同及外界模拟。本轮公开账号脚本还
   增加认证域名/用户ID核对、RPC/草稿/聊天副作用隔离、失败时完整性检查；聊天媒体
   页面只用明确标记的内存消息，不归档或删除用户真实会话。

### 仍然不能冒称完成的边界

原17的自动面部定位仍缺真实检测设备验收；原18尚非所有视觉/对话/特殊入口全覆盖；
原20已有102+6实际入口证据，仍需当前公开版本和缓存失效比对闭环；原21真实餐照主要
往返已验，但遮挡/模糊图的追问分支尚未全面抽样。原22–26的真机、送达、外部商品等
门槛仍在。独立发现旧56天 `fdnb-recompute` HTTP546资源错误；14天报告成功不能替代
56天研究验收。逐菜部分宏量缺失的总量完整性也需继续审计。

发布后可移出原16（过程小猫反馈）和原19（网页媒体中断模拟/释放）；原17保留未实测
的自动定位部分，其余完整剩余清单在交付确认时重新编号。

### v152 双站发布收据

源码`c322362e7c6fcd7dbb424d1055f9953f91ce79d6`已推送GitHub main及原Sites源仓库，
同一clean/pushed提交构建两站。Sites v152与部署信息见§2.2，原生工具确认succeeded。
Pages镜像`2751fc69b7ec0ca0ef9c2e9d880aa1d4ecd85b55`、工作流`34955524792`成功，
线上source.json匹配源码/版本。主入口`index-Da-Zifcj.js`两站与本地424290字节相同，
SHA256 `04fa1f7fe3ea754542ce2f71830d52d6a93d4f412fa9726740abea9548da66b9`。
79个生成文件逐文件哈希一致；清理23个旧生成JS/CSS，可从Git恢复。无静态账号数据
或secret打包；沿用Windows原生构建+插件prepare-site-build+tar，不改插件/访问策略。
公开账号的逐日三方哈希、总览及编译后中断控件验收收据独立保存在history-ai-acceptance。

### 当前未收尾：公开总览比对与用户指出的取景布局

Sites v152公开账号运行完成，102个历史日期均三方哈希通过；饮食/面部总览通过，
情绪/睡眠/运动/专注总览的主句比对AssertionError，原因尚未确认，不能据此声称整组
总览内容均正确，也不能未经诊断直接归因为模型不可用。编译后相机/录音右侧中断通过
显式测试设备验收，原始健康/草稿/积分通知/聊天状态未变，健康写入0。总体收据passed:false，
浏览器已由finally关闭。Pages实际账号复验尚未开始；其发布与字节一致性已验证。

用户新截图指出取景弹层视觉不合格，先按要求解释，随后用户明确授权修复（见§82）：标题18px而关闭
图标22px，且共用带底色的44px按钮；弹层flex默认拉伸、footer margin-top:auto制造大块
空白；3:4固定取景框配contain造成横图上下留边；常驻“仅本机处理”技术说明不是必要
操作提示。几何/点击测试通过不能替代视觉层级和空白比例验收。
当前不得将§80的原16/17/19/20批量从清单删除，等相应完整边界收尾后再重新编号。

## 82. 取景弹层视觉修复

范围仅限面部/餐食/AI聊天共用的 CameraCapture 弹层。保留真实相机、显式确认后提交、
取消/后台释放、迟到授权回收及照片URL释放；未修改AI、数据库或账号记录。

- 弹层按内容自然收拢，在系统安全区内居中；取消footer自动撑开的空白。
- 标题与纯关闭图标均为18px视觉尺寸，关闭触区仍44×44，无常驻色块。
- 去掉“取景只在本机处理”等常驻技术说明；保留简短、必要的权限/中断/对齐提示。
  确认照片时不叠说明或定位框，只有照片、重拍和使用照片。
- 视频/照片使用原始宽高比，不用固定3:4框套横图；高图同时按可用高宽等比例收缩。
  媒体盒与图像边界一致，没有填色黑边；不裁切实际提交照片。
- 待授权/权限失败不显示巨大空取景框；提示与按钮自然排列。复审额外发现竖屏实时
  对齐提示底部被挤9px，已增加实时取景的文字预算，补充纵向溢出断言。

本地 `camera-layout/result.json` 四尺寸28状态通过：横/竖实时取景与确认、200%字号、
权限错误/等待、系统中断保留确认照片、关闭后迟到流释放。检查媒体与照片比例、四角
像素保留、44px触区、安全边界、无横/纵溢出、按钮距照片16px、确认页无额外段落。
主代理查看四尺寸横/竖确认及小屏失败截图。使用明确的合成测试画面，不等同于真机。
`camera:visual` 已加入标准verify；公开版验收使用安全启动器CameraLayout，真实登录但
禁止健康写入/模型请求，测试照片只拍下并关闭、不提交。

整体verify前置检查及33阶段全部通过（camera-layout/full-verify.log，exit0），新增取景
28状态与原媒体/中断/分享回归均通过。auth:verify:production通过；SMTP/实际OTP仍未验。
公开版QA脚本单独lint通过。未解决的旧事项仍包括§81四模块总览主句哈希不符、
其余AI入口覆盖、iPhone真实相机/录音/锁屏、自动面部定位设备验收；不得随视觉修复划掉。

### v153 双站发布及实际登录收据

源码`e10163b87562c56134a881a43b4bc25921de0776`已干净推送GitHub与原Sites源码仓库，
随后构建两站。Sites v153原生发布succeeded，版本与部署ID见§2.2；Pages镜像提交
`ca3dd099e0dd05c3c7d2c31433151de296a2f41c`工作流`34960527548`成功。线上source.json
匹配上述sourceCommit及v153版本ID，两个公开HTML均引用`index-Bh4skblV.js`。
两站主入口与本地均424290字节，SHA256：
`0587a68f7abdf7a4128b2008892d5846544c403a8434540ef7bbaef06ff8846c`。
79个生成文件逐文件一致；只清理21个被新版替换的旧JS/CSS，均可从镜像Git历史恢复。
无用户数据删除，没有修改secret、后端函数或访问策略；保留原public可见性。

`camera-layout/public.json`本轮passed:true，安全启动器exit0。两个站点逐站使用授权
账号真实表单登录，校验email与canonical认证域名、公开demo不能绕过登录。编译后的
取景页已确认18px纯关闭图标、原始照片比例、16px操作间距与无多余说明。使用显式模拟
摄像头；确认页只关闭，不点击使用照片。健康写入0、模型请求与其它账号写入被QA隔离，
没有声称真实AI或真机功能通过。两个浏览器context及唯一Chromium均已关闭，未操作
内置浏览器；最后仅交接文档收据提交，不重新发布相同APP内容。

## 83. 浏览器右侧常驻外部环境模拟（当前）

用户登录页截图只有预览机型，没有模拟按钮。根因不是发布漏文件，而是整个事件面板
依赖previewActivity才渲染、提醒依赖登录才渲染；普通首页和登录页因此完全看不到。
此次只修开发预览控制区的可发现性、布局与可用状态，不扩展模拟种类或改变数据合同。

- 预览机型下方常驻“外部环境模拟”：来电、消息通知、主动分心、切到后台（专注中为
  其他事件）；到点提醒含情绪/早餐/午餐/晚餐。未登录也可看到，按钮禁用并提示登录。
- 登录后未开始活动为待用；活动运行中允许对应中断，暂停后禁用至用户继续。主动分心
  仅对专注启用，其他模块不假装支持。提醒仍按真实已保存设置及今日记录判断。
- 机型卡片与模拟卡片进入统一固定右侧列、自然纵向排列；翻看规格时模拟区仍保留，
  高内容可整列滚动。窄桌面保留图标与名称、44px按钮，不再把名称全部隐藏。
- 删除body portal，控制区留在所属app-stage而非手机内部。避免认证过渡时隐藏APP的
  portal逃逸造成双面板；相机和专注弹层不遮住右侧模拟入口。手机模式继续隐藏开发控件。
- 保持既有桌面识别条件（精细指针/hover、宽高至少700px），不重设计较矮窗口的产品壳。

`desktop-simulator/ui.json`本地20状态通过：1920/1365/901/700宽度的未登录、规格翻面、
登录首页、沉浸专注中点击来电；360/375/390/430手机入口隐藏，无横向溢出。主代理查看
登录及专注中断截图，修正700px
状态标签与标题挤到一行的问题。原专注/运动/睡眠测试改为断言常驻但不可用，不再误把
“没渲染按钮”当正确结果；实际中断、资源释放及无健康写入断言保留。

首轮整体回归在最后专注中断点击发现真实遮挡：旧stage的isolation:isolate和直接子级
z-index规则把常驻列压在body沉浸portal下面。仅桌面预览解除stage隔离，并提高右侧列
选择器精确度以保留z520；不恢复逃逸认证gate的portal。专注工具栏、背景音及鼓励面板
在桌面为右侧列预留空间，响应式规则保持同级优先级。专注四种实际中断点击、音频与
常亮资源释放及四手机边界复验通过；新增四桌面宽度沉浸状态真实点击回归。

第二轮`npm run verify`完整通过，独立提醒桌面点击复验通过；本轮
`npm run auth:verify:production`通过。截图/日志位于`Build/TestRuns/App-Checks/desktop-simulator`；
所有浏览器串行运行并关闭，不调用内置浏览器。

### §83 双站发布与真实登录收据

- 功能源码`dd5765e120864051bd40e9a38a629d3a8966a375`干净并推送GitHub/Sites后构建。
  插件Windows build helper仍遇既有npm-cli路径错误，使用仓库`npm run build`和官方
  prepare-site-build helper完成同提交打包。不是跳过构建或沿用旧包。
- Sites v154，version/deployment和Pages镜像/成功工作流见§2.2；79个生成文件复制后
  逐文件hash一致，21个过期JS/CSS仅从镜像移除，可由Git恢复。未动账号数据。
- 两站公开入口均为`index-DYZsmBJD.js`，424420字节；与本地构建SHA256一致：
  `0ce39170c7190ff0bcce9edc96f070405f8e67487cef987e8a3c4379d1342366`。
  Pages线上source.json核对v154和源码commit成功。
- `desktop-simulator/public.json`为passed:true，安全启动器SimulatorLayout exit0。
  授权账号逐站真实表单登录、canonical认证域校验、公开demo禁用验证成功；登录页
  和登录后仅一个可见控制列。线上相机实际点击右侧来电→暂停→tracks ended→重新
  开启→再次可用。测试使用模拟摄像头，只关闭照片确认，不提交AI，不保存健康数据。
  两站均健康写入0；无多余说明、18px关闭图标、原图比例和16px操作间距保持通过。
- 主代理已查看公开登录右侧面板截图。公共真实账号UI结果不等于硬件通话、系统推送
  或AI验收；最后只提交交接文档收据，不再发布相同APP产物。

§81未解决的4个AI总览主句核验、其它
产品待办和真机边界没有因本轮常驻控件而自动完成。

## 84. 首页小猫常驻播放器与连续性

本轮只改首页角色播放、交互和相关验收，不修改原始GIF/WebP图像、账号数据、AI或后端。
原问题有两个已证实的来源：InteractiveMascot 每次切动作改变 key、卸载唯一图片节点；
原 curious/roll 动画本身存在中间透明帧。弱网下旧图先消失、新图尚未加载的问题在本地
390手机视口和桌面均复现，旧证据位于TestRuns/mascot-flicker-audit。

- 固定640×480显示Canvas从待机到动作保持同一DOM节点，后台合成画布才按素材尺寸调整。
  待下一段下载、解码时仍显示旧画面；动作计时从实际播放开始，不再由点击时长抢跑。
- mascotWebp解析VP8X/ANMF边界、分帧偏移、blend/dispose；浏览器解码每个静态WebP帧，
  不依赖ImageDecoder/WebCodecs。忽略素材ANIM不透明背景提示，以透明角色方式合成。
  静态帧ALPH标记按内容设置；只清理指定矩形，避免部分帧抹掉其余角色。
- 合成后检查小尺寸alpha采样，透明/近空帧保留最后可见画面，同时正确推进内部合成。
  每段按首帧统一尺度和脚下基准，后续帧保持这个变换，保留动作自身的跳跃/翻转。
  没有全图交叉淡化、双猫叠影或新增骨骼/3D素材；不同原画姿态不等于新绘过渡帧。
- 点击可排队下一个动作，队列最多一个；按下有即时阴影/支持设备轻触反馈。下一片段
  失败回待机，迟到解码失败不能在卸载后复活播放器。下载和解码有截止时间，迟到bitmap
  释放，图片URL回收。减少动态效果立即清队列并用原静态图。
- 最多缓存三段压缩素材，一个显示画布、一个合成画布、80×60检测画布；不保存RGBA帧
  数组。正常逐帧解码并释放，后台/离屏冻结时间，不补播后台累计的动画。

`mascot-continuity/result.json`本地通过：360/375/390/430四尺寸故意延迟动作下载仍有猫、
同画布身份、没有双猫、点击队列上限；15段所有合成帧无透明/近空显示；后续片段失败回到
待机、离屏/后台暂停恢复、减少动态效果、HTMLImageElement解码回退、卸载后迟到失败。
主代理检查手机完整页面截图。`mascot:visual`已加入标准verify，旧首页引导/全流程测试
改为检查真实画布与已播放片段，不再等待img加载完成掩盖加载空窗。

标准`npm run verify`完整通过，`auth:verify:production`通过（未检查SMTP/实际OTP），
最终播放器源码另行tsc通过。首页引导四尺寸/展开圆盘/减少动态效果复验通过；调整旧脚本
气泡点击顺序，使其在真实10秒寿命内点击，不修改产品自动收起规则。
额外的`interaction:test`已走过首页导航/动作，随后在旧饮食相机断言失败：脚本仍查找
form内capture input，而当前产品已使用CameraCapture及外部fallback input。这不是本轮
播放器回归，不改饮食功能来迎合旧断言；新增`--home-only`保留可独立重复的首页检查。
默认全流程仍保持严格，未伪称通过，其余过期相机断言需后续同步。
`--home-only`本轮两组首页导航/快捷入口/动作切换独立复验通过。

双站v155已经发布，实际边界收据如下。
§81四模块AI总览主句、旧产品待办与真实iPhone性能/系统能力验收仍未因本轮而完成。

### §84 双站发布与真实登录收据

- 功能源码`3be7a3607bff8db14a3e3e1cac95374ddb0b2b15`干净推送GitHub/Sites后重新构建。
  Windows插件build helper仍有npm-cli路径问题，采用仓库build；Git Bash packager缺少
  Node路径，使用官方prepare-site-build及原生tar按同合同打包，未调用内置浏览器或WSL。
- Sites v155原生发布succeeded，Pages工作流`34978874807`成功。79个生成文件单向复制
  并校验，73个assets在两个构建中逐一同hash；替换21个旧版JS/CSS，可从镜像Git恢复。
  无原始图像/账号数据删除，无后端或secret配置修改；保留public访问策略。
- 两站线上主入口均`index-Dv65RAmk.js`（424420字节），SHA256：
  `721b97a09fd61ba20da8fa3c265acb531bea4afced1c7753945c235ea6b9f11f`。
  APP chunk均`App-CdPl3Z-5.js`（191306字节），SHA256：
  `1cffdc14580d2c92011390cc081e7d88f302187b316db942e497d20af3a1ae66`。
  两站均与本地构建匹配，Pages线上source.json也匹配功能commit和v155。
- `mascot-continuity/public.json`passed:true，安全启动器MascotPlayer exit0。逐站真实
  表单登录授权账号、核对账号email及canonical认证域、确认公开demo不能绕过登录。
  线上动作下载人为延迟1200ms，连续点击仅排队一个；180/188次像素采样均空白0、
  Canvas替换0。主代理查看公开加载与动作截图。健康写入0，AI调用被QA隔离，未冒称AI
  或真实iPhone硬件验收。唯一Chromium及全部context关闭，环境凭据已清理。
- 最后仅提交本交接收据，不为相同APP内容重复发布。剩余门槛包括真实iPhone长时流畅度、
  原画间进一步细腻的姿态过渡需补帧，以及默认旧interaction:test的相机断言同步。

## 85. 月历与周报可读性（单行统计合同）

本轮仅前端排版和相关验收。**用户明确：名称与其数值必须保持同一行**，不能为放大字号
拆成上下两行。月历两卡为22px图标、14px名称、16px数值、12px单位；英文在窄屏采用
较紧凑文字。周报三项为12px名称/13px数值，保留单行及分隔线；移除多余冒号节省空间。
不修改统计、缺失值处理、自然周范围、Supabase/AI逻辑或用户记录。

- 月历右上角统一三点，保留菜单内“回到本月”，支持键盘打开、Escape/外部关闭和焦点
  返回。年度打卡左侧增加日历对勾图标。
- 2026-09-16月历高度修正：`buildMonthCells`只补齐本月所需的4/5/6个完整周，不再
  固定42格；移除所有月格总最小高度，等高日期行在正常文档流中撑开卡片。图例距末行
  6–10px，年度卡距月历7–10px，切回短月份也会收缩。加载骨架跟随当前月份周数且不再
  保留固定282/410px高度。仅日历排列/视觉改变，不改覆盖率、平均分、AI或数据。
- 周报保留“健康报告”和“节律轨迹”原字号；标签、日期、图表数值/日期、AI标题及正文
  适度放大。真实长正文换行并可滚动，不再被两行截断或逐条省略；猫与文字不重叠。
  空/加载状态不额外制造空白猫行。周报图表的坐标留边仅通过可选readableLabels启用，
  其它模块默认不变。
- `calendar:visual`四尺寸通过，含三点菜单、年度范围、无横溢出、单行统计的31天/100分/
  空值/英文边界；`weekly-report:visual`四尺寸的有记录/空状态/雷达/英文/详情点击通过。
  两脚本证据分别在`Build/TestRuns/App-Checks/calendar-readability`及`weekly-readability`，主代理
  已查看小屏月历和周报截图。`npm run verify`完整通过（含新的周报四尺寸检查），
  `auth:verify:production`通过，未检验SMTP。完整日志在
  `Build/TestRuns/calendar-report-verify.log`；双站发布及公开真实登录收据见下。

本轮不宣称AI线上可用性或手机硬件验收；§81四个模块总览哈希、56天研究入口及真机
门槛没有因排版修改而解决。只运行独立串行Chromium，不操作Codex内置浏览器。

### §85 双站发布与真实登录收据

月历自适应补充验收：2020–2040的252个月、两种周起点共504组日期排列通过，含闰年
与4/5/6行。`calendar:visual`在四个基准视口及360×900窄长屏共15组月份布局通过，
逐一断言等高周行、每多一周只增加一行高度、末行到图例6–10px、年度卡间距7–10px、
导航无遮挡及切回短月份会收缩。已人工查看五种尺寸的代表截图；证据仍在
`Build/TestRuns/App-Checks/calendar-readability`。DOM边界文字测试移到截图/真实交互之后，避免
人工夹具污染截图。初次`verify`在第8阶段被中断，前7阶段已通过；从原脚本第8阶段
继续至末尾全部通过，不能把首次命令记为退出0。生产认证合同通过，未检查SMTP。
日志为`Build/TestRuns/calendar-autoheight`下的verify.log、verify-continuation.log、
calendar.log和auth.log。全程串行外部Chromium，未操作内置浏览器，未改账号健康数据。

v162已双站发布成功，功能源码、Sites与Pages锚点见§2.2。同一干净已push功能提交
构建的80个assets逐文件一致，86个公开文件单向复制至镜像，未删除旧hash资产。
发布前对最终源码再次lint/build通过。安全CalendarReport线上复核退出0：两站真实
表单登录、canonical身份、公开demo拒绝通过；每站四尺寸均检查本月/上月实际周数、
末行/图例/年度卡间距与导航避让，月历/周报单行统计回归通过；每站6个关键JS/CSS
与本地产物hash一致。主代理查看两站四尺寸代表截图，Pages公开source.json也匹配。
收据`Build/TestRuns/calendar-autoheight/public.json`为passed:true、healthWrites:0、
aiTested:false。首次线上检查在回到本月时仍显示加载骨架而超过expect默认5秒，失败
收据保留为public-first-attempt.json；只将真实网络月切换等待设为30秒后完整复核通过，
未放宽任何布局断言、未改APP数据请求逻辑。该等待调整属于QA脚本，不改变v162产物。
浏览器/临时凭据已由finally清理；本次不构成AI可用性或真机Safari验收。

以下v156为先前单行统计改动的历史收据；当前公开版本以§2.2为准。

- 功能源提交`1d22b75fc515156c115dd60d0f14833809568d8c`已推送GitHub和Sites源仓库，
  同一干净提交构建两站。插件Windows build/package入口仍分别遇npm-cli路径和bash
  路径兼容错误；复用仓库构建命令、官方prepare-site-build及Windows tar完成真实打包。
- Sites v156及Pages工作流均成功，锚点见§2.2。79个生成文件逐一复制/核对hash，
  21个过期JS/CSS仅从生成镜像移除，可通过Git恢复。两次构建assets逐文件一致。
- 两站公开入口均为`index-Cf9wKl0p.js`，424420字节，SHA256
  `d004f20875368d6c3953d66f3b49bcc78d7271d329e7642fd6c9c2342ab228fa`。
  APP chunk为`App-AYjfFgn9.js`，192935字节，SHA256
  `28644660eca564b24f36f948055355372c26ca096bcb83ed9f1070ab6dfb92e3`。
  周报chunk为`RecordsScreen-ChXJnWYF.js`，79536字节，SHA256
  `1f1d90eed029f8c63218b40a832878aa0cf34940a8283c7d5f53449527823a58`。
  三者在两站均与本地构建一致，Pages公开source.json也匹配v156及功能commit。
- 安全启动器CalendarReport退出0，`Build/TestRuns/calendar-report-release/public.json`
  为passed:true：授权账号两站真实表单登录、账号身份与canonical认证域一致、公开
  demo不能绕过登录；四尺寸的月历/周报名称数值均单行，更多菜单/回本月和年度图标
  正常，两项指定标题不改字号，横溢出0。主代理已查看两站公开截图。
- 每站健康写入0；非认证Edge Function被QA隔离，**aiTested:false**，不能把这次排版
  验收当作AI可用性证明。唯一浏览器、context和临时环境凭据均已关闭/清理。
- 最后仅提交交接收据，不为相同APP产物重复发布。

## 86. 手机容器约束、单行摘要与编辑器操作区

本轮只改前端布局、进度环及相关验收。用户明确：不能由两张代表图推断全部机型视觉
一致；应单行的摘要/统计不能靠换行通过。§85月历和周报单行统计合同保留。未改变记录
完成规则、AI来源、算法、认证或账号数据；没有部署后端。

- 圆环统一使用SVG坐标系缩放描边与dash，不再混用non-scaling-stroke。原测试只比较
  getTotalLength与dash数值，不能证明屏幕闭合；新增实际截图像素采样，包括首页与报告
  六环、0/25/50/75/100%边界和缩放后的桌面手机画布。
- 分项报告按实际grid/card容器计算字号、图标和间距，不再依赖外层浏览器断点。四条
  摘要保持四个单行；保存状态等义精简为“已保存至当前账号”。普通六卡应同屏完整；
  极短可用高度允许网格滚动，但不能裁掉卡内文字或让内容越界。
- 六模块编辑卡统一有限高度+卡内纵向滚动。固定操作按钮不参与压缩且留在卡片底部；
  伤病说明、恢复提示、长输入不能把按钮推到卡片外。原生range默认左右margin导致
  的4px横溢出已局部清除。
- 人工查看展开截图后发现运动三项评分仍被旧13px字段样式覆盖而显示省略号，已改为
  评分控件自己的容器字号；标签与数值完整单行，并新增实测断言。
- 饮食输入最多自动增高到160px，更长文字在输入框内滚动；ResizeObserver只监听
  宽度变化并经rAF重算，切换机型不需window.resize，也不产生高度观察循环。
- 情绪日记通过portal挂在手机根层，避免跟随滚动dashboard定位；保存按钮显式关联原
  form，仍经原始保存流程。弹层采用标题/可滚动正文/独立操作行，不压缩
  保存触区。键盘高度代理只能证明布局，不代表真实iOS键盘/锁屏硬件验收。

本地标准`npm run verify`全部完成，日志为`Build/TestRuns/responsive-layout-verify.log`；
生产认证合同检查通过，SMTP未检查。其后运动评分标签的小范围字号纠偏另行通过
build、lint及完整四尺寸编辑器复验。日记弹窗在360×740和390×480键盘高度代理下实际
点击保存成功；运动伤病展开/长输入的保存按钮在卡内且可命中。最后截图等待动画完成。

`module-responsive-rings/report.json`覆盖4手机视口+18预览机型：首页和报告像素、四条
单行、AI compact/事实/空状态、提示条占用空间后的可达性、饮食同窗口切机型重算。
主代理已逐张查看18个机型常规报告截图，另查小屏事实、首页圆环、伤病展开和日记代理。
此处不等于全部APP页面/真实iPhone键盘已验收。仅一个独立Chromium串行测试，不操作
Codex内置浏览器。不冒称AI验收完成。

### §86 v157发布与公开真实登录收据

- 功能源`90ca4f2352790ca3f9521c8db29af6055b29750c`干净推送GitHub/Sites后构建，
  双站发布成功，版本和部署ID见§2.2。Windows插件build/package入口仍有npm-cli和
  Bash路径兼容错误，使用仓库build、官方prepare-site-build及原生tar按同合同完成。
- 79个生成文件单向复制、73个assets逐一同hash；21个过期JS/CSS仅从生成镜像移除，
  可从镜像Git恢复。未删除原始素材、账号数据或外部文件。
- 两站入口`index-Bm8oNfUk.js`，424420字节，SHA256
  `d28fb1896749a77c921e60307aa015fd1c42f1d28b86e2f1eedd2f2136b34d12`；
  `RecordsScreen-CqTBzyTH.js`，79810字节，SHA256
  `5331760ff6b1e9d808b212def771349b7983495a30487e02e9cc48f31e460f46`；
  `index-kgGt4npr.css`，490641字节，SHA256
  `5407e7cc586687ee4f36edd5766f52f1194bcf65cd8d83d458bc7e1a4668bca2`。
  其它关键APP/dashboard脚本和样式同样在`responsive-release/public.json`记录同hash。
  Pages公开source.json匹配v157与功能SHA。
- 安全启动器ResponsiveLayout退出0，最新public.json为passed:true：两站真实表单登录
  授权账号、验证身份及canonical认证域、公开demo不能绕过登录。每站4手机视口+18预览
  机型，共44个尺寸/机型状态，历史真实记录的六环闭合、摘要完整单行、内容约束通过。
  每站healthWrites:0；非认证AI函数被QA隔离，aiTested:false。全部context和唯一测试
  浏览器已关闭，启动器环境凭据已清理。
- 首轮公开检查把header的scrollWidth（含故意外扩4px圆环）错当文字溢出；失败截图与
  几何文件保留。核对真实画面后仅修正测试：文字按文本区域、圆环按卡片边界验收；
  未为测试误报更改APP，也未重复发布相同产物。更正后的两站全矩阵通过。
- 尚未覆盖真实iPhone系统键盘/辅助文字缩放，以及其余APP页面所有异常组合；本轮
  不等于全产品或AI遗留清单完成。§81 AI/研究入口/真机门槛仍保留。最后只提交本收据
  与只读验收脚本改进，不为相同APP产物再次发布。

## 87. 跨页面 × 机型布局验收

用户指出§86的18张人工截图集中在分项报告，不能证明整个APP已适配。本轮限定为
前端约束及布局验收，不更改Supabase、AI生成、算法或生产记录。已随v158发布，最终
源码矩阵及双站收据见§88；不能据此宣称所有历史产品待办已完成。

- 五个记录编辑表单把正文与操作行真正分开：正文独立滚动，保存/开始按钮仍在原form
  内并保留原提交逻辑，不再作为sticky覆盖末尾字段。面部沿用其原操作结构。
- 对话改为纵向flex，使可选中断提示/错误不再抢走消息列表的网格行；结构化确认字段
  的输入让出标签所需宽度，短标签不再被固定宽输入挤成两行。
- 专注总览按自然内容排布，消除第三个网格槽造成的两段大空白；睡眠趋势卡按图表和
  标签实际高度展开，日期不再越界。
- 注册协议回到表单下方正常流，避免在桌面手机预览中覆盖“返回登录”。首页旧NAVA
  伪元素按外层vw撑宽画布，实测删除后iphone17的scrollWidth从413恢复402；不放宽溢出
  断言，不缩小猫或豁免真实控件。
- 扩展`capture-figma-pages.mjs`为99个命名内容状态及22个加载状态，目标为四基础视口
  和目录18机型。每个目录机型实选预览器并断言真实画布宽高；沉浸层按其逻辑视口
  另行验证。串行单Chromium，不操作Codex内置浏览器，不并行运行重型测试。
- 证据保存在`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\all-pages-responsive`，追加§88要求前的完整
  基线已完成`release-matrix`。失败和未到达状态不算通过，分享必须等海报生成，不能截加载态
  冒充成品。报告含源提交/源码diff指纹、页面状态、机型和错误，图库逐项可查。
- 已人工复核注册/重置、360睡眠/专注等修复；其余多页抽查发现的问题仍以最终矩阵为准。
  测试使用明确本地demo/长输入，不能当作真实账户、AI或物理iPhone/Safari/系统键盘证明。

### 追加模拟边界要求前的矩阵基线

- `release-matrix/report.json`为`passed:true,incomplete:false`：99内容状态+22加载状态，
  每组121项，22组共2662项，错误0。`apps/web-mobile/index.html`为按页面/机型排列的懒加载图库。
- 测试基线`00082c47c6f8ff9d8914c1b273543dfa13321706`，APP源码diff SHA256为
  `f78b81dc0fa63dec83084d36edefe5d7447dde427d784bab57058b05f372a3bd`。全矩阵期间
  APP源码未改变。此后用户追加§88模拟文案边界要求；本收据为该追加修改之前的完整
  基线，不单独证明§88最终代码通过，不将早期失败探针拼成最终通过结果。
- 人工实际复核主要总览、六模块编辑/长正文/历史/分享、账号/引导、月历/周报、工具
  弹层和小组件等，并跨尺寸抽查。没有声称逐张人工看完2662张。专注能力标签当前
  8–9px，虽然未发现硬裁切，其小字号可读性仍有优化空间。

本矩阵明确未覆盖的状态（不等于功能未实现）：

1. 密码重置回调页、注册协议确认弹层；当前auth-reset是申请重置页，不是回调表单。
2. 非空购物车、数量与兑换结果；本矩阵仅空购物车/占位商品。
3. 面部模式不一致确认区；当前仅模式切换与相机权限失败。
4. AI多记录组合/非待办确认字段、已存历史；当前为本地待办卡和空历史。
5. 月度有记录详情；本矩阵固定空月。呼吸运行、相机live/review、专注支持弹层、周报
   分享等有专项脚本，但不能把它们当作已完成18机型矩阵。
6. 真实iPhone/Safari、系统键盘、辅助文字缩放及任意输入组合。

编辑器及标准回归已通过；最终源码矩阵与发布收据见§88。

## 88. 模拟反馈与手机产品界面分离

用户明确要求外部模拟结果留在手机外侧，手机不弹开发说明。不只是删除“模拟中断”
字样，而是去除手机内模拟通知卡和专注模拟弹窗：

- 录音/播放停止后不生成模拟横幅；保留识别文字、取消迟到回调和不自动发送/重启。
  真实中断保留简短用户提示，真实权限/保存失败不能被隐藏。
- 相机保留普通“拍摄已暂停”状态和重新开启；取景流确实停止，确认中的照片不丢失。
- 运动直接暂停并使用原“继续/结束”操作，不生成说明卡。睡眠保持原开始时间和持续
  计时，外部事件不推断夜醒，支持连续再次模拟，不依赖手机里的“返回”按钮解锁。
- 专注模拟停音频/常亮/计时，仍留在沉浸页，用正常播放键恢复；不写真实中断次数。
  常亮恢复 effect 跟随开始/暂停状态，真实中断原因记录弹窗仍保留。
- 到点提醒预览展示普通提醒正文，不在手机标题附“模拟”；预览失败只回传外侧，不
  污染手机提醒设置的真实错误栏。模拟执行结果统一显示在桌面右侧控制台。
- 删除已无消费者的PreviewInterruptionNotice组件和对应样式，Git可恢复。不删除
  任何用户文件、素材或账号数据。开发seed工具仍只在本地DEV且显式参数下启用。

收到追加要求时，上一轮verify在lint阶段被主动中止（不是通过/崩溃）。其后的
`verify-final.log`停于键盘代理测试选择器：同时匹配五个隐藏/活动表单按钮，已改为
只匹配活动form，没有为此改APP。`verify-complete.log`完整重跑已结束并输出
`Verification completed.`；`auth-final.log`生产认证合同通过，未检查实际SMTP/OTP送达。
媒体专项`media-final.log`通过桌面+四手机视口，增加通话中断转写保留/无自动发送。
先前360聊天截图位于入场动画起点；新增opacity=1、全框入屏和命中断言后重截，输入栏
完整。不能将瞬时截图误判为稳定布局。`reminders-final.log`五尺寸通过，预览失败仅在
外侧回报，未广播到产品设置错误栏。上述本地fixture均不是物理设备或AI可用性证明。
本轮不操作Codex内置浏览器，重型验证始终串行；不部署后端或修改账号健康数据。

额外交互回归先修正旧相机路径的测试（共享文件输入、CameraCapture关闭/转相册），
随后发现真实面部返回路由缺陷：从总览开启相机只显示编辑器却未登记editor路由。
已补登记并增加URL断言，保留结果页返回面部总览的实际点击检查，不放宽返回规则。
设备连接界面的“运行环境/网页预览/模拟器”改为设备状态和 iPhone 客户端连接说明，
没有删除健康数据授权失败或更改同步逻辑。上述末尾改动晚于完整verify。
`interaction-final.log`完整11组通过，包括相机关闭/分析结果返回、语音取消保留、
附件确认和退出。此前语音待办测试未清空上一例草稿，把正常追加转写误报成错误；
仅在验证取消保留之后清空测试输入，未修改APP转写行为。

### §87–88 v158最终矩阵与发布收据

- 功能源码`2ae926b0eeeebcb9c2f5e64fd1353dc8347b92a7`干净推送GitHub及Sites；最终
  `release-final/report.json`为passed:true、incomplete:false、errors:[]，22组各121项，
  共2662项（99内容状态+22加载状态）。运行期APP diff为空，未拼接旧版本截图。
  证据根目录为`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\all-pages-responsive`。
- 人工复核最终聊天、饮食、专注等跨尺寸截图；未声称人工逐张看完2662图。375饮食
  长输入原截图在异步增高后不是实际滚动末尾，故不作为末尾字段可达证明。补充
  `diet-scroll-end/report.json`在最终代码的22组尺寸逐一点击/填写四个营养字段和自评，
  验证真实滚到底、保存按钮在卡片内且可命中，全部通过。全部Supabase请求被此本地
  补证脚本拦截，未提交记录。主代理已查看375的纠正截图；没有为截图时机改APP。
- 最终lint、11组interaction、完整2662矩阵、两个干净源码构建及生产认证合同通过；
  完整verify先前已通过，末尾面部路由/设备文案修改另由上述最终测试覆盖。
- Sites v158发布succeeded；Pages工作流成功，IDs见§2.2。Windows插件build/package
  入口仍有npm-cli/Bash路径兼容错误，使用仓库build、官方prepare-site-build和原生tar。
  79个生成文件单向复制，73个assets与Sites逐文件hash一致。
- 清理旧生成资源的复合命令被环境策略拒绝，命令未执行。之后仅复制新版文件，
  **未绕过策略删除**；镜像保留21个旧hash资源（94个assets中73个为当前版），不再由
  当前入口引用。原始素材、用户数据均未删除，旧资源清理仍待后续处理。
- 安全启动器AllPageLayout退出0，最终`apps/web-mobile/public/public.json`为passed:true：授权cz91账号
  两站实际表单登录、身份及canonical域名核对、公开demo不能绕过登录。每站4基础视口
  加iPhone17桌面画布，12个页面状态共60项，两站120项；关键JS/CSS逐一与本地hash一致。
  Pages公开source.json同时匹配v158和功能SHA。每站healthWrites:0，未提交测试对话。
- 桌面录音使用明确的SpeechRecognition设备fixture，实际点击外侧来电按钮，检查
  录音停止、文字保留、手机无模拟横幅、右侧有执行结果。主代理已实际看过两站最终
  全屏截图；全部浏览器context、浏览器和启动器临时凭据均已清理。
- 首轮结构检查虽通过，人工发现测试把greeting的single-row POST响应错误地模拟成
  空数组，导致空消息/Invalid Date。`public-first-pass`保留这份不足证据。随后只改
  QA隔离响应为APP请求的规则问候语+合法时间，增加非空正文/有效时间断言，两站完整
  重跑通过；不改APP、不写真实聊天、不冒称这是模型生成。此次只提交QA/交接收据，
  不为未改变的APP产物再部署。
- 真实AI调用被此次视觉QA明确隔离（aiTested:false）；§81四模块公开总览主句与其余
  AI遗留问题没有因此解决。物理iPhone/Safari、系统键盘/文字缩放和来电/锁屏仍待实测；
  §87列出的矩阵外状态、专注8–9px/饮食约10px辅助标签可读性及21个旧部署资源仍待处理。

## 89. 独立手机系统预览层

用户要求开发网页提供手机主屏幕、锁屏和系统来电/通知，而非把模拟开发说明塞入NAVA。
本轮只改前端预览与原生打包隔离，不改数据库、Edge Function或账号健康记录。

- 新增PhoneSystemPreview与纯phoneTransition状态机。主屏幕保留一个页面，其他系统
  应用只有可点击反馈，NAVA图标返回仍挂载的原页面。NAVA使用既有原生AppIcon；系统
  应用参考素材来自Apple官方iOS18指南，来源见assets/preview-system/SOURCES.md。
- 解锁/后台主屏幕来电为横幅，可展开；锁屏/熄屏来电亮屏并显示全屏+拖动接听。
  来电者为NAVA。接听计时、挂断、静音/扬声器状态、键盘、侧键单击静音/双击拒接、
  无应答45秒超时均在本机模拟，不拨号/发短信。以iOS18默认来电样式为明确基线，
  不宣称复刻所有iOS版本、联系人海报/地区差异或通过真机通信测试。
- 右侧来电、通知、后台不再依赖已登录或正在活动；主动分心仍只在专注运行时可用。
  活动中断复用原preview合同；状态覆盖时真实APP/portal隐藏且inert，保留会话/草稿。
  底部上滑回主屏幕，锁屏上滑解锁；不伪称通过Face ID。普通系统通知正文保留，
  模拟结果只回报外侧。独立提醒仍读取保存的偏好与真实记录，不制造收件箱/健康记录。
- `build:native`构建期alias移除桌面组件、状态机与模拟事件服务，移除桌面CSS，
  `cap:sync`改用该构建；不是只隐藏按钮。`native-preview:test`验证JS/CSS中没有
  指定模拟代码、控件、事件及专用图标。真实Capacitor生命周期/本地通知继续保留。
- 增加phone-system:test、phone-system:visual及native-preview:test；现有活动专项
  按新语义验证“事件始终可用/活动只中断一次”，处理模拟电话后再操作原活动，不再
  以按钮禁用代替幂等校验。安全启动器PhoneSystem为只读双站实际登录+系统层专项，
  不调用真实AI、不写健康记录。所有浏览器测试串行，不操作Codex内置浏览器。

完整`npm run verify`已通过，包含相机、录音/播放、运动/睡眠、专注中断、22视口
记录卡片、四视口编辑器、通知合同与原生项目合同；日志位于
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\App-Checks\phone-system-preview\verify.log`。
独立提醒四移动视口通过，桌面首轮暴露真实缺陷：AuthBootstrap短暂重叠两个壳，
旧实例cleanup删除新实例html标记，令通知错误回退到APP内横幅。增加实例所有权
保护，桌面专项重跑通过，明确断言新壳标记、系统横幅、无旧横幅及早餐精确跳转。
修复后最终系统矩阵132状态通过（18机型各7态、登录前/后交互、4移动视口排除），
src起止指纹一致，errors为空；包含鼠标实际拖动接听/上滑及草稿保留。
最终lint、生产认证合同、原生构建与37个JS/CSS产物排除检查通过。实际人工查看
横幅、锁屏来电、接通及锁屏通知等最终截图，不声称逐张人工看完132图。
证据为上述根目录的report.json、native-exclusion.json及独立提醒目录收据。
v159已发布两站，原生Sites回执succeeded、Pages工作流success；锚点见§2.2。
构建来自同一干净且已推送的功能源码；74个assets逐文件hash一致；80个生成文件
单向复制至Pages镜像，没有删除旧资源；当前镜像有44个不由本版入口引用的旧hash
资源，清理仍是单独待办（未绕过此前删除限制）。
安全启动器PhoneSystem已退出0，`phone-system-preview/public/public.json`为passed:true：
授权cz91账号两站实际表单登录、身份及canonical项目核验、公开demo绕过被拒绝；
每站61项（12页面×5尺寸+系统层专项），healthWrites均0，aiTested:false。
线上验证横幅/锁屏来电、接听挂断、主屏幕占位应用、通知解锁跳转及原草稿保留。
人工首轮发现主屏幕截图早于外链图标加载，补充PNG逐文件hash校验与浏览器成功解码
断言；未修改APP，双站完整重跑122项成功，两站最终截图均确认图标完整。
主代理已查看两站最终来电/主屏幕截图；浏览器context、进程及安全启动器凭据均由
finally清理。这次只提交QA/交接收据，不为未改变的APP产物重复发布。
历史AI总览、56日FDNB、真机系统送达和§87矩阵外分支没有被本次工作“顺带完成”。

本节后续文案清理：按用户截图删除右侧“系统事件随时可用…”、“仅网页测试…”
两段常驻说明，删除搜索/系统占位图标点击后的“只有图标按压反馈…”输出；保留
按钮、CSS按压反馈、系统模拟逻辑及其他实际事件结果。专项测试增加三段文字缺席
与搜索/天气/设置点击不产生新说明的断言。desktop-simulator:visual的24个状态已通过，
覆盖4种桌面宽度和4种移动视口隐藏边界；1920与700桌面最终截图已人工查看。
完整`npm run verify`及`npm run auth:verify:production`退出0，日志在
`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\preview-copy-cleanup`；本轮只清理文案，
不改账号数据、AI或后台接口。
v160双站发布成功，IDs与同一干净已推送源码见§2.2。两个产物的74个assets逐文件
hash一致，80个文件单向复制至Pages；未删除旧资源，镜像现保留64个非当前版hash资源。
安全启动器PhoneSystem最终退出0，`phone-system-preview/public/public.json`
为passed:true：两站真实登录、canonical项目及禁止公开demo核验，61项/站共122项，
healthWrites均0、aiTested:false；包含搜索点击后三段文字缺席断言。主代理已查看
两站最终主屏幕来电截图，侧栏没有三段说明；按钮、实际事件结果及按压反馈保留。
浏览器及凭据由finally清理；全程串行外部Chromium，未操作Codex内置浏览器。
本次三处文案已全部处理，既有AI、真机及旧部署资源清理待办未变。

### 系统桌面图标视觉修正

旧版使用约60px的Apple指南说明图，部分自带浅色轮廓，叠加统一白底后产生白圈。
现改用Apple官方Apps页面经典素材原文件（128/144px，实际图标100px），CSS只框定
透明展示边距，不做截图放大或伪造高清；素材来源和限制见preview-system/SOURCES.md。
邮件参照官方iOS18主屏幕用扁平矢量信封，未采用营销页的阴影信封；NAVA图标不改。
统一透明底、可见尺寸、圆角与弱投影，角标在裁切层外保留。日历使用“周三”等本地
短星期名与本地日期，按图标大小约束字号/内距，不再贴顶。只改预览视觉，不改系统
事件行为、账号、AI或数据库；仍不宣称逐像素iOS还原，时钟仍是静态参考图标。
专项新增18机型图标解码/尺寸/透明底/日历内距检查，双站验收增加全部图标hash核验。
`phone-system:visual`132状态通过，18机型均包含新版图标解码、等宽高、透明底及
日历内距断言；已人工查看17、16 Pro、14机型的最终截图，并逐个查看替换素材。
`npm run verify`首轮在mascot:visual的networkidle导航30秒超时，非断言失败；原样
单独复跑通过（4尺寸、15片段），未改APP或放宽测试。保持源码不变，从原verify.ps1
第6阶段继续到最后，全部通过；不能把首轮命令记为退出0。生产认证合同与原生排除
37个JS/CSS产物通过。日志为`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\phone-icon-refresh`
中的verify.log、mascot-retry.log、verify-continuation.log、auth.log、native.log。
图标矩阵仍在phone-system-preview/report.json；全过程串行外部浏览器，未操作内置
浏览器，检查时可用内存13GB以上。
v161双站发布成功，图标功能源码为`34011f1`；同一干净已push源码构建的80个assets
逐文件一致，86个生成文件单向复制至Pages，仍未删除旧资源（现保留86个旧hash）。
安全PhoneSystem线上验收退出0，两站各61项、共122项通过；真实登录、canonical项目、
公开demo拒绝、每站14个关键JS/CSS/PNG的hash与本地产物一致，内联图标由JS覆盖。
healthWrites:0、aiTested:false；线上图标均成功解码且自然宽度≥128，日历短星期、
两处邮件矢量及非日历透明底断言通过。已人工查看两站home-icons.png，白圈消失，
日历内距和图标边界一致。收据仍为phone-system-preview/public/public.json。
账号临时凭据、浏览器由finally清理；未操作内置浏览器。此轮视觉范围已完成，不代表
逐像素原生iOS实现；静态时钟图标、既有AI与真机待办、旧部署资源清理边界未改变。

### 加载占位留白与积分商城首屏收紧（v251）

- 健康报告、成长任务和日报加载态改为按可用高度分配占位卡：高屏拉伸同构卡片，
  矮屏压缩最小卡高；四个要求视口中，最后一个可见占位模块距浮动导航上缘为
  `0.86–16px`，不再把剩余高度集中成底部大块留白。
- 积分商城仅收紧顶部横幅底部内距与四分类入口纵向内距，各减少少量像素，未改
  商品图比例、商品卡信息和导航位置。`430x932` 首屏第一排商品底边距导航上缘
  `22.875px`，完整可见；更矮视口继续按可滚动商品页处理，不压扁商品图片。
- `capture-figma-pages.mjs` 新增三类一屏加载态 `0–18px` 导航间距门禁；商城视觉
  门禁新增高屏首排商品至少 `18px` 可见间距。一次性完成页的自动测试清理改为向
  父窗口派发 Escape，避免等待尚未挂载的 iframe Continue 按钮。
- 已通过：四视口 skeleton-only（88 状态）、shop:test（11 项）、shop:visual 全矩阵、
  media-feedback:visual（5 尺寸）、camera:visual（8 状态）、`npm run build`、
  `npm run auth:verify:production`。完整 `npm run verify` 已执行但未通过：在上述媒体与
  相机阶段通过后，既有 external-preview:visual 夹具未加载 `.sports-plan-actions`，
  页面同时出现一次性完成层；该失败不涉及本次 CSS，不能记作全量通过。
- v251 已从同一干净、已推送源码提交 `a3f6e3831fd868236fda84444bcec3edec0ea922`
  发布双站。ChatGPT Sites 版本
  `appgprj_6a5de710811c8191af8ce2681358d518~appgver_4934136285588191840ae20f9b53122e`
  部署成功；GitHub Pages 镜像提交为 `3691f42dd7fe6fc1b5270b9dfa9a51307db8c19b`，
  工作流 `38369116126` 为 success。Pages 的 `source.json` 已在线确认 v251 和同一
  source commit；224 个当版文件（71,641,221 bytes）与本地 dist 逐文件 SHA-256
  一致，无 mismatch。
- 发布后三端回归通过：本地、ChatGPT Sites 与 GitHub Pages 共 58 个结果、381 项
  检查、56 张截图；证据位于
  `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\v251-postdeploy`。两站继续使用 canonical
  Supabase 项目和真实登录边界，未新增 demo 绕过、迁移或 Edge Function 发布。

### 小猫衣橱预览、分页与纵向留白（v252–v253）

- 衣橱主预览的三层素材仍使用同一套真实皮肤、饰品和背景数据；通过裁去透明 PNG
  的多余画布并按视口分别缩放，让可见小猫的头部保持原视觉高度，身体与尾巴明显
  放大，脚底只略高于白色搭配摘要，不遮挡摘要。
- 目录区新增真实分页指示器：每页最多 6 件，圆点数量由当前分类的实际页数计算；
  左右滑动会同步当前圆点，圆点本身也可点击跳页。当前不足 6 件的分类只显示一个
  圆点，不伪造空页面；未来增加十几种皮肤、饰品或背景时会自动扩展圆点。
- 底部操作按钮把安全区纳入自身盒模型并增加底部内距；四个要求视口均保持一屏、
  无横向溢出，按钮与底部边界保留 `10–38px` 的最低门禁，真实设备安全区会叠加。
  360 高度下目录卡片略压缩但仍高于 44px 触控要求。
- 已人工查看 360x740、390x844、430x932 的默认/多饰品终稿；`wardrobe:test`
  8 项、`profile:visual` 四视口、lint、生产构建、生产认证合同与canonical共享后端检查均通过。完整
  `npm run verify` 再次运行，媒体五尺寸和相机 8 状态均通过，随后仍停在既有
  external-preview:visual 夹具：记录 iframe 显示“记录未能加载”，因此找不到
  `.sports-plan-actions`，并伴随一次性完成层；该失败与衣橱路由无关，不能记为
  全量通过。
- 衣橱目录现已从每类3–4项扩展为精确的17套皮肤、17件饰品和17个背景。新增
  13套同姿态透明皮肤、14件可独立叠加的透明饰品及13张中央留空的场景图；移动端
  资源统一缩放到640px，背景再以JPEG 86质量压缩，40个新增资源合计6,170,290字节，避免
  直接发布生成原图。所有新增资源均以现有NAVA小猫为基准，不替换角色造型。
- 三类目录现在各有3页（6+6+5），手势横滑和点击圆点均会按页面真实offset更新；
  最后一页不补假条目。新背景既用于缩略图，也作为预览底层图片，角色和饰品保持
  独立层，背景中央装饰不会遮住小猫。四档视觉门禁逐类检查17项、3个页点、第二页
  跳转、13张场景解码，并实际叠加新“星月发夹＋珍珠领结”。
- 追加迁移`202610130003_expand_mascot_wardrobe_catalog.sql`新增40条服务端目录记录。
  该迁移已沿用用户对同一衣橱后端的明确授权选择性应用并登记；生产只读结果为
  皮肤17、可见饰品17、背景17，内部兼容`accessory-none`不显示。linked schema lint
  零错误，历史待定`202609270001`仍未应用；没有创建解锁、改变穿戴或消费积分。
- 功能源码`3cdd7dc6ed7272443d7a2c3620e619e84b09ee82`已干净推送GitHub main和原Sites
  源仓库，并从同一提交发布双站。ChatGPT Sites v252版本
  `appgprj_6a5de710811c8191af8ce2681358d518~appgver_649fb8f1fc308191ba5706a2dbe46f02`，
  deployment `appgdep_6ace0cd4175081918982f8517abce8b3` succeeded；GitHub Pages镜像
  commit `7993053f4ba9c3a2dec41ca2716a4a9c7fdc9924`，workflow `38388100785`
  success。264个当前生成文件共77,823,140字节，与本地Pages产物逐文件SHA-256一致，
  `source.json`指向同一功能源码与v252。发布后门禁通过58个结果、381项检查和56张截图，
  证据位于`Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\v252-postdeploy`；两站继续使用真实登录、
  禁止公开demo绕过并连接canonical Supabase项目。
- v253继续收紧目录分页与底部兑换按钮之间的空白：预览模块改为弹性吸收一屏内的剩余高度，
  不再由`margin-top:auto`把剩余空间全部堆在按钮上方；小猫在360、390和430宽度分档重新锚定并
  同步放大，仍与白色搭配摘要保留呼吸空间。四档门禁新增分页到操作按钮仅`8–18px`的几何合同，
  同时保留按钮底部`10–38px`安全区、无页面溢出、17项三页目录与背景真实解码检查。背景测试改为
  显式等待图片`decode()`，消除刚切换场景时把正常网络解码误判为失败的竞态。
- v253功能源码`c0a328cc93d6edd972f85bff27498e349e037e3b`已推送两个源码远端并发布双站。
  Sites版本`appgprj_6a5de710811c8191af8ce2681358d518~appgver_d814fb6f5f2c819180667b5e8d9da74a`、
  deployment `appgdep_6ace168838f4819180212260659f96da` succeeded；Pages镜像commit
  `f7f4d35f97ab1ab11b3c35dfb2db07d59260acc6`，workflow `38390987275` success。264个当前
  生成文件共77,823,150字节，与本地逐文件SHA-256一致；线上`source.json`指向同一功能源码与
  v253。发布后门禁通过58个结果、381项检查和56张截图，证据位于
  `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\v253-postdeploy`。


### 贝雷帽小猫双眼修正（v265）

- `mist-beret.glb` 不再对原三眼模型做局部贴图覆盖；改用同一批次、同一比例的干净双眼小猫主体与原紫色贝雷帽表面组合，保留鼻子两侧对称的两条闭眼弧线，移除最左侧多余眼睛，也不在脸部留下补丁色块。
- 修正模型经过五视角复核；衣橱仍沿用既有无阴影展示、快速预加载和单配饰模型切换合同。发布资源为 3,348,104 bytes，压缩后主体与帽子合计 75,999 个三角面。
- v265 由已推送功能源码 `6362899066f5d4e8cece3320a37cc93441e3201f` 构建并发布双站。Sites 版本 `appgprj_6a5de710811c8191af8ce2681358d518~appgver_7f5067058eb08191ae8ae472dca96d03` 部署成功；Pages 镜像提交 `3404e55821a1bcd403708fa05dc38dc85fd20acc`，工作流 `39026265189` 成功。两站首页均返回 200，Pages `source.json` 指向 v265 和同一源码；两站贝雷帽 GLB 与本地发布产物 SHA-256 均为 `52c0f023794bbb0305bb538613c8350b4ce917e1c07f23cba28abfd51359582b`。
- `npm run build`、`wardrobe:test` 20 项、`wardrobe:fast-switch:visual`、`wardrobe:layout:visual` 四尺寸和 `auth:verify:production` 通过；快速切换实测 107ms。`wardrobe:motion:visual` 在 Playwright 24 虚拟时钟的 `pauseAt` 抛出 `Cannot fast-forward to the past`，动作首尾与 360° 接缝由同轮单元测试通过，未把该脚本失败记作通过。

## AI 照片暂存、营养独立编辑与完整历史遮罩（2026-10-25，双站 v274 已发布）

- 聊天照片改为先暂存在输入区，最多四张；可继续添加照片和文字，只有点击发送后才并行识别并合并为一张营养确认卡。失败时恢复原照片和文字。
- 食物名称在前端确定性移除括号说明并限制为简短名称；视觉提示词同步要求把配料、外观和不确定性放入 note。提示词源码尚未部署 Edge Function，但线上前端会清理已返回名称。
- 照片营养确认卡可独立修改食物名、份量、千卡、碳水、蛋白质和脂肪；人工修改某一项不会按比例改写其他项，总计只按当前各行重新求和。自然语言明确更正份量仍保留原有换算合同。
- 历史会话遮罩提升到整个 APP 手机框架，覆盖标题栏、内容区和底部安全区；历史面板保持在可视底部。四个目标尺寸均完成截图和几何验证。
- `build`、`lint`、`structured:test`、`auth:verify:production`、营养确认卡四尺寸门禁与历史遮罩四尺寸门禁通过。完整 `npm run verify` 首轮发现旧比例测试与新合同冲突，修正后相关门禁全部通过。
- 功能源码 `58b0c012a17f34f90c55938bc6ce7263ecca852d` 已推送到 main。ChatGPT Sites v274 和 GitHub Pages 镜像已发布；无数据库迁移、生产数据写入、密钥或访问策略变化，未部署 Edge Function。

## TestFlight 真机首轮后的全页面适配修复（2026-11-04）

- 首轮 TestFlight 截图暴露了原生安全区与网页安全区重复计算：`capacitor.config.ts`
  已从 `contentInset: automatic` 改为 `never`。网页继续通过 `viewport-fit=cover` 和
  `env(safe-area-inset-*)` 独占安全区，修复登录页、主页等全屏背景底部白条；
  `cap:sync:ios` 后生成的 `apps/ios/App/App/capacitor.config.json` 已确认同步为 `never`。
- 浮动底部导航不再只依靠超大滚动内距。记录、成长、个人页以及 Today 子页的实际
  滚动视口会在导航上方结束；无底部导航的子页和键盘态会恢复全高。聊天输入栏保留
  额外 WebKit 舍入安全距离，待办键盘态隐藏会遮住提交按钮的分页点。
- 登录/注册/重置密码的上半品牌区收紧，辅助链接改为至少 44px 触控高度并提高禁用
  按钮对比度。主页空组件区改为紧凑单行占位；小猫进场不再额外施加模糊滤镜。
  右侧快捷入口展开后改为带文字标签的紧凑磨砂面板，点击面板外自动关闭。
- 已同步修订布局门禁：衣橱三分类当前各 17 项、每页 4 项，因此真实分页点为 5 个；
  个人页门禁改为验证滚动视口在浮动导航上方截止，而非允许内容常态被导航遮住。
- 视觉/布局证据位于 `Q:\NAVA-Workspace\NAVA-App\Build\TestRuns\App-Checks\mobile-layout`：
  Chromium 安全区矩阵 426 状态、WebKit 425 状态均零失败；26 路由 × 3 皮肤 ×
  4 尺寸共 312 状态通过；9 个关键路由的中间断点扫描 1,134 状态零失败；
  导航 168 项、当前弹层 70 状态、字体放大 24 状态、主页组件 18 个目录机型和个人页
  四尺寸专项均通过。390×844 与 320×568 的 40 个 WebKit 页面截图已生成联系表并人工
  查看；键盘截图的白色下半区是测试保留的虚拟键盘占位，不属于 APP 画布。
- `npm run verify` 完整退出 0；`npm run auth:verify:production`、生产构建、
  `cap:sync:ios`、`ios:release:test`（21 项）和 `ios:release:check` 均通过。
  Windows 仍不能替代真实 iPhone 的系统键盘、状态栏、HealthKit/Watch/通知和耗电验收。
  该段检查完成时尚未上传新 TestFlight 构建；随后已按下节记录生成并上传构建 20。

### 修复版发布与 TestFlight 构建 20

- 上述修复已由源码提交 `6084cea289ab6e22aee98f4a285fc8170a8d464e` 推送到
  `main`。GitHub Actions 工作流 `41701341799` 完成签名、Archive、IPA 导出和上传，
  Apple 已接收 TestFlight `1.0.0 (20)`；云端构建成功不等于苹果已完成处理，构建出现后
  应优先把 20 分配给内部测试组，不再继续使用 17–19 判断本轮修复。
- ChatGPT Sites 已从同一源码发布 v275：版本
  `appgprj_6a5de710811c8191af8ce2681358d518~appgver_65c8b772dbf48191bcb23a941ec7c803`，
  deployment `appgdep_6aea3752dc24819184abe44c289c1e3a` 成功。GitHub Pages 镜像提交
  `88f4c61161aa48b192c3984ff2fcca72869bf42c`，工作流 `41705191236` 成功。
- 两个公开地址均返回 200；390×844 在线冒烟确认登录页可见、APP shell 未越过登录边界、
  页面宽度等于视口宽度。主 JS、CSS、APP chunk 和后端连接 chunk 的 SHA-256 在两站一致；
  后端连接 chunk 仍包含 canonical Supabase 项目标记。未执行数据库迁移、生产数据写入、
  Edge Function 发布或权限策略变更。
- Pages 镜像按当次 `dist` 清除了旧哈希资源并保留 394 个发布文件；391 个静态文件与
  源产物逐文件 SHA-256 一致。签名证书、配置文件和 API Key 只在 CI 临时钥匙串/目录中
  使用，工作流结束已执行清理；仓库未保存签名材料。
