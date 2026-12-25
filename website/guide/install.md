---
title: 安装与激活
---

<div class="hcf-ph">
  <p class="ph-k">指南 · Guide</p>
  <h1>安装与激活</h1>
  <p class="ph-lead">装包、勾作用域、重启生效。四个作用域缺一个，剪贴板权限就放不出去。</p>
  <div class="ph-meta"><span>HyperOS <b>3.0 ~ 4.x</b></span><span>需 Root 与 LSPosed <b>API 102</b></span><span>组件 <b>≥ V5.8.1</b></span><span>全程约 <b>5 分钟</b></span></div>
</div>

## 环境要求

| 项目 | 要求 | 说明 |
|---|---|---|
| 设备 | 小米 / 红米 | 已解锁 Bootloader 并获取 Root |
| 系统 | HyperOS **3.0 ~ 4.x** | Android 16 ~ 17 |
| 组件 | 剪贴板和常用语 **≥ V5.8.1** | 低于此版本模块主页会提示「需更新」 |
| 框架 | LSPosed **API 102** | 如 Vector v2.2+；不支持旧 `de.robv.android.xposed` API |

::: warning 友情提示：
模块基于 HyperOS 4 与「剪贴板和常用语 V5.8.1」开发，向下兼容 HyperOS 3。但如果你的组件版本低于 V5.8.1，系统版本低于 HyperOS 4，模块部分功能可能存在异常，请自行考虑是否升级，恕不单独适配！
:::

## 第一步：激活模块

1. 安装 APK
2. 打开 LSPosed 管理器，进入「模块」列表
3. 勾选 **HyperClipFix**，启用模块

## 第二步：勾选作用域（四个，缺一不可）

<div class="hcf-scopes">
  <div class="hcf-scope is-core">
    <div class="sc-h"><strong>剪贴板和常用语</strong><code>com.miui.phrase</code></div>
    <p>剪贴板读写权限修复（核心）</p>
  </div>
  <div class="hcf-scope">
    <div class="sc-h"><strong>当前使用的第三方输入法</strong><code>com.tencent.wetype</code></div>
    <p>全面屏键盘优化、键盘布局下沉。示例为微信输入法，请勾选你实际使用的那一个</p>
  </div>
  <div class="hcf-scope">
    <div class="sc-h"><strong>系统框架</strong><code>system</code></div>
    <p>输入法权限放行</p>
  </div>
  <div class="hcf-scope">
    <div class="sc-h"><strong>设备互联</strong><code>com.milink.service</code></div>
    <p>跨设备图文内容同步</p>
  </div>
</div>

## 第三步：激活功能

如果您是首次使用，请在功能页开启您需要的功能后，在模块设置 → 重启/重载进程 → 重启手机。该功能需要 Root 权限，请给予权限后操作！

<figure class="doc-figure">
  <img src="/shots/07-settings.webp" alt="模块设置页" loading="lazy" />
  <figcaption>设置 → 重启/重载进程</figcaption>
</figure>

## 常见激活失败原因

| 现象 | 原因 |
|---|---|
| 模块显示「未启用」 | LSPosed 中没启用本模块，启用后退出本模块重新打开即可 |
| 开关点不动或自动弹回 | 系统没选「多功能键盘」；或模块未启用（功能页会整体置灰） |
| 复制有记录但剪贴板看不到 | 漏勾选了必要作用域，请到 LSPosed 重新勾选 |
| 跨设备图文粘贴失败 | 没勾 `com.milink.service` |
| 主页显示「需更新」 | 剪贴板和常用语组件版本低于 V5.8.1 |

更多问题见[常见问题](/guide/faq)。
