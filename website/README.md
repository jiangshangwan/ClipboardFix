# HyperClipFix 官方站点

VitePress 构建的静态站点，托管在 GitHub Pages。**不需要服务器。**

## 本地预览

```bash
npm install
npm run dev        # 打开 http://localhost:5173
```

改 `*.md` 会热更新，不用重启。

## 构建

```bash
npm run build      # 产物在 .vitepress/dist
npm run preview    # 预览构建结果
```

## 目录结构

```
.
├── .github/workflows/deploy-pages.yml   # 自动部署工作流
├── .vitepress/
│   ├── config.mts                       # 导航、侧边栏、搜索配置
│   └── theme/
│       ├── index.ts
│       └── custom.css                   # 全站样式（改了这里全站生效）
├── index.md                             # 首页
├── download.md                          # 下载页
├── changelog.md                         # 更新日志
├── community.md                         # 社群
├── guide/
│   ├── install.md                       # 安装与激活
│   ├── features.md                      # 功能清单
│   └── faq.md                           # 常见问题
├── legal/
│   ├── user-agreement.md                # 用户协议
│   ├── disclaimer.md                    # 免责声明
│   └── privacy.md                       # 隐私政策
└── public/
    ├── CNAME                            # 自定义域名，构建后随产物发布
    ├── robots.txt
    ├── og.png                           # 社交分享卡片 1200×630
    ├── favicon.ico / icon-192.png / icon-512.png / apple-touch-icon.png
    ├── logo.png
    └── shots/                           # 实机截图 01-home … 07-settings（1000 宽透明底 WebP，按 gallery 顺序取用）
```

站点有两种部署形态，由 `config.mts` 顶部的 `SHAPE` 常量决定：

| SHAPE | 访问地址 | base |
|---|---|---|
| `'project'`（当前） | `https://jiangshangwan.github.io/ClipboardFix/` | `/ClipboardFix/` |
| `'domain'` | `https://你的域名/` | `/` |

`SITE` 与 `BASE` 都由 `SHAPE` 推导，切换时只改这一行。切到 `'domain'` 时还要补 `public/CNAME`（内容为域名）并改 `public/robots.txt` 里的 Sitemap 地址。

## 部署到 GitHub Pages

### 1. 新建仓库并推送

建议单独建一个**公开**仓库（如 `hyperclipfix-site`），不要塞进源码仓库。原因：Pages 在私有仓库上需要付费账号，且站点和源码发布节奏不同。

```bash
git init
git add .
git commit -m "init site"
git branch -M main
git remote add origin https://github.com/jiangshangwan/hyperclipfix-site.git
git push -u origin main
```

### 2. 打开 Pages

仓库 → **Settings → Pages → Source** 选择 **GitHub Actions**。

推送到 `main` 后工作流自动跑完，站点地址为：

```
https://jiangshangwan.github.io/hyperclipfix-site/
```

### 3. 换成独立域名（可选）

项目路径版地址在国内访问不稳定。想要一个像样的入口又不想花钱，用 DigitalPlat 的免费二级域名：

1. 打开 https://dash.domain.digitalplat.org ，用 GitHub 账号登录，无需实名与信用卡
2. 左侧「注册」，填前缀 + 选后缀（推荐 `.dpdns.org` 或 `.us.kg`），查询可用后提交
3. 它不提供解析，需要把 NS 托管到 Cloudflare：先用 https://dash.cloudflare.com 免费注册，添加站点，拿到两个 `xxx.ns.cloudflare.com`
4. 回到 DigitalPlat 把这俩 NS 填进去，几分钟后 Cloudflare 显示已激活
5. Cloudflare DNS 里加一条：`CNAME` → 名称你选的前缀 → 目标 `jiangshangwan.github.io`（**不要**带 `/ClipboardFix`），代理状态先设 **DNS only 灰色云朵**
6. GitHub 仓库 Settings → Pages → Custom domain 填这个域名。**不要**在这里直接填，先把下面的 `SHAPE` 改了推上去，两边域名不一致会导致 301 循环

改代码：

```
const SHAPE: 'project' | 'domain' = 'domain'
const SITE = SHAPE === 'domain' ? 'https://你的域名' : ...
```

同时新增 `public/CNAME`（一行域名），并把 `public/robots.txt` 的 Sitemap 改成新域名。推送后等 Actions 跑完，回 Pages 勾 **Enforce HTTPS**。

::: tip 什么时候再开 Cloudflare 橙云
证书签发完成（Pages 显示 Certificate active）之后再点亮橙云，SSL/TLS 模式选 **Full**。顺序反了会 503 或重定向循环。
:::

## 内容维护约定

| 场景 | 改哪里 |
|---|---|
| 发新版本 | **不用改**，见下方「版本信息自动同步」；排版不满意再用手写覆盖 |
| 功能有增减 | `guide/features.md`；首页 `index.md` 的能力卡片 |
| 适配范围变化 | `guide/install.md` 的环境要求表；首页「支持范围」 |
| 换截图 | 覆盖 `public/shots/<同名>.webp`（1000×2139，透明底），`index.md` 里画廊是 6 列网格，点击可放大 |
| 改文案或配色 | `.vitepress/theme/custom.css` |

## 版本信息自动同步

构建前会跑 `scripts/sync-release.mjs`，用 `GITHUB_TOKEN` 读本仓库的 Releases，把版本号、发布日期、安装包体积、条目写进这几个标记区：

| 文件 | 标记 | 写入内容 |
|---|---|---|
| `changelog.md` | `AUTO:LATEST` | 最新正式版：版本号 + 徽标 + 日期 + 完整条目 |
| `changelog.md` | `AUTO:DRAFT` | 内测版：只有版本号和「内测中」，不写任何条目 |
| `download.md` | `AUTO:LATEST` | 最新正式版：版本号、日期、包体积、下载按钮、条目 |
| `download.md` | `AUTO:DRAFT` | 内测版提示条 |
| `index.md`、`public/homepage.html` | `AUTO:VERSION` | 当前正式版版本号 |

站内直下：构建前 `scripts/fetch-release-apk.mjs` 会把最新正式版的 APK 取到 `public/downloads/`（`*.apk` 已被 gitignore，不进仓库），于是下载按钮指向 `downloads/<资产名>`，用户在本站域名就能下完、不用跳 GitHub。取包失败或本地开发环境下，按钮自动回落到 `releases/latest`。产物里的 APK 与 Release 资产逐字节一致（同一 sha256）。

几条规则：

- **标记区不要手改**，改了下次构建会被覆盖；标记之外随便写。
- 想控制某一版的排版，在 `.vitepress/release-notes/<tag>.md` 放这个版本的条目 HTML（`<p class="cl-sec">新增</p>` + `- 条目` 的形式），脚本会优先用它，不再解析 Release 正文。
- 草稿（draft）Release 的正文**永远不会**进入站点或构建日志，只取版本号。GitHub 也不会为草稿触发 workflow，内测状态靠每小时的定时构建同步。
- 脚本失败（无 token、限流、格式不认识）一律保持页面原样并让构建继续，不会因为 Release 读不到导致整站发不出去。
- 事件触发：`release: published / released / edited / unpublished / deleted`，加上 `schedule`（每小时）和 `workflow_dispatch` 兜底。

## 已知待补

- `download.md` 里的国内镜像渠道（蓝奏云 / 123 云盘），补好后删掉文件里的 TODO 注释
- `community.md` 里的 Telegram 频道直链与爱发电主页

## 许可

站点文案与截图版权归 江上晚 (jiangshangwan) 所有，代码部分沿用项目 GPL-3.0。
