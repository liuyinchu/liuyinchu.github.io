import { REPO, parseIndex, parseReport, reportDate } from './schema.mjs'
export { REPO_URL, githubUrl } from './schema.mjs'

const RAW = `https://raw.githubusercontent.com/${REPO}/main`
const CDN = `https://cdn.jsdelivr.net/gh/${REPO}@main`
const CACHE_TTL = 30 * 60 * 1000

async function fetchText(path, signal, refresh) {
  for (const base of [RAW, CDN]) {
    const timeout = AbortSignal.timeout(5000)
    try {
      const response = await fetch(`${base}/${path}`, {
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
        cache: refresh ? 'reload' : 'default',
      })
      if (response.status === 404 && path === 'index.json') return null
      if (!response.ok) throw new Error(`宏观日报请求失败 (HTTP ${response.status})`)
      return await response.text()
    } catch (error) {
      signal?.throwIfAborted()
      if (base === CDN) throw error
    }
  }
}

async function load(path, parse, { signal, refresh = false } = {}) {
  signal?.throwIfAborted()
  const key = `macro:${path}`
  if (!refresh) {
    try {
      const cached = JSON.parse(sessionStorage.getItem(key))
      if (cached?.expires > Date.now()) return parse(cached.text)
    } catch {
      // Storage may be unavailable or contain an outdated document.
    }
  }

  const text = await fetchText(path, signal, refresh)
  signal?.throwIfAborted()
  if (text === null) return null

  const result = parse(text)
  try {
    sessionStorage.setItem(key, JSON.stringify({ text, expires: Date.now() + CACHE_TTL }))
  } catch {
    // A full or disabled session store must not block the report.
  }
  return result
}

export async function loadIndex(options) {
  const index = await load('index.json', parseIndex, options)
  return index?.latest_path ? index : null
}

export async function loadReport(path, options) {
  const date = reportDate(path)
  if (!date) throw new Error('宏观日报路径无效')
  return load(path, text => {
    const report = parseReport(text)
    if (report.data.date && report.data.date !== date) {
      throw new Error('宏观日报日期与索引路径不符')
    }
    return report
  }, options)
}
