---
title: 下载
---

<div class="hcf-ph">
  <p class="ph-k">下载 · Download</p>
  <h1>下载</h1>
  <p class="ph-lead">HyperClipFix 只通过 GitHub Releases 发布，安装包同时是模块本体与配置界面，安装后在 LSPosed 中激活即可。</p>
  <div class="ph-meta"><span>最新正式版 <b>v2.0.15</b></span><span>安装包 <b>约 5.7 MB</b></span><span>仅 <b>arm64-v8a</b></span><span>GPL-3.0</span></div>
</div>

## 当前版本

### v2.0.15 <span class="hcf-badge ok">最新正式版</span>

发布于 2026-12-18 · 适配 HyperOS 4.0.100 与剪贴板和常用语 V5.8.1

<div class="hcf-dl">
  <a class="primary" href="https://github.com/jiangshangwan/ClipboardFix/releases/latest">下载 v2.0.15</a>
  <a class="ghost" href="https://github.com/jiangshangwan/ClipboardFix/releases">全部历史版本</a>
</div>

<p class="cl-sec">适配</p>

- HyperOS 4.0.100、剪贴板和常用语 V5.8.1

<p class="cl-sec">修复</p>

- HyperOS 3 下无法开启全面屏键盘优化的错误
- 讯飞输入法键帽被裁剪
- 开启手势提示线后百度输入法异常抬高

<p class="cl-sec">优化</p>

- 部分界面动效
- 剪贴板和常用语版本号检测逻辑，改为动态分级提醒

更早版本的完整记录见[更新日志](changelog.html)。

### v2.1.0 <span class="hcf-badge warn">内测中</span>

内测版本不对外提供安装包，更新内容在正式发布时一并公布。

## 下载说明

GitHub 直链在国内经常下载很慢甚至中断。建议：

- 优先使用你常用的 GitHub 加速代理，把 Releases 页面地址贴进去
- 模块内置断点续传，网络抖动后可以接着下，不必重头开始
- 安装包约 5.7 MB，正常网络下几秒即可完成

<!-- TODO(运营): 补充国内镜像渠道后删除本注释
     建议渠道：蓝奏云 / 123 云盘 / 自有对象存储（Cloudflare R2）
     注意：镜像包必须与官方签名一致，否则模块会触发「非官方版本」拦截并停用全部功能
-->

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
