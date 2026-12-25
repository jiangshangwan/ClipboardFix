// 首页用 static/homepage.html 直接顶替 VitePress 生成的 dist/index.html
// 说明：首页是手写单页，文档页（指南/下载/更新日志/协议）仍由 VitePress 生成
import { copyFile, rm } from 'node:fs/promises'

await copyFile('public/homepage.html', '.vitepress/dist/index.html')
await rm('.vitepress/dist/homepage.html', { force: true })
console.log('[homepage] dist/index.html ← public/homepage.html')
