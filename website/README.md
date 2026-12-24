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
    └── shots/                           # 实机截图 1–6
```

站点根域名固定为 `https://hyperclipfix.com`，已在三处生效：`config.mts` 的 `SITE`（canonical / og:url / sitemap）、`public/CNAME`、`public/robots.txt` 的 Sitemap 行。**换域名必须三处一起改。**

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

### 3. 绑定 hyperclipfix.com

`public/CNAME` 已经是 `hyperclipfix.com`，推上去后 Settings → Pages 会自动识别为 Custom domain。

**第 1 步：域名商处改 NS，托管到 Cloudflare**（国内访问必须走 Cloudflare，直连 GitHub 的 A 记录经常被墙）

在域名商把 nameserver 改成 Cloudflare 给的两个（形如 `xxx.ns.cloudflare.com`），等生效。

**第 2 步：Cloudflare DNS 加记录**

| 类型 | 名称 | 内容 | 代理状态 |
|---|---|---|---|
| A | `@` | `185.199.108.153` | 已代理（橙云） |
| A | `@` | `185.199.109.153` | 已代理（橙云） |
| A | `@` | `185.199.110.153` | 已代理（橙云） |
| A | `@` | `185.199.111.153` | 已代理（橙云） |
| CNAME | `www` | `hyperclipfix.com` | 已代理（橙云） |

**第 3 步：Cloudflare SSL/TLS 模式设为 `Full`**（不要用 Flexible，否则会无限重定向）

**第 4 步：** 回 GitHub Pages 勾选 **Enforce HTTPS**。Cloudflare 橙云状态下 GitHub 的证书校验可能一直 pending，此时保持 Cloudflare 的 SSL 为 Full，站点照样能开，证书在 Cloudflare 边缘生效。

::: tip 为什么不用 Vercel
VitePress 静态站两边都能放。选 GitHub Pages 是因为代码本来就在 GitHub，Actions 构建零成本；Cloudflare 只做 DNS 和 CDN，不参与构建。
:::

## 内容维护约定

| 场景 | 改哪里 |
|---|---|
| 发新版本 | `changelog.md` 顶部加一节；`download.md` 更新版本号与日期 |
| 功能有增减 | `guide/features.md`；首页 `index.md` 的能力卡片 |
| 适配范围变化 | `guide/install.md` 的环境要求表；首页「支持范围」 |
| 换截图 | 覆盖 `public/shots/*.jpg`，文件名保持不变 |
| 改文案或配色 | `.vitepress/theme/custom.css` |

## 已知待补

- `download.md` 里的国内镜像渠道（蓝奏云 / 123 云盘），补好后删掉文件里的 TODO 注释
- `community.md` 里的 Telegram 频道直链与爱发电主页

## 许可

站点文案与截图版权归 江上晚 (jiangshangwan) 所有，代码部分沿用项目 GPL-3.0。
