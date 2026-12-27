// 首页用 public/homepage.html 直接顶替 VitePress 生成的 dist/index.html
// 说明：首页是手写单页，文档页（指南/下载/更新日志/协议）仍由 VitePress 生成。
// 导航不在首页里写死：构建时从 nav.mjs 注入，与文档页共用同一份结构与样式。
import { readFile, writeFile, rm } from 'node:fs/promises'
import { navHTML, navDrawerHTML, friendLinksHTML } from '../nav.mjs'

const html = await readFile('public/homepage.html', 'utf8')
const nav = navHTML({ base: '' })
let out = html.includes('<!--HCF_NAV-->') ? html.replace('<!--HCF_NAV-->', nav) : html
if (out.includes('<!--HCF_FRIENDS-->')) {
  out = out.replace('<!--HCF_FRIENDS-->', friendLinksHTML())
}
if (out.includes('<!--HCF_NAV_DRAWER-->')) {
  out = out.replace('<!--HCF_NAV_DRAWER-->', navDrawerHTML({ base: '' }))
}
await writeFile('.vitepress/dist/index.html', out)
await rm('.vitepress/dist/homepage.html', { force: true })
console.log('[homepage] dist/index.html ← public/homepage.html（导航由 nav.mjs 注入）')
