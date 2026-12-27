import DefaultTheme from 'vitepress/theme'
import './custom.css'
import './home.css'
import './doc.css'
// @ts-ignore —— 站点导航唯一来源，首页构建脚本也用这一份
import { navHTML, friendLinksHTML } from '../../nav.mjs'

/* 截图画廊点击放大：零依赖，仅对 .shot-item 内的图片生效 */
function installLightbox() {
  if (typeof document === 'undefined') return
  if ((window as any).__hcfLightbox) return
  ;(window as any).__hcfLightbox = true

  let overlay: HTMLDivElement | null = null
  let imgEl: HTMLImageElement | null = null

  const close = () => {
    if (overlay) overlay.classList.remove('is-open')
    document.body.style.overflow = ''
  }

  const open = (src: string, alt: string) => {
    if (!overlay) {
      overlay = document.createElement('div')
      overlay.className = 'shot-lightbox'
      imgEl = document.createElement('img')
      overlay.appendChild(imgEl)
      overlay.addEventListener('click', close)
      document.body.appendChild(overlay)
    }
    if (imgEl) {
      imgEl.src = src
      imgEl.alt = alt
    }
    overlay.classList.add('is-open')
    document.body.style.overflow = 'hidden'
  }

  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement | null
    if (!target || target.tagName !== 'IMG') return
    if (!target.closest('.shot-item')) return
    const img = target as HTMLImageElement
    open(img.currentSrc || img.src, img.alt)
  })

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close()
  })
}

/* 交互式实机预览：按格子宽度等比缩放 iframe，并与截图同排对齐 */
function installDemoFit() {
  if (typeof document === 'undefined') return
  if ((window as any).__hcfDemoFit) return
  ;(window as any).__hcfDemoFit = true

  const fit = () => {
    document.querySelectorAll<HTMLElement>('.demo-scaler').forEach((el) => {
      const box = el.parentElement
      const w = box?.clientWidth || 0
      if (!w) return
      const s = Math.min(1, w / 430)
      el.style.setProperty('--s', String(s))
      el.style.width = `${430 * s}px`
      el.style.height = `${844 * s}px`
      el.style.borderRadius = `${30 * s}px`
    })
  }

  window.addEventListener('resize', fit)
  window.addEventListener('load', fit)
  setTimeout(fit, 300)
  setTimeout(fit, 1200)
  document.addEventListener('click', () => setTimeout(fit, 120))
}

function installDemoThemeSync() {
  if (typeof document === 'undefined') return
  if ((window as any).__hcfDemoTheme) return
  ;(window as any).__hcfDemoTheme = true

  const apply = () => {
    const dark = document.documentElement.classList.contains('dark')
    document.querySelectorAll<HTMLIFrameElement>('iframe.demo-frame').forEach((f) => {
      try {
        const d = f.contentDocument
        if (d?.documentElement) {
          d.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
        }
      } catch {
        /* 跨域或未加载完成，忽略 */
      }
    })
  }

  document.addEventListener('load', (e) => {
    const t = e.target as HTMLElement | null
    if (t?.tagName === 'IFRAME' && t.classList.contains('demo-frame')) apply()
  }, true)

  new MutationObserver(apply).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  })

  window.addEventListener('load', apply)
  setTimeout(apply, 600)
  setTimeout(apply, 1800)
}




/* 文档页外壳：按路由打 data-doc、包表格、按标题分组卡片、给步骤标题加序号。
   分组用运行时包裹，标题仍来自 markdown，所以右侧目录不受影响。 */
