#!/usr/bin/env node
/**
 * 从 GitHub Releases 同步版本信息到站点静态页。
 *
 * 规则：
 *   1. 最新一条正式版 -> 写入版本号、发布日期、安装包体积、完整条目；
 *   2. 草稿（内测版） -> 只写版本号与「内测中」状态，正文一个字都不读、不落盘、不打日志；
 *   3. 任何失败（无 token、网络、限流、格式不认识）-> 保持页面原样，退出码仍为 0，不阻断部署。
 *
 * 只在构建期改写工作区文件，不提交回仓库；页面里的内容保留为上次同步的快照。
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(process.cwd())
const REPO = process.env.GITHUB_REPOSITORY || 'jiangshangwan/ClipboardFix'
const TOKEN = process.env.GITHUB_TOKEN || ''
const API = `https://api.github.com/repos/${REPO}/releases?per_page=100`
const REPO_URL = `https://github.com/${REPO}`

const SECTION_ORDER = ['适配', '新增', '修复', '优化', '调整', '移除']

const files = {
  download: path.join(ROOT, 'download.md'),
  changelog: path.join(ROOT, 'changelog.md'),
  homepage: path.join(ROOT, 'public/homepage.html'),
  index: path.join(ROOT, 'index.md'),
  overrides: path.join(ROOT, '.vitepress/release-notes'),
}

const log = (msg) => console.log(`[sync-release] ${msg}`)

/* ---------------- 工具 ---------------- */

function versionOf(release) {
  const tag = (release.tag_name || '').trim()
  if (tag) return tag
  const m = (release.name || '').match(/v?\d+(?:\.\d+){1,3}/)
  return m ? (m[0].startsWith('v') ? m[0] : `v${m[0]}`) : ''
}

function dateOf(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d)
}

function sizeOf(release) {
  const apk = (release.assets || []).find((a) => /\.apk$/i.test(a.name || ''))
  if (!apk || !apk.size) return ''
  return `${(apk.size / 1048576).toFixed(2)} MB`
}

/** 把 release 正文拆成 { 分类: [条目] } */
function parseBody(body) {
  const groups = new Map()
  const push = (cat, text) => {
    if (!text) return
    if (!groups.has(cat)) groups.set(cat, [])
    groups.get(cat).push(text)
  }

  for (const rawLine of String(body || '').split(/\r?\n/)) {
    let line = rawLine.trim()
    if (!line) continue
    if (/^#{1,6}\s/.test(line)) continue // 跳过「## 更新说明」这类标题
    if (/^[-*_]{3,}$/.test(line)) continue
    line = line.replace(/^[-*+]\s+/, '').replace(/^\d+[.)]\s+/, '').replace(/\*\*/g, '').trim()
    if (!line) continue

    const m = line.match(/^(适配|新增|修复|优化|调整|移除)\s*[，,：:]?\s*/)
    if (m) {
      push(m[1], line.slice(m[0].length).trim())
    } else {
      push('更新', line)
    }
  }
  return groups
}

function renderSections(groups) {
  const order = [...SECTION_ORDER, ...groups.keys()].filter(
    (cat, i, arr) => groups.has(cat) && arr.indexOf(cat) === i,
  )
  const chunks = []
  for (const cat of order) {
    const items = groups.get(cat).filter(Boolean)
    if (!items.length) continue
    chunks.push(`<p class="cl-sec">${cat}</p>`, items.map((t) => `- ${t}`).join('\n'))
  }
  return chunks.join('\n\n')
}

/** 手写覆盖：release-notes/<tag>.md 存在时直接用它，避免自动解析破坏排版 */
function sectionTextFor(release, tag) {
  const file = path.join(files.overrides, `${tag}.md`)
  if (fs.existsSync(file)) {
    const text = fs.readFileSync(file, 'utf8').trim()
    if (text) return text
  }
  return renderSections(parseBody(release.body))
}

