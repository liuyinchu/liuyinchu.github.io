<script setup>
import Icon from './MacroIcon.vue'
import { statusText } from '../../lib/macro/format.js'
defineProps({ data: { type: Object, required: true } })
</script>

<template>
  <section class="m-hero regime" aria-labelledby="regime-title">
    <div class="verdict">
      <div class="m-eyebrow"><Icon name="target" />市场定局</div>
      <div class="labels">
        <h2 id="regime-title">{{ data.regime?.label || '—' }}</h2>
        <span class="m-tag position" aria-label="仓位策略"><Icon name="shield" :size="16" />{{ data.action_posture?.label || '—' }}</span>
        <span class="m-tag" :class="data.dxy_oil_gate?.status">
          <i class="m-dot" />DXY × 原油 · {{ statusText[data.dxy_oil_gate?.status] || '—' }}
        </span>
      </div>
      <p>{{ data.core_thesis || data.headline || '—' }}</p>
      <p v-if="data.dxy_oil_gate?.summary" class="summary">{{ data.dxy_oil_gate.summary }}</p>
    </div>
    <div class="trigger">
      <strong><Icon name="alert" />改判触发条件</strong>
      <span>{{ data.flip_trigger || '—' }}</span>
    </div>
  </section>
</template>

<style scoped>
.verdict { padding: 24px 28px 22px; width: 73%; }
.labels, .trigger, .trigger strong { display: flex; align-items: center; gap: 10px; }
.labels { flex-wrap: wrap; margin: 9px 0 12px; }
h2 { color: var(--m-lav); font-size: clamp(1.65rem, 2.35vw, 2rem); line-height: 1.35; margin-right: 6px; }
.position { color: var(--m-mauve); }
p { font-size: .98rem; line-height: 1.8; }
.summary { margin-top: 4px; color: var(--m-soft); font-size: .86rem; }
.trigger { gap: 18px; padding: 14px 28px; border-top: 1px solid #fab38730; background: linear-gradient(90deg, #fab38716, #f9e2af0a), #252433; color: var(--m-soft); font-size: .89rem; }
.trigger strong { color: var(--m-peach); flex-shrink: 0; }
@media (max-width: 900px) {
  .verdict { width: 70%; }
}
@media (max-width: 760px) {
  .verdict { width: 100%; padding: 20px; }
  h2 { width: 100%; }
  .trigger { padding: 14px 20px; display: grid; gap: 6px; }
  p { font-size: .92rem; }
}
</style>
