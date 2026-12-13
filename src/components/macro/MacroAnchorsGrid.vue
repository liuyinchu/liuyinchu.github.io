<script setup>
import { computed } from 'vue'
import { change, direction, number, statusText } from '../../lib/macro/format.js'
import Icon from './MacroIcon.vue'

const props = defineProps({ anchors: Object })
const yields = computed(() => [props.anchors?.us10y, props.anchors?.us30y])
const rates = computed(() => props.anchors?.rate_volatility ?? {})
const cards = [
  { key: 'dxy', name: '美元指数', symbol: 'DXY', icon: 'dollar', color: 'var(--m-green)' },
  { key: 'wti_oil', name: '原油', symbol: 'WTI', icon: 'oil', color: 'var(--m-peach)' },
  { key: 'vix', name: '恐慌指数', symbol: 'VIX', icon: 'pulse', color: 'var(--m-mauve)' },
]
const metrics = computed(() => cards.map(card => ({ ...card, q: props.anchors?.[card.key] ?? {} })))
</script>

<template>
  <section aria-labelledby="anchor-heading">
    <h2 class="m-heading" id="anchor-heading"><Icon name="bank" :size="22" />核心宏观四锚</h2>
    <div class="m-grid anchor-grid">
      <article class="m-card yields" :class="{ stressed: rates.status === 'danger' }">
        <div class="m-card-title">
          <h3 class="m-name"><Icon name="bank" style="color: var(--m-blue)" :size="20" />美债收益率</h3>
          <span class="m-tag" :class="rates.status"><i class="m-dot" />债波率 {{ statusText[rates.status] || '—' }}</span>
        </div>
        <div class="yield-pair">
          <div v-for="(q, i) in yields" :key="i">
            <div><span class="m-num">{{ i ? '30Y' : '10Y' }}</span> <strong class="m-num">{{ number(q?.value, '%') }}</strong></div>
            <div v-for="day in ['1', '5']" :key="day" class="m-num">
              {{ day }}D <span :class="direction(q?.['change_' + day + 'd_bps'])">{{ change(q?.['change_' + day + 'd_bps'], ' bps') }}</span>
            </div>
          </div>
        </div>
        <div class="rate-details">
          <span v-if="rates.metric_name === 'US10Y_5D_RANGE_BPS'">10Y 5日振幅 <b class="m-num">{{ number(rates.value, ' bps', true) }}</b></span>
          <span v-else>{{ rates.metric_name || '债波率' }} <b class="m-num">{{ number(rates.value, '', true) }}</b></span>
          <span>2s10s <b class="m-num">{{ change(rates.spread_2s10s_bps, ' bps') }}</b></span>
          <span>TLT <b class="m-change" :class="direction(rates.tlt_change_1d_pct)">{{ change(rates.tlt_change_1d_pct) }}</b></span>
        </div>
        <p class="m-note">{{ rates.note || anchors?.us10y?.note || '—' }}</p>
      </article>

      <article v-for="{ key, name, symbol, icon, color, q } in metrics" :key="key" class="m-card">
        <div class="m-card-title">
          <h3 class="m-name"><Icon :name="icon" :style="{ color }" :size="20" />{{ name }}<small>{{ symbol }}</small></h3>
          <span class="m-tag" :class="q.status"><i class="m-dot" />{{ statusText[q.status] || '—' }}</span>
        </div>
        <div class="price">
          <strong class="m-price m-num">{{ number(q.value) }}</strong>
          <small v-if="key === 'wti_oil'">USD / 桶</small>
        </div>
        <div class="changes">
          <span>1D <b class="m-change" :class="direction(q.change_1d_pct)">{{ change(q.change_1d_pct) }}</b></span>
          <span v-if="key === 'vix'">VIX1D <b class="m-num">{{ number(q.vix1d) }}</b></span>
          <span v-else>5D <b class="m-change" :class="direction(q.change_5d_pct)">{{ change(q.change_5d_pct) }}</b></span>
        </div>
        <div v-if="key === 'wti_oil'" class="extra">
          <span>XLE <b class="m-change" :class="direction(q.xle_change_1d_pct)">{{ change(q.xle_change_1d_pct) }}</b></span>
          <span>{{ q.driver_tag || '—' }}</span>
        </div>
        <div v-if="key === 'vix'" class="extra">期限结构　{{ q.term_structure_tag || '—' }}</div>
        <p class="m-note">{{ q.note || '—' }}</p>
      </article>
    </div>
  </section>
</template>

<style scoped>
@media (min-width: 1130px) {
  .macro-page .anchor-grid { grid-template-columns: 1.26fr 1fr 1.06fr 1fr; }
}
@media (min-width: 570px) and (max-width: 1129px) {
  .macro-page .anchor-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (min-width: 1130px) and (max-width: 1220px), (min-width: 570px) and (max-width: 620px) {
  .m-name { gap: 5px; font-size: .94rem; }
  .m-tag { padding-inline: 6px; }
  .m-card-title { gap: 4px; }
}
article { display: flex; flex-direction: column; }
.macro-page .stressed { border-color: var(--m-red); box-shadow: 0 0 20px #f38ba81c; }
.price, .changes, .extra, .rate-details { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 12px; font-size: .8rem; color: var(--m-sub); }
.price { margin: 18px 0 8px; color: var(--m-ink); }
.price small { color: var(--m-sub); font-size: .78rem; }
.changes { gap: 6px 18px; margin-bottom: 12px; }
.changes b { font-size: .92rem; }
.extra, .rate-details { font-size: .78rem; margin: 2px 0 12px; }
.extra span:last-child { color: var(--m-soft); }
.m-note { margin-top: auto; padding-top: 12px; border-top: 1px solid var(--m-border); }
.yield-pair { display: grid; grid-template-columns: 1fr 1fr; margin: 14px 0 8px; color: var(--m-sub); font-size: .78rem; line-height: 1.8; }
.yield-pair > div + div { border-left: 1px solid var(--m-border); padding-left: 15px; }
.yield-pair strong { font-size: 1.32rem; margin-left: 3px; color: var(--m-ink); }
b.m-num { color: var(--m-ink); }
</style>