/** 替换 <!-- AUTO:NAME:START --> … <!-- AUTO:NAME:END --> 之间的内容 */
function replaceZone(file, name, content) {
  if (!fs.existsSync(file)) {
    log(`跳过 ${path.basename(file)}：文件不存在`)
    return false
  }
  const src = fs.readFileSync(file, 'utf8')
  const re = new RegExp(
    `(<!--\\s*AUTO:${name}:START\\s*-->)[\\s\\S]*?(<!--\\s*AUTO:${name}:END\\s*-->)`,
  )
  if (!re.test(src)) {
    log(`跳过 ${path.basename(file)}：没有 AUTO:${name} 标记`)
    return false
  }
  const body = content.trim()
  const next = src.replace(re, body ? `$1\n${body}\n$2` : '$1\n$2')
  if (next !== src) fs.writeFileSync(file, next)
  return true
}

/* ---------------- 渲染 ---------------- */

// 下载加速线路：第三方只做转发，包体与 GitHub 资产逐字节一致。
// 换了线路务必本地 sha256 核对一遍再上线。
// 主按钮走 MIRRORS[0]：用户实测该线路最快（2026-12-27，济南联通）
const MIRRORS = [
  { name: '加速线路 A', wrap: (u) => `https://gh-proxy.com/${u}` },
  { name: '加速线路 B', wrap: (u) => `https://ghproxy.net/${u}` },
]

function renderDownloadHelp(apk, release, tag) {
  if (!apk) return ''
  const digest = String(apk.digest || '').replace(/^sha256:/i, '')
  const assetUrl = `${REPO_URL}/releases/download/${tag}/${encodeURIComponent(apk.name)}`
  const localApk = fs.existsSync(path.join(ROOT, 'public/downloads', apk.name))
  const lines = []
  if (/^[0-9a-f]{64}$/i.test(digest)) {
    lines.push(`<p class="dl-verify">SHA-256 · <code>${digest}</code></p>`)
  }
  const links = []
  if (localApk) links.push(`<a href="downloads/${apk.name}" download>本站直下</a>`)
  links.push(`<a href="${MIRRORS[1].wrap(assetUrl)}">${MIRRORS[1].name}</a>`)
  links.push(`<a href="${assetUrl}">GitHub 直连</a>`)
  lines.push(
    `<p class="dl-alt">主按钮走实测最快的${MIRRORS[0].name}；慢或想核对来源，换：${links.join(' · ')}。加速线路由第三方转发，若校验值对不上请改用官方线路。</p>`,
  )
  return lines.join('\n')
}

function renderLatest(release, tag, { level, compact }) {
  const badged = release.prerelease
    ? `${level} ${tag} <span class="hcf-badge warn">预览版</span>`
    : `${level} ${tag} <span class="hcf-badge ok">最新正式版</span>`
  const date = dateOf(release.published_at)
  const size = sizeOf(release)
  const sections = sectionTextFor(release, tag)
  const dateLine = compact
    ? date
    : [date ? `发布于 ${date}` : '', size ? `安装包 ${size}` : ''].filter(Boolean).join(' · ')
  // 构建前 fetch-release-apk.mjs 会把正式版 APK 放进 public/downloads/，
  // 有本地文件就站内直下，没有则回落到 GitHub Releases
  const apk = (release.assets || []).find((a) => /\.apk$/i.test(a.name || ''))
  // 有资产就直连加速线路 A（最快），拿不到资产时才回落到 Release 页面
  const assetUrl = apk
    ? `${REPO_URL}/releases/download/${tag}/${encodeURIComponent(apk.name)}`
    : ''
  const dlHref = assetUrl
    ? MIRRORS[0].wrap(assetUrl)
    : release.prerelease
      ? `${REPO_URL}/releases/tag/${tag}`
      : `${REPO_URL}/releases/latest`
  const dlAttr = ''
  const buttons = compact
    ? ''
    : [
        '<div class="hcf-dl">',
        `  <a class="primary" href="${dlHref}"${dlAttr}>下载 ${tag}</a>`,
        `  <a class="ghost" href="${REPO_URL}/releases">全部历史版本</a>`,
        '</div>',
      ].join('\n')
  const dlHelp = compact ? '' : renderDownloadHelp(apk, release, tag)
  return [badged, dateLine, buttons, dlHelp, sections].filter(Boolean).join('\n\n')
}

