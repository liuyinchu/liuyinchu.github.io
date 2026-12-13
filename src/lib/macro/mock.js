import { parseIndex, parseReport } from './schema.mjs'
import sample from './sample.md?raw'

// Only loaded by Vite's development build, on explicit request.
const entries = [
  ['2026-12-13', 'Sun', '猴牛宽幅震荡局', '长债波动率回落，市场宽度仍待修复', 6051.09, 4.39, 13.81],
  ['2026-12-11', 'Fri', '权重领涨', '半导体领涨，等权指数落后', 6046.33, 4.33, 14.15],
  ['2026-12-10', 'Thu', '板块轮动', '能源股回调，市场等待利率指引', 6012.47, 4.28, 15.64],
  ['2026-11-30', 'Mon', '板块轮动', '美元横盘，科技与防御板块分化', 5970.35, 4.21, 16.62],
  ['2026-11-27', 'Fri', '猴牛宽幅震荡局', '长端利率上行，标普维持区间震荡', 5966.42, 4.23, 17.02],
  ['2025-12-12', 'Fri', '权重领涨', '美债走强，成长股迎来反弹', 5724.21, 4.12, 15.73],
]
export const index = parseIndex(JSON.stringify({
  reports: entries.map(([date, weekday, regime, title, spx_close, us10y, vix]) => ({
    date, weekday, regime, title, spx_close, us10y, vix,
    path: 'daily/' + date.slice(0, 4) + '/' + date + '.md',
  })),
}))
export const report = parseReport(sample)
