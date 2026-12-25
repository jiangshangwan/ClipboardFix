import DefaultTheme from 'vitepress/theme'
import './custom.css'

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
    ['.hcf-stats', 0],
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

  // 数字滚动
  document.querySelectorAll<HTMLElement>('.hcf-stats').forEach((box) => {
    const nums = Array.from(box.querySelectorAll<HTMLElement>('[data-count]'))
    const run = () => {
      nums.forEach((el) => {
        const target = Number(el.dataset.count || '0')
        if (!target || reduce) return
        const start = performance.now()
        const dur = 820
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / dur)
          const eased = 1 - Math.pow(1 - p, 3)
          el.textContent = String(Math.round(target * eased))
          if (p < 1) requestAnimationFrame(tick)
        }
        el.textContent = '0'
        requestAnimationFrame(tick)
      })
    }
    const once = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (!e.isIntersecting) return
        run()
        once.disconnect()
      })
    }, { threshold: 0.4 })
    once.observe(box)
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

/* 顶栏滚动状态 */
function installNavScroll() {
  if (typeof document === 'undefined') return
  const bar = document.querySelector('.VPNavBar')
  if (!bar) return
  const onScroll = () => bar.classList.toggle('is-scrolled', window.scrollY > 6)
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
}

export default {
  ...DefaultTheme,
  enhanceApp(ctx: any) {
    DefaultTheme.enhanceApp?.(ctx)
    if (typeof window !== 'undefined') {
      installLightbox()
      installDemoThemeSync()
      installDemoFit()
      const bootFx = () => {
        installReveal()
        installCardSpotlight()
        installNavScroll()
        installProgress()
      }
      bootFx()
      ctx.router?.onAfterRouteChanged?.(() => {
        setTimeout(() => {
          ;(window as any).__hcfDemoFit && installDemoFit()
          window.dispatchEvent(new Event('resize'))
          bootFx()
        }, 120)
      })
    }
  },
}
