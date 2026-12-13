<script setup>
import { computed } from 'vue'
import Icon from './MacroIcon.vue'
import RotationPanel from './RotationPanel.vue'
import { change, direction, number, statusText } from '../../lib/macro/format.js'

const props = defineProps({ equities: Object, rotation: Object })
const indices = computed(() => Object.fromEntries(
  (props.equities?.indices ?? []).map(item => [item.symbol, item]),
))
const spx = computed(() => indices.value.SPX ?? {})
const breadth = computed(() => {
  const weighted = spx.value.change_1d_pct
  const equal = indices.value.RSP?.change_1d_pct
  return Number.isFinite(weighted) && Number.isFinite(equal) ? weighted - equal : null
})
const futures = computed(() => props.equities?.futures_24h ?? {})
const contracts = computed(() => ['es', 'nq'].map(symbol => {
  const quote = futures.value[symbol] ?? {}
  const { price, session_low: low, session_high: high } = quote
  const valid = [low, high, price].every(Number.isFinite) && high > low && price >= low && price <= high
  return { symbol, ...quote, position: valid ? (price - low) / (high - low) * 100 : null }
}))
const basis = computed(() => {
  const es = futures.value.es
  if (Number.isFinite(es?.basis_vs_spx)) return es.basis_vs_spx
  if (Number.isFinite(es?.price) && Number.isFinite(spx.value.close)) return es.price - spx.value.close
  return null
})
</script>

<template>
  <section aria-labelledby="markets-heading">
    <h2 class="m-heading" id="markets-heading"><Icon name="candles" :size="22" />美股盘面与期货</h2>
    <div class="m-grid">
      <article class="m-card equities">
        <div class="m-card-title">
          <h3 class="m-name">标普 500 <small>SPX</small></h3>
          <span class="master">MASTER ANCHOR · 当日坐标隔夜作废</span>
        </div>
        <div class="spx">
          <strong class="m-price m-num">{{ number(spx.close) }}</strong>
          <b class="m-change" :class="direction(spx.change_1d_pct)">{{ change(spx.change_1d_pct) }}</b>
          <span v-for="ma in [20, 50]" :key="ma" :class="spx['ma' + ma + '_status']">
            <i class="m-dot" />MA{{ ma }} {{ statusText[spx['ma' + ma + '_status']] || '—' }}
          </span>
        </div>
        <p class="m-note">{{ spx.daily_structure || '—' }}</p>
        <p v-if="equities?.spx_anchor_note" class="m-note">{{ equities.spx_anchor_note }}</p>
        <dl class="indices">
          <div v-for="symbol in ['NDX', 'DJI', 'SOX', 'RSP']" :key="symbol">
            <dt>{{ symbol }} <span>{{ indices[symbol]?.name }}</span></dt>
            <dd class="m-num">{{ number(indices[symbol]?.close) }}</dd>
            <dd class="m-change" :class="direction(indices[symbol]?.change_1d_pct)">{{ change(indices[symbol]?.change_1d_pct) }}</dd>
          </div>
        </dl>
        <div class="width-diff">SPX vs RSP 宽度差 <strong class="m-change" :class="direction(breadth)">{{ change(breadth, ' 个百分点') }}</strong></div>
      </article>
      <article class="m-card futures">
        <h3 class="m-name">24 小时期货区间</h3>
        <div v-for="item in contracts" :key="item.symbol" class="contract">
          <div class="m-card-title">
            <h4>{{ item.symbol === 'es' ? 'ES · 标普 500' : 'NQ · 纳斯达克 100' }}</h4>
            <div>
              <strong class="m-num">{{ number(item.price) }}</strong>
              <span class="m-change" :class="direction(item.change_pct)">{{ change(item.change_pct) }}</span>
            </div>
          </div>
          <div class="track" aria-hidden="true">
            <div v-if="item.position != null" :style="{ width: item.position + '%' }" />
          </div>
          <div class="scale">
            <span>低 <span class="m-num">{{ number(item.session_low) }}</span></span>
            <span>分位 <span class="m-num">{{ number(item.position, '%', true) }}</span></span>
            <span>高 <span class="m-num">{{ number(item.session_high) }}</span></span>
          </div>
        </div>
        <div class="basis">ES vs SPX 基差 <strong class="m-change" :class="direction(basis)">{{ change(basis, ' 点') }}</strong></div>
        <p class="m-note"><b>亚盘硬件</b>　{{ futures.asia_hardware_cue || '—' }}</p>
      </article>
    </div>
    <RotationPanel :rotation="rotation" />
  </section>
</template>

<style scoped>
.macro-page .equities { border-color: #b4befe80; background: linear-gradient(135deg, #b4befe17, transparent 60%), #313244aa; }
.master { font-size: .71rem; font-family: var(--m-mono); color: var(--m-lav); }
.spx, .width-diff, .scale, .basis { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 14px; }
.spx { margin: 12px 0; }
.spx span { font-size: .8rem; }
.m-dot { margin-right: 6px; vertical-align: 2px; }
.indices { margin: 14px 0; }
.indices > div { display: grid; grid-template-columns: minmax(0, 1fr) auto 5.4rem; font-size: .88rem; align-items: center; gap: 4px; border-bottom: 1px solid var(--m-border); padding: 9px 0; }
dt { font-weight: 650; }
dt span { margin-left: 6px; font-size: .79rem; font-weight: 400; color: var(--m-sub); }
dd { text-align: right; }
.width-diff, .basis, .scale { justify-content: space-between; font-size: .86rem; color: var(--m-soft); }
.futures { display: flex; flex-direction: column; gap: 20px; justify-content: space-between; }
.contract .m-change { font-size: .85rem; margin-left: 10px; }
h4 { font-size: .9rem; font-weight: 550; }
.track { height: 6px; margin: 20px 6px 12px; background: var(--m-edge); border-radius: 6px; }
.track div { height: 100%; position: relative; border-radius: inherit; background: linear-gradient(to right, var(--m-blue), var(--m-mauve)); }
.track div::after { content: ''; position: absolute; width: 12px; height: 12px; border-radius: 50%; right: -6px; top: -3px; background: var(--m-ink); box-shadow: 0 0 0 4px #b4befe3b; }
.scale { color: var(--m-sub); font-size: .76rem; gap: 6px; }
.basis { border-top: 1px solid var(--m-border); padding-top: 16px; }
.futures b { color: var(--m-lav); }
@media (max-width: 470px) {
  dt span { display: block; margin-left: 0; }
  .indices > div { grid-template-columns: 1fr auto 4.4rem; font-size: .81rem; }
}
</style>
