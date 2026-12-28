// 站点导航的唯一来源。
// 首页（public/homepage.html，构建时注入）与文档页（主题注入 .VPNavBar）都从
// 这里取结构和链接，改这一份两边同时生效，不要再分别手写。
//
// slug 不带扩展名，由各端按自己的形态补：首页用相对路径 + .html，
// 文档页用 base + .html。

export const NAV_ITEMS = [
  {
    text: '开始使用',
    slug: 'guide/install',
    groups: [
      {
        title: '指南',
        links: [
          ['安装与激活', 'guide/install'],
          ['功能清单', 'guide/features'],
          ['常见问题', 'guide/faq']
        ]
      },
      {
        title: '版本',
        links: [
          ['下载', 'download'],
          ['更新日志', 'changelog']
        ]
      },
      {
        title: '协议',
        links: [
          ['用户协议', 'legal/user-agreement'],
          ['免责声明', 'legal/disclaimer'],
          ['隐私政策', 'legal/privacy']
        ]
      }
    ]
  },
  { text: '社群', slug: 'community' },
  { text: '团队', slug: 'team' },
  { text: '捐赠', slug: 'donate' }
]

/**
 * 渲染导航 DOM（首页与文档页共用）。
 * @param {{ base?: string, ext?: string }} opts base 为链接前缀，ext 为后缀
 */
export function navHTML(opts = {}) {
  const base = opts.base || ''
  const ext = opts.ext === undefined ? '.html' : opts.ext
  const u = (slug) => base + slug + ext
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

  const item = (it) => {
    if (!it.groups) {
      return `<a href="${u(it.slug)}">${esc(it.text)}</a>`
    }
    const menu = it.groups
      .map(
        (g) =>
          `<div class="nd-label">${esc(g.title)}</div>` +
          g.links
            .map(([t, s]) => `<a href="${u(s)}">${esc(t)}</a>`)
            .join('')
      )
      .join('')
    return (
      `<div class="nav-drop">` +
      `<a href="${u(it.slug)}">${esc(it.text)} <span class="arr">▾</span></a>` +
      `<div class="nav-drop-menu">${menu}</div>` +
      `</div>`
    )
  }

  // 用 div 而不是 nav：首页把 nav 元素本身写成了固定顶栏样式，嵌套 nav 会被它套上
  return `<div class="nav-links" role="navigation" aria-label="站点导航">${NAV_ITEMS.map(item).join('')}</div>`
}

/**
 * 转成 VitePress 的 themeConfig.nav（移动端抽屉、SSR 输出用）。
 * 桌面端链接由 navHTML 渲染，这里带 items 只为抽屉分组。
 */
export function viteNav() {
  return NAV_ITEMS.map((it) =>
    it.groups
      ? {
          text: it.text,
          items: it.groups.map((g) => ({
            text: g.title,
            items: g.links.map(([t, s]) => ({ text: t, link: '/' + s }))
          }))
        }
      : { text: it.text, link: '/' + it.slug }
  )
}

/**
 * 首页手机抽屉的条目，同样来自 NAV_ITEMS。
 * 文档页没有这段：它的抽屉由 VitePress 用 viteNav() 生成。
 */
export function navDrawerHTML(opts = {}) {
  const base = opts.base || ''
  const ext = opts.ext === undefined ? '.html' : opts.ext
  const u = (slug) => base + slug + ext
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const out = []
  for (const it of NAV_ITEMS) {
    if (!it.groups) {
      out.push(`<a href="${u(it.slug)}">${esc(it.text)}</a>`)
      continue
    }
    for (const g of it.groups) {
      out.push(`<div class="nd-label drawer">${esc(g.title)}</div>`)
      for (const [t, s] of g.links) out.push(`<a href="${u(s)}">${esc(t)}</a>`)
    }
  }
  return out.join('\n  ')
}

/** 友情链接：首页与文档页页脚共用这一份 */
export const FRIEND_LINKS = [
  ['SukiSU Nova', 'https://sukisu.org/zh/'],
  ['KernelSU', 'https://kernelsu.org/zh_CN/'],
  ['Magisk', 'https://www.magisk.cn/'],
  ['APatch', 'https://apatch.app/'],
  ['LSPosed', 'https://lsposed.cn/'],
  ['酷安', 'https://www.coolapk.com/']
]

export function friendLinksHTML() {
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const links = FRIEND_LINKS.map(
    ([t, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>`
  ).join('')
  return `<div class="friend-links"><span class="fl-label">友情链接</span>${links}</div>`
}