function installDocShell() {
  if (typeof document === 'undefined') return
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '')
  const rel = location.pathname
    .replace(base, '')
    .replace(/^\//, '')
    .replace(/\.html$/, '')
    .replace(/\/$/, '')
  document.documentElement.dataset.doc = rel === '' || rel === 'index' ? 'home' : rel
  if (rel === '' || rel === 'index') return

  const doc = document.querySelector('.vp-doc')
  if (!doc) return
  const inner = (doc.firstElementChild as HTMLElement) || doc

  /* 表格包一层卡片容器，窄屏可横向滚动 */
  doc.querySelectorAll<HTMLTableElement>('table').forEach((t) => {
    if (t.parentElement?.classList.contains('hcf-tablewrap')) return
    const wrap = document.createElement('div')
    wrap.className = 'hcf-tablewrap'
    t.parentElement?.insertBefore(wrap, t)
    wrap.appendChild(t)
  })

  /* 按 h2 把内容切成块，套成卡片（只做一次） */
  const group = (wrapperClass: string, tag = 'H2') => {
    const heads = Array.from(inner.querySelectorAll<HTMLElement>(`:scope > ${tag.toLowerCase()}`))
    heads.forEach((h) => {
      if (h.parentElement !== inner) return
      const box = document.createElement('div')
      box.className = wrapperClass
      inner.insertBefore(box, h)
      let node: ChildNode | null = h
      while (node) {
        const next: ChildNode | null = node.nextSibling
        box.appendChild(node)
        if (next && next.nodeType === 1) {
          const el = next as HTMLElement
          if (el.tagName === tag) break
          if (el.classList.contains('custom-block') && /上一页|下一篇/.test(el.textContent || '')) break
        }
        node = next
      }
    })
  }

  if (rel === 'guide/faq') group('hcf-faq-item')
  if (rel === 'changelog') {
    group('hcf-ver')
    inner.querySelectorAll<HTMLElement>('.hcf-ver > p').forEach((p) => {
      if (/^\d{4}-\d{2}-\d{2}$/.test((p.textContent || '').trim())) p.classList.add('is-ver-date')
    })
  }
  if (rel === 'download') group('hcf-vcard', 'H3')

  /* 「第一步 / 第二步」标题前补序号徽标 */
  doc.querySelectorAll<HTMLElement>('h2').forEach((h) => {
    if (h.querySelector('.h2-step')) return
    const m = (h.textContent || '').match(/^第([一二三四五六七八九十])步/)
    if (!m) return
    const idx = '一二三四五六七八九十'.indexOf(m[1]) + 1
    const badge = document.createElement('span')
    badge.className = 'h2-step'
    badge.setAttribute('aria-hidden', 'true')
    badge.dataset.n = String(idx).padStart(2, '0')
    h.classList.add('is-step')
    h.insertBefore(badge, h.firstChild)
  })
}

/* 首屏顶栏透明：仅在首页且未滚动时生效 */
function installHeroNav() {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  const isHome = () => /\/ClipboardFix\/?$/.test(location.pathname) || location.pathname === '/'
  const sync = () => {
    const hero = document.querySelector('.VPHomeHero')
    if (!hero || !isHome()) {
      root.classList.remove('hcf-on-hero')
      return
    }
    root.classList.toggle('hcf-on-hero', window.scrollY < hero.offsetHeight - 120)
  }

  /* 打开移动端菜单时，顶栏要恢复成实色 + 深色文字 */
  const syncMenu = () => {
    const screen = document.querySelector<HTMLElement>('.VPNavScreen')
    const open = !!screen && screen.offsetHeight > 8
    root.classList.toggle('hcf-menu-open', open)
  }
  document.addEventListener('click', () => setTimeout(syncMenu, 60), true)
  window.addEventListener('scroll', syncMenu, { passive: true })
  setTimeout(syncMenu, 300)

  window.addEventListener('scroll', sync, { passive: true })
  window.addEventListener('resize', sync)
  setTimeout(sync, 60)
  setTimeout(sync, 400)
}

/* 首屏视差：logo / 文案随滚动轻微位移，滚动超出首屏即停 */
function installHeroParallax() {
  if (typeof document === 'undefined') return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce) return
  const hero = document.querySelector<HTMLElement>('.VPHomeHero')
  const img = hero?.querySelector<HTMLElement>('.image-container')
  const main = hero?.querySelector<HTMLElement>('.main')
  if (!hero || !img) return
  let raf = 0
  const update = () => {
    raf = 0
    const y = window.scrollY
    if (y > window.innerHeight * 1.2) return
    const p = Math.min(1, y / Math.max(1, hero.offsetHeight))
    img.style.setProperty('--h5-py', `${(p * -46).toFixed(2)}px`)
    if (main) main.style.setProperty('--h5-py', `${(p * 26).toFixed(2)}px`)
  }
  window.addEventListener('scroll', () => {
    if (!raf) raf = requestAnimationFrame(update)
  }, { passive: true })
  update()
}

/* 滚动入场：JS 打标后才隐藏，无 JS 时内容照常可见 */
function installReveal() {
  if (typeof document === 'undefined') return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return
        en.target.classList.add('is-in')
        io.unobserve(en.target)
      })
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.06 }
  )

  const groups: Array<[string, number]> = [
    ['.hcf-card', 45],
    ['.shot-item', 70],
    ['.hcf-dl', 0],
    ['.hcf-warn', 0],
    ['.hcf-section > h2', 0],
  ]

  groups.forEach(([sel, step]) => {
    document.querySelectorAll<HTMLElement>(sel).forEach((el, i) => {
      if (reduce) return
      el.classList.add('hcf-reveal')
      if (step) el.style.transitionDelay = `${Math.min(i, 7) * step}ms`
      io.observe(el)
    })
  })

}