function renderDraftBlock({ level, drafts, withNote }) {
  if (!drafts.length) return ''
  const parts = []
  for (const d of drafts.slice(0, 3)) {
    const tag = versionOf(d) || '待定版本'
    if (withNote) {
      parts.push(
        `${level} ${tag} <span class="hcf-badge warn">内测中</span>`,
        '内测版本不对外提供安装包，更新内容在正式发布时一并公布。',
      )
    } else {
      parts.push(
        `<p class="dl-draft">内测版本 ${tag} 正在测试中，暂不对外提供安装包，更新内容在正式发布时一并公布。</p>`,
      )
    }
  }
  return parts.join('\n\n')
}

/* ---------------- 主流程 ---------------- */

async function fetchReleases() {
  // 本地联调用：SYNC_RELEASE_FIXTURE 指向一份 releases JSON，不联网
  if (process.env.SYNC_RELEASE_FIXTURE) {
    log(`使用本地数据 ${process.env.SYNC_RELEASE_FIXTURE}`)
    return JSON.parse(fs.readFileSync(process.env.SYNC_RELEASE_FIXTURE, 'utf8'))
  }
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'hyperclipfix-site' }
  if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`
  const res = await fetch(API, { headers })
  if (!res.ok) throw new Error(`GitHub API ${res.status}`)
  const list = await res.json()
  if (!Array.isArray(list)) throw new Error('返回格式异常')
  return list
}

async function main() {
  if (process.env.SKIP_RELEASE_SYNC === '1') {
    log('SKIP_RELEASE_SYNC=1，跳过')
    return
  }

  const list = await fetchReleases()
  const drafts = list
    .filter((r) => r.draft)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  const published = list
    .filter((r) => !r.draft)
    .sort((a, b) => new Date(b.published_at) - new Date(a.published_at))
  const latest = published.find((r) => !r.prerelease) || published[0]

  // 草稿只取版本号，正文不读不写
  log(`草稿 ${drafts.length} 条${drafts.length ? `：${drafts.map(versionOf).filter(Boolean).join(', ')}` : ''}`)

  if (latest) {
    const tag = versionOf(latest)
    log(`最新正式版 ${tag}（${dateOf(latest.published_at)}）`)
    replaceZone(files.changelog, 'LATEST', renderLatest(latest, tag, { level: '##', compact: true }))
    replaceZone(files.download, 'LATEST', renderLatest(latest, tag, { level: '###', compact: false }))

  const heroApk = (latest.assets || []).find((a) => /\.apk$/i.test(a.name || ''))
  // 首页「下载最新版」与下载页主按钮同源，都走实测最快的线路
  const heroUrl = heroApk
    ? MIRRORS[0].wrap(
        `${REPO_URL}/releases/download/${tag}/${encodeURIComponent(heroApk.name)}`,
      )
    : `${REPO_URL}/releases/latest`
  for (const file of [files.homepage, files.index]) {
    if (!fs.existsSync(file)) continue
    const src = fs.readFileSync(file, 'utf8')
    let next = src.replace(
      /(<!--\s*AUTO:VERSION\s*-->)[\s\S]*?(<!--\s*\/AUTO:VERSION\s*-->)/g,
      `$1${tag}$2`,
    )
    // 首页 CTA 按钮：按 data-hero-dl 定位替换 href（标记塞进属性会变成 URL 的一部分）
    next = next.replace(
      /(<a[^>]*data-hero-dl[^>]*href=")[^"]*(")/,
      `$1${heroUrl}$2`,
    )
    if (next !== src) fs.writeFileSync(file, next)
  }
  } else {
    log('没有可用的正式版，版本信息保持原样')
  }

  replaceZone(
    files.changelog,
    'DRAFT',
    renderDraftBlock({ level: '##', drafts, withNote: true }),
  )
  replaceZone(
    files.download,
    'DRAFT',
    renderDraftBlock({ level: '', drafts, withNote: false }),
  )

  log('同步完成')
}

main().catch((err) => {
  console.warn(`[sync-release] 同步失败，页面保持原样：${err.message}`)
  process.exit(0)
})
