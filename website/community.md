# 社群

遇到问题先看[常见问题](/guide/faq)，大部分情况那里已经有答案。确实需要反馈时，去下面任意渠道。

## 反馈渠道

| 渠道 | 地址 | 适合 |
|---|---|---|
| **QQ 交流群** | [加入群聊 1124180635](https://qun.qq.com/universal-share/share?ac=1&authKey=UzK4LAt%2B2Lg3xshN1AF2GY0K8D%2Fqo3wD6Y0Hn1aturx2dhuR3ED3NFCq8s6ZAmrl&busi_data=eyJncm91cENvZGUiOiIxMTI0MTgwNjM1IiwidG9rZW4iOiJOWWE3RE5XcE9tMTI5SGtMRFNrcGF4Wi9hcE9wdlJDbUQ4cHcvU08vYlF4c3ZlUUtxWlhiYmRQdGJNSU1JalBvIiwidWluIjoiOTAzNzU1MzQ1In0%3D&data=e9KDo0FHZWGB_k0pVQfB-guEvu55ZBSomL-ql1Daq8os18WLI_-VppwYWQqbiDvGuwyLx1ol5PLFkx1kOBx4Jw&svctype=4&tempid=h5_group_info) | 快速提问、互相排查 |
| **酷安** | [@江上晚](https://www.coolapk.com/u/3019478) | 版本讨论、使用体验 |
| **微博** | [@李十六的日记本](https://weibo.com/u/3725737792) | 版本公告、动态 |
| **GitHub** | [jiangshangwan/ClipboardFix](https://github.com/jiangshangwan/ClipboardFix) | 发版记录、源码 |
| **Telegram** | 频道入口见模块「关于 → 社群讨论」 | 版本推送、文件下载 |

<!-- TODO(运营): 补上 Telegram 频道直链与爱发电主页，替换上表最后一行 -->

## 团队

<div class="team">
  <a class="team-member" href="https://www.coolapk.com/u/3019478" target="_blank" rel="noreferrer">
    <img src="/team-jiangshangwan.webp" alt="江上晚" loading="lazy" />
    <div class="team-meta">
      <strong>江上晚</strong>
      <span>开发者 · 酷安 @江上晚</span>
    </div>
  </a>
  <div class="team-member">
    <img src="/team-sutang.webp" alt="酥糖" loading="lazy" />
    <div class="team-meta">
      <strong>酥糖</strong>
      <span>运营</span>
    </div>
  </div>
</div>

项目只有两个人：一个写代码，一个管发布、文案和这里这个站点。反馈提给谁都行，最后都会到开发者手上。

## 支持项目

模块是 GPL-3.0 开源的，全部功能免费，打赏不影响任何功能，也不解锁任何东西——纯粹是给作者买杯咖啡。给 GitHub 点个 Star、去酷安留句真实体验，同样是支持。

<div class="donate-card">
  <img src="/donate.png" alt="江上晚的微信赞赏码" loading="lazy" />
  <div class="donate-meta">
    <strong>微信扫码赞赏 · 江上晚</strong>
    <p>金额随意，一块也是心意。也可以在模块「关于 → 向开发者捐赠」里直接打赏。</p>
  </div>
</div>

## 提问请带上这些信息

缺信息的问题基本无法定位，请按这个清单来：

| 项目 | 在哪看 |
|---|---|
| 机型 | 模块主页「设备机型」 |
| HyperOS 版本 | 模块主页「系统版本」，要完整版本号 |
| 剪贴板和常用语版本 | 模块主页「剪贴板版本」 |
| LSPosed API 版本 | 模块主页「LSPosed API」 |
| 输入法名称与版本 | 输入法设置内关于页 |
| 复现步骤 | 从桌面开始的完整操作顺序 |
| 日志 | 主页「模块状态」连点 10 次导出 |

::: warning 提交前必须脱敏
Logcat 可能包含系统通知文本、运行中的应用包名甚至剪贴板片段。发布到群里或公开平台前，请删除姓名、手机号、真实 IP、账号 Token 等敏感内容。
:::

## 什么情况会被直接关闭

- 没有日志，也没有可复现步骤
- 在非适配系统（HyperOS 3.0 以下、MIUI、其他品牌系统、第三方 ROM）上启用后反馈问题
- 使用二改包后反馈问题

这不是不近人情。没有依据的反馈无法定位，也无法验证修复是否有效。