/* 能力卡光标高光 */
function installCardSpotlight() {
  if (typeof document === 'undefined') return
  document.querySelectorAll<HTMLElement>('.hcf-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${e.clientX - r.left}px`)
      card.style.setProperty('--my', `${e.clientY - r.top}px`)
    })
  })
}

/* 阅读进度线 */
function installProgress() {
  if (typeof document === 'undefined') return
  let bar = document.querySelector<HTMLElement>('.hcf-progress')
  if (!bar) {
    bar = document.createElement('div')
    bar.className = 'hcf-progress'
    document.body.appendChild(bar)
  }
  const el = bar
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
    el.style.width = `${(p * 100).toFixed(2)}%`
  }
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update)
  update()
}

/* 顶栏链接：桌面端隐藏 VitePress 自带菜单，改注入 nav.mjs 生成的同一份 DOM，
   首页与文档页从此只有一套导航结构与样式（nav.css）。 */
function installSharedNav() {
  if (typeof document === 'undefined') return
  const bar = document.querySelector('.VPNavBar .content-body')
  if (!bar || bar.querySelector('.nav-links')) return
  const menu = bar.querySelector('.VPNavBarMenu') as HTMLElement | null
  if (menu) menu.style.display = 'none'
  const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/')
  const holder = document.createElement('div')
  holder.innerHTML = navHTML({ base })
  const node = holder.firstElementChild as HTMLElement | null
  if (!node) return
  if (menu && menu.parentElement === bar) bar.insertBefore(node, menu)
  else bar.appendChild(node)
}

/* 页脚友情链接：文档页页脚由 VitePress 渲染，这里把同一份链接贴进 .VPFooter */
function installFooterFriends() {
  if (typeof document === 'undefined') return
  const footer = document.querySelector('.VPFooter')
  if (!footer || footer.querySelector('.friend-links')) return
  const host = footer.querySelector('.container') || footer
  const holder = document.createElement('div')
  holder.innerHTML = friendLinksHTML()
  const node = holder.firstElementChild
  if (node) host.insertBefore(node, host.firstChild)
}

/* 顶栏滚动状态 */
function installNavScroll() {
  if (typeof document === 'undefined') return
  const bar = document.querySelector('.VPNavBar')
  if (!bar) return
  const onScroll = () => bar.classList.toggle('is-scrolled', window.scrollY > 6)
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
}

/* 站内链接一律整页跳转（拦截在 config.mts 的 head 脚本里，先于 VitePress 注册）。
   原因是文档页外壳会重排 DOM，SPA 跳转必然 patch 失败；这里再兜一层非点击路径：
   浏览器前进/后退、预取、脚本触发的 pushState。同一页面只改 hash 的交给默认处理。 */
function makeInternalTest() {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/')
  const rootNoSlash = base.replace(/\/$/, '')
  return (u: URL) =>
    u.origin === location.origin && (u.pathname === rootNoSlash || u.pathname.indexOf(base) === 0)
}

export default {
  ...DefaultTheme,
  enhanceApp(ctx: any) {
    DefaultTheme.enhanceApp?.(ctx)
    if (typeof window === 'undefined') return

    const internal = makeInternalTest()
    ctx.router?.onBeforeRouteChange?.((to: string) => {
      let u: URL
      try {
        u = new URL(to, location.href)
      } catch {
        return
      }
      if (!internal(u)) return
      if (u.pathname === location.pathname && u.search === location.search) return
      window.location.assign(u.pathname + u.search + u.hash)
      return false
    })

    /* 纯监听型效果：不碰正文 DOM，可以在 hydration 之前装 */
    installLightbox()
    installDemoThemeSync()
    installDemoFit()

    /* 会改写正文 DOM 的效果必须等渲染完成后再跑，否则 Vue hydration 会不一致 */
    const bootFx = () => {
      installDocShell()
      installReveal()
      installCardSpotlight()
      installNavScroll()
      installSharedNav()
      installFooterFriends()
      installProgress()
      installHeroParallax()
      installHeroNav()
    }

    let booted = false
    const boot = () => {
      if (booted) return
      booted = true
      bootFx()
    }

    ctx.router?.onAfterRouteChanged?.(() => {
      setTimeout(() => {
        boot()
        ;(window as any).__hcfDemoFit && installDemoFit()
        window.dispatchEvent(new Event('resize'))
      }, 80)
    })

    /* 兜底：万一路由钩子没在首屏触发 */
    const bootWhenReady = () => {
      setTimeout(() => {
        if (document.querySelector('.VPDoc, .VPHome')) boot()
      }, 160)
    }
    if (document.readyState === 'complete') bootWhenReady()
    else window.addEventListener('load', bootWhenReady)
  },
}
