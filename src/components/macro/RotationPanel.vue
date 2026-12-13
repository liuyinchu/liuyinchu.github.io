<script setup>
import { computed } from 'vue'
import { change, direction } from '../../lib/macro/format.js'
import Icon from './MacroIcon.vue'

const props = defineProps({ rotation: Object })
const sectors = computed(() => [
  ...(props.rotation?.leaders ?? []).slice(0, 3),
  ...(props.rotation?.laggards ?? []).slice(0, 3),
])
const scale = computed(() => Math.max(0, ...sectors.value.map(q => Math.abs(q.change_1d_pct ?? 0))))
</script>

<template>
  <article class="m-card rotation">
    <div class="m-card-title">
      <h3 class="m-name"><Icon name="sectors" :size="20" />板块轮动与配对观察</h3>
      <span class="m-tag">{{ rotation?.style_tag || '—' }}</span>
    </div>
    <div class="m-grid">
      <div class="chart">
        <div class="axis"><span>领涨 / 领跌</span><span>0%</span><span>日涨跌幅</span></div>
        <p v-if="!sectors.length" class="m-note">—</p>
        <div v-for="(q, i) in sectors" :key="i" class="bar">
          <span>{{ q.name || '—' }} <small>{{ q.symbol }}</small></span>
          <div class="plot" aria-hidden="true">
            <i v-if="scale && q.change_1d_pct" :class="direction(q.change_1d_pct)"
              :style="{ width: (Math.abs(q.change_1d_pct) / scale * 50) + '%' }" />
          </div>
          <span class="m-change" :class="direction(q.change_1d_pct)">{{ change(q.change_1d_pct) }}</span>
        </div>
      </div>
      <div class="pairs">
        <p v-if="!rotation?.pair_watches?.length" class="m-note">—</p>
        <div v-for="(item, i) in rotation?.pair_watches" :key="i">
          <div class="m-card-title">
            <h4>{{ item.pair || '—' }}</h4>
            <span class="reading">{{ item.reading || '—' }}</span>
          </div>
          <p class="m-note">{{ item.signal || '—' }}</p>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.rotation { margin-top: var(--m-gap); }
.m-name svg { color: var(--m-lav); }
.m-grid { margin-top: 20px; }
.chart { display: flex; flex-direction: column; }
.bar, .axis { display: grid; align-items: center; grid-template-columns: minmax(90px, 28%) 1fr 4.9rem; font-size: .85rem; gap: 8px; }
.bar { min-height: 38px; flex: 1; }
.axis, small { color: var(--m-sub); font-size: .77rem; }
.axis span:nth-child(2) { text-align: center; }
.bar span:last-child, .axis span:last-child { text-align: right; }
.plot { position: relative; height: 100%; display: flex; align-items: center; }
.plot::before { content: ''; position: absolute; left: 50%; height: 100%; width: 1px; background: var(--m-edge); }
.plot i { position: absolute; height: 10px; background: currentColor; }
.plot .up { left: 50%; border-radius: 0 3px 3px 0; }
.plot .down { right: 50%; border-radius: 3px 0 0 3px; }
.pairs { border-left: 1px solid var(--m-border); padding-left: 24px; margin-left: 8px; }
.pairs > div + div { margin-top: 13px; border-top: 1px solid var(--m-border); padding-top: 13px; }
h4 { font-size: .91rem; font-weight: 600; }
.reading { font-family: var(--m-mono); color: var(--m-lav); font-size: .8rem; }
p { margin-top: 4px; }
@media (max-width: 760px) {
  .pairs { margin: 8px 0 0; padding: 16px 0 0; border: 0; border-top: 1px solid var(--m-border); }
}
</style>
