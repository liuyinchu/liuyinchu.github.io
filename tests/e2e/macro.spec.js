import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { expectNoHorizontalOverflow, gotoRoute } from './test-helpers.js'

const repo = 'liuyinchu/deepsight-macroeconomics-today'
const github = 'https://github.com/' + repo
const raw = 'https://raw.githubusercontent.com/' + repo + '/main/'
const mirror = 'https://cdn.jsdelivr.net/gh/' + repo + '@main/'
const sample = readFileSync(new URL('../../src/lib/macro/sample.md', import.meta.url), 'utf8')

function report(date, weekday, title, regime) {
  const path = 'daily/' + date.slice(0, 4) + '/' + date + '.md'
  return {
    date, weekday, title, regime, path,
    github_url: github + '/blob/main/' + path,
    session_type: 'weekend_holiday_daily',
    action_posture: '均衡防守',
    spx_close: 6051.09, spx_change_pct: 0, us10y: 4.39, vix: 13.81, btc: 101420,
  }
}

const reports = [
  report('2026-12-13', 'Sun', '美元高位震荡', '猴牛宽幅震荡局'),
  report('2026-11-07', 'Sat', '美债利率抬升', '宏观风暴局'),
  report('2025-12-13', 'Sat', '美债波动放大', '宏观风暴局'),
]
const latest = reports[0]
const index = {
  schema_version: '1.0', repo, branch: 'main', updated_at: '2026-12-13T08:20:00+08:00',
  latest_date: latest.date, latest_path: latest.path, total_reports: reports.length, reports,
}

async function mockFeed(page, { markdown = sample, empty = false, timeoutRaw = false } = {}) {
  const requests = []
  await page.route(url => url.pathname.includes(repo), route => {
    const { origin, pathname } = new URL(route.request().url())
    const url = origin + pathname
    requests.push(url)
    if (timeoutRaw && url.startsWith(raw)) return route.abort('timedout')
    const base = url.startsWith(raw) ? raw : mirror
    if (!empty && url === base + 'index.json') return route.fulfill({ json: index })
    if (!empty && url === base + latest.path) return route.fulfill({ contentType: 'text/markdown', body: markdown })
    return route.fulfill({ status: 404, body: 'Not Found' })
  })
  return requests
}

test('the macro project opens a daily report and reuses its index in the archive', async ({ page }) => {
  const requests = await mockFeed(page)
  await gotoRoute(page, '/code')
  await page.getByRole('searchbox', { name: '搜索项目名称或简介' }).fill('宏观经济面板')
  const project = page.getByRole('article').filter({ has: page.getByRole('heading', { name: '宏观经济面板' }) })
  await expect(project.getByRole('link', { name: '项目主页' })).toHaveAttribute('href', '/macro')

  await gotoRoute(page, '/macro')
  const panel = page.locator('.macro-page')
  await expect(panel.getByRole('heading', { name: '宏观经济面板' })).toBeVisible()
  await expect(panel).toContainText(/SPX vs RSP 宽度差\s*\+0\.48\s*个百分点/)
  await expect(panel.getByRole('heading', { name: '深度投研复盘' })).toBeVisible()
  await expect(panel.getByRole('heading', { name: '一、今日定局与总阀门结论' })).toBeVisible()
  await expect(panel.getByRole('link', { name: /查看原文/ })).toHaveAttribute('href', latest.github_url)
  await expectNoHorizontalOverflow(page)

  await panel.getByRole('link', { name: /历史归档/ }).click()
  await expect(page).toHaveURL('/macro/archive')
  await expect(panel.getByRole('link', { name: latest.title })).toBeVisible()
  expect(requests).toEqual([raw + 'index.json', raw + latest.path])
})

test('the mirror keeps the report readable with a missing quote and a liquidity alert', async ({ page }) => {
  const markdown = sample
    .replace(/vix1d:\s*10\.95/, 'vix1d: null')
    .replace(/liquidity_alert:\s*false/, 'liquidity_alert: true')
  const requests = await mockFeed(page, { markdown, timeoutRaw: true })
  await gotoRoute(page, '/macro')
  const panel = page.locator('.macro-page')
  await expect(panel).toContainText(/VIX1D\s*—/)
  await expect(panel.getByText(/股金同跌流动性挤兑警报/)).toBeVisible()
  await expect(panel.getByRole('heading', { name: '一、今日定局与总阀门结论' })).toBeVisible()
  expect(requests).toContain(mirror + 'index.json')
  expect(requests).toContain(mirror + latest.path)
  await expectNoHorizontalOverflow(page)
})

