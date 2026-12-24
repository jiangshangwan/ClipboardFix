---
layout: home

hero:
  name: HyperClipFix
  text: 让第三方输入法重新拥有剪贴板
  tagline: HyperOS 3.0 起，系统只给官方输入法开放剪贴板权限。本模块拆开这道白名单，并补上数量、时间、分组与选词。
  image:
    src: /logo.png
    alt: HyperClipFix
  actions:
    - theme: brand
      text: 下载最新版
      link: /download
    - theme: alt
      text: 安装与激活
      link: /guide/install
---

<div class="hcf-section hcf-first">

## 八个能力，一处解决

<div class="hcf-grid">

<div class="hcf-card">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9.5 4V3h5v1"/><path d="M9 10h6M9 14h4"/></svg>
<h3>剪贴板权限解锁</h3>
<p>解除系统对第三方输入法的白名单校验，微信、搜狗、讯飞、百度等输入法恢复复制、粘贴与图文同步。</p>
</div>

<div class="hcf-card">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="12" r="3.2"/><circle cx="15" cy="12" r="3.2"/></svg>
<h3>解除双重限制</h3>
<p>官方限制最多存 20 条、只留 72 小时。开启后条目数量不再封顶，历史记录也不会被时间清空。</p>
</div>

<div class="hcf-card">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="7" width="19" height="10" rx="2"/><path d="M6.5 11h1M10 11h1M13.5 11h1M17 11h1M8 14.5h8"/></svg>
<h3>全面屏键盘优化</h3>
<p>让第三方输入法接入系统键盘功能区，底栏不再是一块和系统风格割裂的自绘区域。</p>
</div>

<div class="hcf-card">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="11" height="11" rx="2"/><rect x="10" y="10" width="11" height="11" rx="2"/></svg>
<h3>置顶与分组</h3>
<p>面板右滑即可置顶常用内容，双击「剪贴板」标签按应用分组，并记住每个分组的展开状态。</p>
</div>

<div class="hcf-card">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h9M4 18h5"/><path d="M16 14.5l3.5 3.5-3.5 3.5"/></svg>
<h3>长按拆字选词</h3>
<p>长按剪贴板条目进入选词界面，逐字点选或滑动提取，只把需要的那几个字送上屏。</p>
</div>

<div class="hcf-card">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2.5L6 13h5l-1 8.5L17 11h-5l1-8.5z"/></svg>
<h3>常用语短码</h3>
<p>给常用语设定短码，在候选栏输入即可直达整段长句，不用每次翻面板复制粘贴。</p>
</div>

<div class="hcf-card">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 4-8 4-8-4 8-4z"/><path d="M4 12l8 4 8-4"/><path d="M4 16.5l8 4 8-4"/></svg>
<h3>面板观感统一</h3>
<p>剪贴板面板与键盘功能区统一色调，可进一步开启柔光玻璃材质，接入系统级高级材质效果。</p>
</div>

<div class="hcf-card">
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11 3l1.7 4.3L17 9l-4.3 1.7L11 15l-1.7-4.3L5 9l4.3-1.7L11 3z"/><path d="M18 14l.9 2.1L21 17l-2.1.9L18 20l-.9-2.1L15 17l2.1-.9L18 14z"/></svg>
<h3>超级小爱解锁</h3>
<p>解除 AI 表达拦截、语音转写审查与机型限制，让键盘侧 AI 能力在更多环境可用。</p>
</div>

</div>
</div>

<div class="hcf-section">

## 问题出在哪

HyperOS 3.0 起，系统组件「剪贴板和常用语」加入了白名单校验：**只有系统内置输入法和超级小爱输入法拥有剪贴板读写权限**，所有第三方输入法一律被挡在外面。

结果就是：换掉官方输入法之后，复制过的东西在键盘里看不到，粘贴需要回桌面长按输入框，跨设备同步的图文也接不上。

HyperClipFix 不改系统，只改这个校验逻辑——按作用域放行，其他行为保持系统原样。

<div class="hcf-warn">
<strong>先说清楚风险。</strong>本模块依赖 Root + LSPosed，属于系统底层修改。在非适配系统上启用可能出现界面异常、输入法进程崩溃，严重时无法开机。使用前请确认你具备 Fastboot 救砖与数据备份能力，并阅读<a href="/legal/disclaimer">免责声明</a>。
</div>

</div>

<div class="hcf-section">

<span class="hcf-eyebrow">Interface</span>

## 实机界面

小米 15 Pro · HyperOS 4 · Android 17。第一张是网页版，**能点、能拨开关、能翻页**，不装模块也能走一遍；后三张是键盘侧真机截图。

<div class="shot-gallery shot-gallery--four">
  <figure class="shot-item demo-item">
    <div class="demo-box">
      <div class="demo-scaler">
        <iframe class="demo-frame" src="demo/index.html" title="HyperClipFix 交互式实机预览" loading="lazy"></iframe>
      </div>
    </div>
    <figcaption>可交互：点开关、翻页试试</figcaption>
  </figure>
  <figure class="shot-item">
    <img src="/shots/04-select.webp" alt="滑动选词" loading="lazy" />
    <figcaption>长按拆字：逐字滑选</figcaption>
  </figure>
  <figure class="shot-item">
    <img src="/shots/05-phrase.webp" alt="常用语短码" loading="lazy" />
    <figcaption>常用语：短码直达长句</figcaption>
  </figure>
  <figure class="shot-item">
    <img src="/shots/06-panel.webp" alt="置顶与加入常用语" loading="lazy" />
    <figcaption>面板右滑：置顶 / 存常用语</figcaption>
  </figure>
</div>

<p class="demo-note">网页版是复刻界面，不是真机投屏；开关状态不保存，刷新即还原。<a href="demo/index.html" target="_blank" rel="noreferrer">全屏打开</a></p>

</div>

<div class="hcf-section">

## 支持范围

| 项目 | 要求 |
|---|---|
| 设备 | 已解锁 BL 并获取 Root 的小米 / 红米设备 |
| 系统 | HyperOS 3.0 ~ HyperOS 4.x（Android 16 ~ 17） |
| 组件 | 剪贴板和常用语 **≥ V5.8.1** |
| 框架 | LSPosed **API 102**（Vector v2.2+ 等），不支持旧 `de.robv.android.xposed` API |

已实测的输入法：微信、搜狗、讯飞、QQ、豆包、百度、网易叭哥说、手心、Gboard。

<div class="hcf-warn">
<strong>两个前置条件，不满足会白折腾。</strong><br />
① 系统「全面屏键盘优化」中必须选择 <strong>多功能键盘</strong>，否则核心开关无法开启；<br />
② 强烈建议关闭 <strong>手势提示线</strong>，否则键盘会被异常抬高、面板底部留白，柔光玻璃也会受影响。
</div>

</div>

<div class="hcf-section">

## 下载

<div class="hcf-dl">
  <a class="primary" href="https://github.com/jiangshangwan/ClipboardFix/releases/latest">前往 GitHub 下载最新版</a>
  <a class="ghost" href="/changelog">查看更新日志</a>
</div>

当前正式版 **v2.0.15**。国内访问 GitHub 较慢时，请优先使用国内镜像渠道（见[下载页](/download)）。

项目永久免费，没有付费版。觉得有用的话，可以[扫码请作者喝杯咖啡](/community#支持项目)。

</div>
