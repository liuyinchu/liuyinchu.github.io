import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { change, number, timestamp } from '../src/lib/macro/format.js'
import { parseIndex, parseReport } from '../src/lib/macro/schema.mjs'
import { REPO_URL, githubUrl, loadIndex, loadReport } from '../src/lib/macro/fetcher.mjs'

const sample = readFileSync(new URL('../src/lib/macro/sample.md', import.meta.url), 'utf8')
const latest = { date: '2026-12-13', path: 'daily/2026/2026-12-13.md' }
const older = { date: '2025-01-01', path: 'daily/2025/2025-01-01.md' }
const manifest = JSON.stringify({ reports: [older, latest] })

function mockBrowser(t, fetch) {
  t.mock.method(globalThis, 'fetch', fetch)
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage')
  const store = new Map()
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) },
  })
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'sessionStorage', previous)
    else delete globalThis.sessionStorage
  })
}

test('formats local cutoffs across dates and distinguishes missing quotes from zero', () => {
  const date = '2026-12-13T08:20:00+08:00'
  assert.equal(timestamp(date, 'America/New_York'), '12-12 19:20')
  assert.equal(timestamp(date, 'Asia/Shanghai'), '12-13 08:20')
  assert.equal(timestamp(null, 'Asia/Shanghai'), '—')
  assert.equal(change(0), '0.00%')
  assert.equal(number(null, '%'), '—')
  assert.equal(change(undefined, ' bps'), '—')
  assert.equal(change(6, ' bps'), '+6 bps')
})

test('sample preserves zero, false, decimals and the Markdown body', () => {
  const { data, body } = parseReport(sample)
  assert.equal(data.date, latest.date)
  assert.equal(data.macro_anchors.vix.vix1d, 10.95)
  assert.equal(data.cross_assets.gold.liquidity_alert, false)
  assert.equal(data.us_equities.indices[0].change_1d_pct, 0)
  assert.equal(data.us_equities.futures_24h.es.basis_vs_spx, 7.41)
  assert.equal(data.sector_rotation.pair_watches.length, 3)
  assert.equal(data.price_in_checks.length, 2)
  assert.equal(data.upcoming_events.length, 3)
  assert.match(body, /^# /m)
  assert.doesNotMatch(body, /schema_version/)
})

test('partial reports isolate malformed values, keep nulls and preserve body dividers', () => {
  const { data, body } = parseReport(`---
macro_anchors:
  vix: { value: 13, vix1d: null, change_1d_pct: missing }
  us10y: invalid
us_equities:
  indices: [null, { symbol: SPX, close: false, change_1d_pct: 0 }]
---
# Note
---
more`.replaceAll('\n', '\r\n'))
  assert.deepEqual(data.macro_anchors.vix, { value: 13, vix1d: null, change_1d_pct: null })
  assert.equal(data.macro_anchors.us10y, null)
  assert.deepEqual(data.us_equities.indices, [{ symbol: 'SPX', close: null, change_1d_pct: 0 }])
  assert.equal(body, '# Note\r\n---\r\nmore')
  assert.throws(() => parseReport('no header'))
  assert.throws(() => parseReport('---\nheadline: [\n---\n'))
  assert.throws(() => parseReport('---\nunknown: 1\n---\n'))
})

test('archive sorts valid dates and derives GitHub links only inside this repository', () => {
  const { reports, latest_date, latest_path } = parseIndex(JSON.stringify({
    reports: [
      older, null, { ...latest, path: older.path }, { ...latest, path: '../other.md' },
      { ...latest, github_url: 'https://example.org', spx_change_pct: 0 },
    ],
  }))
  assert.deepEqual(reports.map(row => row.date), [latest.date, older.date])
  assert.equal(latest_date, latest.date)
  assert.equal(latest_path, latest.path)
  assert.equal(reports[0].spx_change_pct, 0)
  assert.equal(reports[0].github_url, `https://github.com/liuyinchu/deepsight-macroeconomics-today/blob/main/${latest.path}`)
  assert.equal(githubUrl('daily/2025/2025-02-29.md'), REPO_URL)
  assert.equal(githubUrl('daily/2026/2025-01-01.md'), REPO_URL)
})

test('explicit latest_path takes priority, including a manifest without an archive', () => {
  assert.equal(parseIndex(JSON.stringify({ latest_path: older.path, reports: [latest] })).latest_date, older.date)
  assert.deepEqual(parseIndex(JSON.stringify({ latest_path: latest.path })).reports, [])
  assert.throws(() => parseIndex('{}'))
  assert.throws(() => parseIndex('{"reports":[{"path":"../other.md"}]}'))
})

test('404 and an empty archive mean bootstrap, invalid content and missing reports fail', async t => {
  let status = 404
  let text = ''
  mockBrowser(t, async () => new Response(text, { status }))
  assert.equal(await loadIndex(), null)
  await assert.rejects(loadReport(latest.path), /404/)
  status = 503
  await assert.rejects(loadIndex(), /503/)
  status = 200
  text = '<html>'
  await assert.rejects(loadIndex(), SyntaxError)
  text = '{"reports":[]}'
  assert.equal(await loadIndex(), null)
  text = sample
  await assert.rejects(loadReport(older.path), /日期/)
  await assert.rejects(loadReport('../other.md'), /路径/)
})

test('session cache lasts 30 minutes per document and refresh bypasses it', async t => {
  const requests = []
  let now = Date.now()
  t.mock.method(Date, 'now', () => now)
  mockBrowser(t, async (url, options) => {
    requests.push(options.cache)
    return new Response(url.endsWith('index.json') ? manifest : sample)
  })
  await loadIndex()
  await loadReport(latest.path)
  now += 29 * 60000
  assert.equal((await loadIndex()).latest_path, latest.path)
  assert.equal((await loadReport(latest.path)).data.date, latest.date)
  assert.equal(requests.length, 2)
  now += 60000
  await loadIndex()
  await loadIndex({ refresh: true })
  assert.deepEqual(requests, ['default', 'default', 'default', 'reload'])
})

test('a five second raw timeout retries via jsDelivr', async t => {
  const urls = []
  t.mock.method(AbortSignal, 'timeout', duration => {
    assert.equal(duration, 5000)
    return urls.length ? new AbortController().signal : AbortSignal.abort(new DOMException('', 'TimeoutError'))
  })
  mockBrowser(t, async (url, { signal }) => {
    urls.push(url)
    signal.throwIfAborted()
    return new Response(manifest)
  })
  assert.equal((await loadIndex()).latest_date, latest.date)
  assert.deepEqual(urls, [
    'https://raw.githubusercontent.com/liuyinchu/deepsight-macroeconomics-today/main/index.json',
    'https://cdn.jsdelivr.net/gh/liuyinchu/deepsight-macroeconomics-today@main/index.json',
  ])
})

test('caller cancellation stops an active request without a fallback', async t => {
  const controller = new AbortController()
  let attempts = 0
  mockBrowser(t, async (_, { signal }) => {
    attempts++
    controller.abort()
    signal.throwIfAborted()
  })
  await assert.rejects(loadIndex({ signal: controller.signal }), { name: 'AbortError' })
  assert.equal(attempts, 1)
})