test('the archive filters and links reports using a single index request', async ({ page }) => {
  const requests = await mockFeed(page)
  await gotoRoute(page, '/macro/archive')
  const archive = page.locator('.macro-page')
  const rows = archive.locator('a[href^="' + github + '/blob/main/"]')
  await expect(rows).toHaveCount(reports.length)
  for (const [i, entry] of reports.entries()) {
    const row = rows.nth(i)
    await expect(row).toContainText(entry.title)
    await expect(row).toHaveAttribute('href', entry.github_url)
    await expect(row).toHaveAttribute('target', '_blank')
    await expect(row).toHaveAttribute('rel', /\bnoopener\b/)
    await expect(row).toHaveAttribute('rel', /\bnoreferrer\b/)
  }
  await expectNoHorizontalOverflow(page)

  await archive.getByLabel('年份').selectOption('2026')
  await expect(rows).toHaveCount(2)
  await archive.getByLabel('定局').selectOption('宏观风暴局')
  await expect(rows).toHaveCount(1)
  const search = archive.getByLabel('搜索标题')
  await search.fill('美元')
  await expect(rows).toHaveCount(0)
  await search.fill('美债')
  await expect(rows).toHaveAttribute('href', reports[1].github_url)
  expect(requests).toEqual([raw + 'index.json'])
})

test('a partial report keeps its narrative, without invented prices or a range marker', async ({ page }) => {
  const markdown = `---
date: '2026-12-13'
us_equities:
  futures_24h:
    es: { price: 10, session_high: 10, session_low: 10 }
---
## 部分指标暂缺
**正文仍可阅读**
`
  await mockFeed(page, { markdown })
  await gotoRoute(page, '/macro')
  const panel = page.locator('.macro-page')
  await expect(panel.getByText('正文仍可阅读')).toBeVisible()
  await expect(panel).toContainText(/SPX vs RSP 宽度差\s*—/)
  await expect(panel.locator('.track > div')).toHaveCount(0)
  await expect(panel).not.toContainText(/NaN|undefined|Infinity/)
  await expectNoHorizontalOverflow(page)
})

test('a missing index can be retried and preview mode stays separate from the feed', async ({ page }) => {
  const requests = await mockFeed(page)
  await page.route(raw + 'index.json', route => route.fulfill({ status: 404 }), { times: 1 })
  await gotoRoute(page, '/macro')
  const panel = page.locator('.macro-page')
  await panel.getByRole('button', { name: '重新加载' }).click()
  await expect(panel.getByRole('link', { name: '查看原文' })).toHaveAttribute('href', latest.github_url)
  await gotoRoute(page, '/macro?sample=1')
  await expect(panel.getByText('示例数据 · 退出')).toBeVisible()
  await panel.getByRole('link', { name: '历史归档' }).click()
  await expect(page).toHaveURL('/macro/archive?sample=1')
  await expect(panel.locator('details')).toHaveCount(3)
  await panel.getByRole('link', { name: '示例数据 · 退出' }).click()
  await expect(panel.getByRole('link', { name: latest.title })).toBeVisible()
  expect(requests).toEqual([raw + 'index.json', raw + latest.path])
})

for (const path of ['/macro', '/macro/archive']) {
  test(path + ' shows setup guidance when the index is missing', async ({ page }) => {
    const requests = await mockFeed(page, { empty: true })
    await gotoRoute(page, path)
    const panel = page.locator('.macro-page')
    await expect(panel.getByText(/数据同步准备中/)).toBeVisible()
    await expect(panel.locator('a[href="' + github + '"]').first()).toBeVisible()
    expect(requests).toContain(raw + 'index.json')
    expect(requests.every(url => url.endsWith('/index.json'))).toBe(true)
    await expectNoHorizontalOverflow(page)
  })
}
