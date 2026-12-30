# ProjectB · 前端开发工程师作品集

[访问在线作品集](https://makejun168.github.io/ProjectB/) · [技术实践](https://makejun168.github.io/ProjectB/skills.html#architecture) · [运营后台演示](https://makejun168.github.io/ProjectB/#operations)

这个网站记录了我的十年前端开发经历，重点介绍腾讯游戏《手工星球》项目、前端架构改造、工程化建设和 ChatGPT 辅助研发。访客可以在页面里切换资讯栏目、排查模拟的玩家反馈，也可以操作数据表格、ECharts 图表和 Three.js 星球浮岛。

![手工星球项目宣传横幅](assets/sg-banner.jpg)

## 从哪里开始

打开首页后，顶部导航可直达「关于我」「技术能力」「项目经历」和「项目资料」。以下路径都以网站根目录为起点，适合在本地预览或 GitHub Pages 上访问。

| 页面路径 | 可以体验的内容 |
| --- | --- |
| `index.html#about` | 阅读个人介绍，移动指针体验光影和浮岛视角变化，点击第三张卡片进入 3D 场景 |
| `index.html#skills` | 从十张技术卡片进入对应的实践详情 |
| `index.html#work` | 查看《手工星球》和沐春芽的项目经历 |
| `index.html#library` | 切换新闻、公告和活动，体验资讯卡片和分页器 |
| `index.html#resources` | 前往官网、爆料站、TapTap 和哔哩哔哩游戏中心 |
| `index.html#operations` | 在模拟运营后台中查看账号、角色、封禁、游戏邮件和 UGC 记录 |

## 项目经历

### 《手工星球》 · 腾讯游戏 · 2018–2026

八年间，我参与了《手工星球》的前端开发，包括微信小程序和内部运营后台。作品集从玩家和运营人员两个视角展示项目。

- **玩家端**：首页轮播收录游戏宣传图、介绍视频入口和原创插画。微信小程序详情页结合游戏公开资料介绍项目背景。
- **爆料站 UI 组件库**：把分类导航、资讯卡片和分页器组合在一起。示例精选 12 条公开资讯，按新闻、公告、活动分组，每页显示两条。切换栏目会回到第一页。
- **运营后台**：用虚构数据模拟五个业务模块。可以从账号「星野」开始，比较「云帆」和「海盐」所在的区服，再打开游戏邮件，查看建造挑战奖励发给了哪个角色、附件是否已领取。

### 沐春芽 · 广州食为天信息技术有限公司 · 2017–2018

参与儿童营养健康平台的前端开发，工作涉及业务页面搭建、交互实现和日常维护。

## 技术实践

| 主题 | 详情页 | 主要内容 |
| --- | --- | --- |
| 架构与工程化 | `skills.html#architecture` | 用资讯模块说明 React、Module Federation 的模块边界、渐进迁移和 CI/CD 发布检查 |
| AI 辅助研发 | `skills.html#ai` | 结合 ChatGPT 和内部 RAG 业务知识库，从复现分页问题到设计回归用例 |
| API 文档与知识库 | [查看三代方案](https://makejun168.github.io/ProjectB/skills.html#api) | 从 Swagger 自动同步接口定义，到 VitePress 业务文档站，再到 Docmost AI 检索问答 |
| Vue | `skills.html#vue` | 使用响应式状态和计算属性同步栏目、页码与列表 |
| React | `skills.html#react` | 通过父组件协调导航、列表与分页器的数据流 |
| UI 组件库 | `skills.html#library` | 查看组件输入、事件与响应式布局，并跳转至交互演示 |
| 微信小程序 | `skills.html#mini` | 《手工星球》小程序开发经历与游戏背景 |
| 数据表格 | `skills.html#tables` | AG Grid 角色管理，支持搜索、组合筛选、列设置、跨页多选和 CSV 导出 |
| 2D 交互 | `skills.html#charts` | 用 ECharts 对比 7、14、30 天内地图和建筑投稿，切换趋势线和柱状图 |
| 3D 交互 | `skills.html#scene` | 探索 Three.js 浮岛、切换昼夜，使用 ECharts GL 分析一周创作时段，并拆解 CSS 3D 模型 |

## 交互式可视化

- [星球浮岛](https://makejun168.github.io/ProjectB/skills.html#scene) 将主题插画重建为体素场景。拖动旋转、滚轮或双指缩放，也可以聚焦场景后使用方向键和加减键。低层岩石、树木和小屋使用实例化方块绘制，切换昼夜后环境光和窗灯同步变化。
- [玩家创作趋势](https://makejun168.github.io/ProjectB/skills.html#charts) 和浮岛下方的分时图共用模拟数据。2D 视图按天汇总，3D 视图将最后一周拆为每天 8 个时段。切换到平面热力图可比较被前排柱子遮挡的值。
- 场景与图表按需加载。无 WebGL 时，浮岛回退到原始插画，时段图回退到二维热力图。

## 本地运行

项目采用 Vue 3.5.48、单文件组件、Composition API 和 Vite 8 双页面构建。建议使用 Node.js 24。使用 nvm 时可在仓库根目录执行 `nvm use`。开发依赖也包含本地 Node 运行时，供 Git 客户端调用。

```bash
git clone https://github.com/makejun168/ProjectB.git
cd ProjectB
npm ci
npm run dev
```

打开终端显示的地址，默认是 [首页](http://localhost:5173/) 和 [浮岛](http://localhost:5173/skills.html#scene)。执行 `npm run build` 后可用 `npm run preview` 预览 `dist/`。请通过 HTTP 访问，腾讯视频和外部资料链接需要网络。

## 代码结构

| 目录或文件 | 职责 |
| --- | --- |
| `home.entry.html`、`skills.entry.html` | HTML 源模板，分别加载 `src/home.js` 和 `src/skills.js` |
| `src/home/` | 首页导航、轮播与视频、个人介绍、技术卡片、资讯组件和运营后台 |
| `src/skills/Skills.vue` | 根据 URL 片段切换十个技术主题，缓存角色管理表格 |
| `src/skills/PlayerTable.vue` | 按需加载 AG Grid Vue 3，联动过滤、统计、跨页选择与 CSV 导出 |
| `src/skills/Trends.vue`、`TimeChart.vue` | 趋势、柱图和热力图，复用 useChart 管理加载、尺寸和销毁 |
| `src/shared/` | 首页预览与详情页共用浮岛组件、Three.js 建模和镜头控制 |
| `src/data/` | 资讯、运营案例、角色与创作趋势模拟数据 |
| `src/styles/`、`assets/` | 页面样式、本地图片与图标 |
| `scripts/pages.mjs` | 同步与校验根目录发布文件 |
| `bundle/` | Vite 生成的按需加载模块、样式与第三方许可证，保留的原始声明位于 `vendor/` |

## 数据表格

[游戏角色管理](https://makejun168.github.io/ProjectB/skills.html#tables) 使用 [AG Grid Community](https://www.ag-grid.com/javascript-data-grid/) 展示 64 条模拟记录。可组合角色名或 ID、区服、状态和列筛选器，统计卡片汇总全部匹配结果。按住 Shift 点击多个列名进行组合排序。勾选记录后，CSV 只导出所选行，默认导出所有匹配行。筛选条件变更会清空选择并返回第一页。

## 发布前自检

测试会先构建生产版本，并启动本地预览服务器。自动测试需要 Node.js、npm 和本机 Google Chrome。新克隆的工作区运行以下命令安装测试依赖并启用本仓库的 Git 钩子。

```bash
npm ci
npm test
git config --local core.hooksPath .githooks
```

推送到 `main` 或 `gh-pages` 时，`.githooks/pre-push` 会核对待发布版本并执行自检。若桌面 Git 客户端找不到 Node.js，可在仓库目录运行 `git config --local projectb.nodePath "$(command -v node)"`。更换 Node.js 路径后需更新此项。

自检覆盖脚本语法、站内链接、轮播与弹窗、资讯分页、后台记录、技术主题、表格、CSV 内容、图表、浮岛和多尺寸布局。视频测试使用本地模拟响应，验证播放入口和弹窗清理。外部视频服务的实际播放依赖网络和平台状态。

## 维护和发布

- 新增技术主题时，在 `src/home/SkillCards.vue` 添加指向 `skills.html#主题名` 的卡片，在 `src/skills/Skills.vue` 的 topics 中注册对应的组件，并设置同名 `data-topic`。
- 更新资讯时，修改 `src/data/news.json`，并核对分类、日期、图片路径和原文链接。后台演示使用本地记录，不连接生产系统。
- 发布前检查手机和桌面布局，确认栏目切换、分页边界、弹窗关闭、详情页直达链接以及键盘操作正常。
- 执行 `npm run pages` 更新根目录下的 `index.html`、`skills.html` 和 `bundle/`。将生成文件与源码一起提交。推送钩子会重新构建，逐个比对发布文件并执行浏览器测试。
- 本项目使用 `main` 管理源码，GitHub Pages 从 `gh-pages` 根目录发布。完成本地提交后，可用 `git push --atomic origin main:main main:gh-pages` 同步两个分支。可在 [Actions](https://github.com/makejun168/ProjectB/actions) 查看构建结果。

## 资料来源与许可

游戏资料来自[《手工星球》官网](https://sgxq.qq.com/)、[官方爆料站](https://sgxq.qq.com/web202206/news.html)及 [TapTap 游戏页](https://www.taptap.cn/app/85859)。运营演示参考了 [Roblox 封禁管理](https://create.roblox.com/docs/production/bans)、[Unity 游戏邮件](https://docs.unity.com/zh-cn/services/solutions/in-game-mailbox)和 [PlayFab UGC 审核](https://learn.microsoft.com/en-us/gaming/playfab/economy-monetization/economy-v2/ugc/moderation)的公开文档。

项目代码采用 [MIT 许可证](LICENSE)。游戏宣传素材、商标、第三方图标和视频的权利归各自权利人所有。
