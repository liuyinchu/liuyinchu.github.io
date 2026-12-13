import { parse as parseYaml } from 'yaml'
import { z } from 'zod'

export const REPO = 'liuyinchu/deepsight-macroeconomics-today'
export const REPO_URL = `https://github.com/${REPO}`

const isoDate = z.iso.date()

export function reportDate(path) {
  const date = typeof path === 'string' && /^daily\/(\d{4})\/(\1-\d{2}-\d{2})\.md$/.exec(path)?.[2]
  return isoDate.safeParse(date).data
}

export function githubUrl(path) {
  return reportDate(path) ? `${REPO_URL}/blob/main/${path}` : REPO_URL
}

// Validate leaves independently so a bad quote or measurement only affects its own cell.
const field = schema => schema.nullish().catch(null)
const text = field(z.string().trim().min(1))
const number = field(z.number())
const flag = field(z.boolean())
const section = shape => field(z.object(shape))
const rows = shape => field(z.array(section(shape)).transform(items => items.filter(Boolean)))

const entry = z.object({
  date: isoDate, path: z.string(), weekday: text, session_type: text,
  title: text, regime: text, action_posture: text,
  spx_close: number, spx_change_pct: number, us10y: number, vix: number, btc: number,
}).refine(item => reportDate(item.path) === item.date)

const indexSchema = z.object({
  schema_version: text, repo: text, branch: text, updated_at: text,
  latest_path: text, reports: z.array(entry.catch(null)).optional(),
})

export function parseIndex(source) {
  const index = indexSchema.parse(JSON.parse(source))
  const reports = (index.reports ?? [])
    .filter(Boolean)
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(item => ({ ...item, github_url: githubUrl(item.path) }))

  const latest_path = reportDate(index.latest_path) ? index.latest_path : reports[0]?.path
  if (!latest_path && (!index.reports || index.reports.length || index.latest_path)) {
    throw new Error('宏观日报索引中没有有效的报告路径')
  }
  return {
    ...index, reports, total_reports: reports.length,
    latest_path: latest_path ?? null, latest_date: reportDate(latest_path) ?? null,
  }
}

const metric = { value: number, status: text, note: text, unit: text }
const daily = { change_1d_pct: number, change_5d_pct: number }
const yieldQuote = section({ ...metric, change_1d_bps: number, change_5d_bps: number })
const future = section({
  price: number, change_pct: number, session_low: number, session_high: number, basis_vs_spx: number,
})
const equity = { symbol: text, name: text, change_1d_pct: number }
const sectors = rows(equity)
const reportSchema = z.object({
  schema_version: text, date: field(isoDate), generated_at: text, market_as_of_et: text,
  cadence: text, session_type: text, headline: text, core_thesis: text, flip_trigger: text,
  regime: section({ code: text, label: text, confidence: text }),
  action_posture: section({ code: text, label: text }),
  dxy_oil_gate: section({ status: text, summary: text }),
  macro_anchors: section({
    us10y: yieldQuote, us30y: yieldQuote,
    rate_volatility: section({
      ...metric, metric_name: text, change_1d_pct: number,
      tlt_price: number, tlt_change_1d_pct: number, spread_2s10s_bps: number,
    }),
    dxy: section({ ...metric, ...daily }),
    wti_oil: section({ ...metric, ...daily, xle_change_1d_pct: number, driver_tag: text }),
    vix: section({ ...metric, change_1d_pct: number, vix1d: number, term_structure_tag: text }),
  }),
  cross_assets: section({
    btc: section({
      price: number, unit: text, change_24h_pct: number, change_7d_pct: number,
      key_level: number, lead_signal: text, status: text, note: text,
    }),
    gold: section({
      ...daily, spot_price: number, futures_gc: number, unit: text, copper_gold_cue: text,
      liquidity_alert: flag, status: text, note: text,
    }),
  }),
  us_equities: section({
    spx_anchor_note: text,
    indices: rows({
      ...equity, is_master_anchor: flag, close: number,
      ma20_status: text, ma50_status: text, daily_structure: text,
    }),
    futures_24h: section({ es: future, nq: future, asia_hardware_cue: text }),
  }),
  sector_rotation: section({
    style_tag: text, leaders: sectors, laggards: sectors,
    pair_watches: rows({ pair: text, reading: text, signal: text }),
  }),
  price_in_checks: rows({ event: text, expectation: text, price_reaction: text, verdict: text }),
  upcoming_events: rows({ date: text, event: text, impact: text, watch_focus: text }),
})

export function parseReport(md) {
  const header = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(md)
  if (!header) throw new Error('宏观日报缺少 YAML 数据头')
  const data = reportSchema.parse(parseYaml(header[1]))
  if (!Object.keys(data).length) throw new Error('宏观日报缺少可识别的数据字段')
  return { data, body: md.slice(header[0].length) }
}
