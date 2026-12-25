# 下载

HyperClipFix 只通过 GitHub Releases 发布，安装包同时是模块本体与配置界面，安装后在 LSPosed 中激活即可。

## 当前版本

### v2.0.15 <span class="hcf-badge ok">最新正式版</span>

发布于 2026-12-18 · 适配 HyperOS 4.0.100 与剪贴板和常用语 V5.8.1

<div class="hcf-dl">
  <a class="primary" href="https://github.com/jiangshangwan/ClipboardFix/releases/latest">下载 v2.0.15</a>
  <a class="ghost" href="https://github.com/jiangshangwan/ClipboardFix/releases">全部历史版本</a>
</div>

### v2.1.0 <span class="hcf-badge warn">内测中</span>

新增滑动选词、常用语输入码、超级小爱能力解锁与全局圆角外观、开屏动画。目前处于内部测试阶段，尚未公开发布。

## 国内网络说明

GitHub 直链在国内经常下载很慢甚至中断。建议：

- 优先使用你常用的 GitHub 加速代理，把 Releases 页面地址贴进去
- 模块内置断点续传，网络抖动后可以接着下，不必重头开始
- 安装包约 5.7 MB，正常网络下几秒即可完成

<!-- TODO(运营): 补充国内镜像渠道后删除本注释
     建议渠道：蓝奏云 / 123 云盘 / 自有对象存储（Cloudflare R2）
     注意：镜像包必须与官方签名一致，否则模块会触发「非官方版本」拦截并停用全部功能
-->

## 下载前请确认

| 检查项 | 要求 |
|---|---|
| 系统 | HyperOS 3.0 ~ 4.x |
| Root | 已获取，且为 KernelSU / Magisk / APatch 任一 |
| 框架 | LSPosed，且管理器显示 API 版本 ≥ 102 |
| 组件 | 剪贴板和常用语 ≥ V5.8.1 |

## 只装官方包

模块内置签名校验：**安装包签名与发行版不一致时，会直接停用全部功能并显示「非官方正版 · 注意安全」水印。**

这不是限制，是保护。二改包无法保证没有植入，剪贴板恰好是最不该交给陌生人的数据。

::: tip 关于开源
本项目基于 GPL-3.0 开源，你可以自由下载、阅读、编译、修改，本地私下使用不受限制。但**修改后对外分发必须同样开源**，不允许闭源打包售卖。
:::
