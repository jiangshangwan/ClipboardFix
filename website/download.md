---
title: 下载
---

<div class="hcf-ph">
  <p class="ph-k">下载 · Download</p>
  <h1>下载</h1>
  <p class="ph-lead">最新正式版可直接在本页下载，无需跳转；安装包同时是模块本体与配置界面，安装后在 LSPosed 中激活即可。历史版本仍在 GitHub Releases。</p>
</div>

## 当前版本

<!-- AUTO:DRAFT:START -->
<!-- AUTO:DRAFT:END -->

<!-- AUTO:LATEST:START -->
### v2.1.0 <span class="hcf-badge ok">最新正式版</span>

发布于 2026-12-26 · 安装包 5.79 MB

<div class="hcf-dl">
  <a class="primary" href="https://github.com/jiangshangwan/ClipboardFix/releases/latest">下载 v2.1.0</a>
  <a class="ghost" href="https://github.com/jiangshangwan/ClipboardFix/releases">全部历史版本</a>
</div>

<p class="cl-sec">新增</p>

- 滑动选词：长按剪贴板内的内容进入选词界面，支持滑动选词、点选选词
- 超级小爱输入法全局圆角外观，可在 功能 → 超级小爱输入法 开启
- 超级小爱能力解锁，可在 功能 → 超级小爱输入法 开启
- 常用语输入码，仅支持超级小爱输入法和微信输入法
- 开屏动画
- 新增官方网站，可在 关于 → 官方网站 进入

<p class="cl-sec">修复</p>

- 已置顶的内容在点击上屏后被取消置顶
- Gboard 输入法键盘与功能区空白过大

<p class="cl-sec">优化</p>

- Toast 提示效果
<!-- AUTO:LATEST:END -->

更早版本的完整条目见[更新日志](changelog.html)。

## 下载说明

上面的按钮直接从本站下载，装的就是 GitHub Releases 上那个正式版，逐字节一致（同一签名）。历史版本仍在 [GitHub Releases](https://github.com/jiangshangwan/ClipboardFix/releases)。

- 站内直下走的是 GitHub Pages，跨境链路在晚间容易变慢，按钮下方给了加速线路和 GitHub 直连，随时可切
- 三条线路是同一份包，装之前可以拿页面上的 SHA-256 核一下；对不上就换回官方线路，别装
- 模块内置断点续传，网络抖动后可以接着下，不必重头开始
- 安装包通常 5~6 MB，正常网络下几秒即可完成

::: warning 别用来路不明的第三方站
网上流传的「HyperClipFix 汉化版」「绿色版」都是二改包。模块校验签名，装上去只会停用全部功能并打水印；剪贴板是最不该交给陌生人的数据，请只从本站或 GitHub Releases 下载。
:::

## 环境确认

| 检查项 | 要求 |
|---|---|
| 系统 | HyperOS 3.0 ~ 4.x |
| Root | 已获取，且为 KernelSU / Magisk / APatch 任一 |
| 框架 | LSPosed，且管理器显示 API 版本 ≥ 102 |
| 组件 | 剪贴板和常用语 ≥ V5.8.1 |

## 防盗版提醒

模块内置签名校验：**安装包签名与发行版不一致时，会直接停用全部功能并显示「非官方正版 · 注意安全」水印。**

这不是限制，是保护。二改包无法保证没有植入，剪贴板恰好是最不该交给陌生人的数据。

::: tip 关于开源
本项目基于 GPL-3.0 开源，你可以自由下载、阅读、编译、修改，本地私下使用不受限制。但**修改后对外分发必须同样开源**，不允许闭源打包售卖。
:::
