import { defineConfig } from 'vitepress'

const REPO = 'https://github.com/jiangshangwan/ClipboardFix'
const RELEASES = `${REPO}/releases`
const DG = 'https://github.com/jiangshangwan'
// 部署形态：'project' = 项目路径版（github.io/ClipboardFix/，无自定义域名）
//           'domain'  = 绑定独立域名（根路径 /）
const SHAPE: 'project' | 'domain' = 'project'
const REPO_NAME = 'ClipboardFix'
const SITE =
  SHAPE === 'domain' ? 'https://hyperclipfix.com' : `https://jiangshangwan.github.io/${REPO_NAME}`
const BASE = SHAPE === 'domain' ? '/' : `/${REPO_NAME}/`

/* 站内链接一律整页跳转，不交给 VitePress 的 SPA 路由。
   原因：主题里的文档页外壳（installDocShell）会把 h2 包进卡片、给表格套容器，
   真实 DOM 与虚拟 DOM 不再一致，SPA 跳转时 patch 会抛 nextSibling/insertBefore 为 null，
   表现为地址变了但页面不换或换出残页。
   内联在 head、绑到 window 捕获阶段，保证早于 VitePress 自己的 click 处理注册。 */
const NAV_SCRIPT = `(function(){var B=${JSON.stringify(BASE)},BR=B.replace(/\\/$/,"");function inside(u){return u.pathname===BR||u.pathname.indexOf(B)===0}window.addEventListener("click",function(e){if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.defaultPrevented)return;var t=e.target,a=t&&t.closest?t.closest("a"):null;if(!a)return;if(a.target&&a.target!=="_self")return;if(a.hasAttribute("download"))return;var h=a.getAttribute("href");if(!h||h.charAt(0)==="#")return;var u;try{u=new URL(h,location.href)}catch(_){return}if(u.origin!==location.origin||!inside(u))return;if(u.pathname===location.pathname&&u.search===location.search)return;e.preventDefault();e.stopPropagation();location.assign(u.pathname+u.search+u.hash)},true)})()`
const OG = `${SITE}/og.png`

export default defineConfig({
  base: BASE,
  lang: 'zh-CN',
  title: 'HyperClipFix',
  description:
    '解锁第三方输入法在 HyperOS 的剪贴板与全面屏键盘优化限制，并提供剪贴板增强功能。',
  srcExclude: ['README.md'],
  sitemap: { hostname: `${SITE}/` },

  head: [
    ['script', {}, NAV_SCRIPT],
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${BASE}favicon.svg` }],
    ['link', { rel: 'icon', href: `${BASE}favicon.ico`, sizes: 'any' }],
    ['link', { rel: 'icon', type: 'image/png', href: `${BASE}icon-192.png` }],
    ['link', { rel: 'apple-touch-icon', href: `${BASE}apple-touch-icon.png` }],
    ['meta', { name: 'theme-color', content: '#2b6cff' }],
    ['meta', { name: 'author', content: '江上晚' }],
    ['link', { rel: 'manifest', href: `${BASE}manifest.webmanifest` }],
    ['meta', { name: 'keywords', content: 'HyperClipFix,剪贴板,HyperOS,LSPosed,输入法,模块,剪贴板和常用语' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'HyperClipFix' }],
    ['meta', { property: 'og:title', content: 'HyperClipFix · 让第三方输入法重新拥有剪贴板' }],
    ['meta', { property: 'og:description', content: '解锁 HyperOS 对第三方输入法的剪贴板白名单限制，并补上条目数量、保存时长、分组与长按拆字选词。' }],
    ['meta', { property: 'og:image', content: OG }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:image', content: OG }]
  ],

  transformHead({ pageData }) {
    const rel = pageData.relativePath
    const url = rel === 'index.md' ? `${SITE}/` : `${SITE}/${rel.replace(/\.md$/, '.html')}`
    return [
      ['link', { rel: 'canonical', href: url }],
      ['meta', { property: 'og:url', content: url }]
    ]
  },

  themeConfig: {
    logo: '/logo.png',
    siteTitle: 'HyperClipFix',

    nav: [
      {
        text: '开始使用',
        items: [
          {
            text: '指南',
            items: [
              { text: '安装与激活', link: '/guide/install' },
              { text: '功能说明', link: '/guide/features' },
              { text: '常见问题', link: '/guide/faq' }
            ]
          },
          {
            text: '版本',
            items: [
              { text: '下载', link: '/download' },
              { text: '更新日志', link: '/changelog' }
            ]
          },
          {
            text: '协议',
            items: [
              { text: '用户协议', link: '/legal/user-agreement' },
              { text: '免责声明', link: '/legal/disclaimer' },
              { text: '隐私政策', link: '/legal/privacy' }
            ]
          }
        ]
      },
      { text: '社群', link: '/community' },
      { text: '捐赠', link: '/donate' }
    ],

    sidebar: {
      '/guide/': [
        {
          text: '开始使用',
          items: [
            { text: '安装与激活', link: '/guide/install' },
            { text: '功能清单', link: '/guide/features' },
            { text: '常见问题', link: '/guide/faq' }
          ]
        }
      ],
      '/legal/': [
        {
          text: '协议与声明',
          items: [
            { text: '用户协议', link: '/legal/user-agreement' },
            { text: '免责声明', link: '/legal/disclaimer' },
            { text: '隐私政策', link: '/legal/privacy' }
          ]
        }
      ]
    },

    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
          modal: {
            displayDetails: '显示详情',
            resetButtonTitle: '清空查询',
            backButtonTitle: '返回',
            noResultsText: '没有找到结果',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭'
            }
          }
        }
      }
    },

    socialLinks: [{ icon: 'github', link: REPO }],

    outline: { level: [2, 3], label: '本页目录' },
    docFooter: { prev: '上一篇', next: '下一篇' },
    lastUpdated: { text: '最后更新' },
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '目录',
    darkModeSwitchLabel: '外观',
    langMenuLabel: '语言',

    footer: {
      message: '基于 GPL-3.0 开源 · 本项目与小米科技无任何隶属关系',
      copyright: 'Copyright © 2026 江上晚 (jiangshangwan)<br /><span class="footer-notice">警钟长鸣：任何个人及单位均不得利用此项目恶意盗取他人隐私信息，请做一位遵纪守法的好公民！</span>'
    }
  }
})
