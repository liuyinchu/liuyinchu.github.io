const quote = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const compact = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })

export function number(value, unit = '', short = false) {
  if (!Number.isFinite(value)) return '—'
  return (short ? compact : quote).format(value) + unit
}

export function change(value, unit = '%') {
  return (value > 0 ? '+' : '') + number(value, unit, unit === ' bps')
}

export function direction(value) {
  return value > 0 ? 'up' : value < 0 ? 'down' : 'flat'
}

export function timestamp(value, timeZone) {
  if (!value || !Number.isFinite(Date.parse(value))) return '—'
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone, month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  })
  const fields = Object.fromEntries(formatter.formatToParts(new Date(value)).map(part => [part.type, part.value]))
  return fields.month + '-' + fields.day + ' ' + fields.hour + ':' + fields.minute
}

export const statusText = {
  calm: '平稳', warning: '关注', danger: '警报',
  tailwind: '顺风', neutral: '中性', headwind_danger: '双强压制',
  above: '上方', below: '下方', testing: '测试中',
}
