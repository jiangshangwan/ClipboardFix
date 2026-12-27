#!/usr/bin/env node
/**
 * 构建前把最新正式版的 APK 取到 public/downloads/，让用户直接在站点域名下载，
 * 不必跳到 GitHub。取不到也不算失败：下载按钮会回落到 GitHub Releases。
 *
 * 安装包不进 git（.gitignore 已有 *.apk），只在每次构建时取一份放进产物。
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(process.cwd())
const OUT_DIR = path.join(ROOT, 'public/downloads')
const REPO = process.env.GITHUB_REPOSITORY || 'jiangshangwan/ClipboardFix'
const TOKEN = process.env.GITHUB_TOKEN || ''
const API = `https://api.github.com/repos/${REPO}/releases?per_page=20`

const log = (msg) => console.log(`[fetch-apk] ${msg}`)

async function pickAsset() {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'hyperclipfix-site' }
  if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`
  const res = await fetch(API, { headers })
  if (!res.ok) throw new Error(`GitHub API ${res.status}`)
  const list = await res.json()
  if (!Array.isArray(list)) throw new Error('返回格式异常')

  const published = list
    .filter((r) => !r.draft)
    .sort((a, b) => new Date(b.published_at) - new Date(a.published_at))
  const release = published.find((r) => !r.prerelease) || published[0]
  if (!release) throw new Error('没有已发布的版本')

  const apk = (release.assets || []).find((a) => /\.apk$/i.test(a.name || ''))
  if (!apk) throw new Error(`${release.tag_name} 没有 APK 资产`)
  return { tag: release.tag_name, name: apk.name, size: apk.size, url: apk.browser_download_url }
}

async function main() {
  if (process.env.SKIP_RELEASE_SYNC === '1') {
    log('SKIP_RELEASE_SYNC=1，跳过')
    return
  }
  const asset = await pickAsset()
  fs.mkdirSync(OUT_DIR, { recursive: true })

  // 只留当前版本，历史文件清掉，避免产物越滚越大
  for (const f of fs.readdirSync(OUT_DIR)) {
    if (f !== asset.name) fs.rmSync(path.join(OUT_DIR, f), { force: true })
  }

  const dest = path.join(OUT_DIR, asset.name)
  if (fs.existsSync(dest) && fs.statSync(dest).size === asset.size) {
    log(`${asset.name} 已在本地且大小一致，跳过下载`)
    return
  }

  const res = await fetch(asset.url, { headers: { 'User-Agent': 'hyperclipfix-site' }, redirect: 'follow' })
  if (!res.ok) throw new Error(`下载失败 ${res.status}`)
  const buf = Buffer.from(await res.arrayBuffer())
  if (buf.length !== asset.size) throw new Error(`大小不符：${buf.length} != ${asset.size}`)
  fs.writeFileSync(dest, buf)
  log(`${asset.name} ${(buf.length / 1048576).toFixed(2)} MB → public/downloads/`)
}

main().catch((err) => {
  console.warn(`[fetch-apk] 取安装包失败，按钮将回落到 GitHub：${err.message}`)
  process.exit(0)
})
