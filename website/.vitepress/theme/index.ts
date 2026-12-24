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

/* 交互式实机预览：把站点的深浅色同步进同源 iframe */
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

export default {
  ...DefaultTheme,
  enhanceApp(ctx: any) {
    DefaultTheme.enhanceApp?.(ctx)
    if (typeof window !== 'undefined') {
      installLightbox()
      installDemoThemeSync()
    }
  },
}
