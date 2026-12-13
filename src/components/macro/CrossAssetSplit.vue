<script setup>
import { computed } from 'vue'
import Icon from './MacroIcon.vue'
import { change, direction, number } from '../../lib/macro/format.js'
const props = defineProps({ assets: Object })
const btc = computed(() => props.assets?.btc ?? {})
const gold = computed(() => props.assets?.gold ?? {})
</script>

<template>
  <section aria-labelledby="cross-heading">
    <h2 id="cross-heading" class="m-heading"><Icon name="pulse" :size="23" />先行指标与硬通货</h2>
    <div class="m-grid">
      <article class="m-card">
        <div class="m-card-title">
          <h3 class="m-name"><Icon name="bitcoin" :size="21" />比特币 <small>BTC</small></h3>
          <span class="m-tag">纳指联动 · {{ btc.lead_signal || '—' }}</span>
        </div>
        <div class="quote">
          <strong class="m-price m-num">{{ number(btc.price, '', true) }}</strong> USD
          <span>24H <b class="m-change" :class="direction(btc.change_24h_pct)">{{ change(btc.change_24h_pct) }}</b></span>
          <span>7D <b class="m-change" :class="direction(btc.change_7d_pct)">{{ change(btc.change_7d_pct) }}</b></span>
        </div>
        <div class="detail">关键关口 <span class="m-num">{{ number(btc.key_level, ' USD', true) }}</span></div>
        <p class="m-note">{{ btc.note || '—' }}</p>
      </article>
      <article class="m-card">
        <div v-if="gold.liquidity_alert" class="squeeze" role="alert"><Icon name="alert" />股金同跌流动性挤兑警报（警惕爆杠杆多杀多）</div>
        <h3 class="m-name"><Icon name="gold" :size="21" />现货黄金 <small>XAU</small></h3>
        <div class="quote">
          <strong class="m-price m-num">{{ number(gold.spot_price) }}</strong> USD
          <span>1D <b class="m-change" :class="direction(gold.change_1d_pct)">{{ change(gold.change_1d_pct) }}</b></span>
          <span>5D <b class="m-change" :class="direction(gold.change_5d_pct)">{{ change(gold.change_5d_pct) }}</b></span>
        </div>
        <div class="detail">
          <span>期金 GC <span class="m-num">{{ number(gold.futures_gc) }}</span></span>
          <span>{{ gold.copper_gold_cue || '铜金比 —' }}</span>
        </div>
        <p class="m-note">{{ gold.note || '—' }}</p>
      </article>
    </div>
  </section>
</template>

<style scoped>
.m-name svg { color: var(--m-yellow); }
article:first-child .m-name svg { color: var(--m-peach); }
article { display: flex; flex-direction: column; }
.quote, .detail { display: flex; gap: 6px 10px; flex-wrap: wrap; align-items: baseline; font-size: .84rem; color: var(--m-sub); }
.quote { margin: 15px 0 10px; }
.quote strong, .detail .m-num { color: var(--m-ink); }
.quote > span { margin-left: 8px; }
.detail { margin-bottom: 12px; }
.m-note { border-top: 1px solid var(--m-border); margin-top: auto; padding-top: 12px; }
.squeeze { color: var(--m-red); padding: 10px; display: flex; align-items: center; gap: 8px; font-size: .88rem; font-weight: 600; border-radius: 8px; margin-bottom: 14px; background: #f38ba81a; }
</style>
