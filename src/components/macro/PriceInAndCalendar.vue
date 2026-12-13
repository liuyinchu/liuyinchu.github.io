<script setup>
import Icon from './MacroIcon.vue'

const props = defineProps({ checks: Array, events: Array, generatedAt: String })

// Reports can also include follow-ups beyond the 72-hour window. Event times are in Beijing.
function isLater(item) {
  const clock = item.event?.match(/^(\d{2}:\d{2})/)?.[1] || '00:00'
  const when = Date.parse(item.date + 'T' + clock + ':00+08:00')
  return when - Date.parse(props.generatedAt) > 72 * 3600000
}

function verdictTone(value = '') {
  if (/利好不涨|Sell_the_News/i.test(value)) return 'warning'
  if (/利空不跌/.test(value)) return 'calm'
  return ''
}
</script>

<template>
  <div class="m-grid outlook">
    <section class="m-card">
      <h2 class="m-name"><Icon name="checklist" :size="21" />计价度检验</h2>
      <p v-if="!checks?.length" class="m-note">—</p>
      <article v-for="(item, i) in checks" :key="i" class="check">
        <h3>{{ item.event || '—' }}</h3>
        <dl>
          <dt>原预期</dt><dd>{{ item.expectation || '—' }}</dd>
          <dt>价格反应</dt><dd>{{ item.price_reaction || '—' }}</dd>
        </dl>
        <span class="m-tag" :class="verdictTone(item.verdict)">{{ item.verdict || '—' }}</span>
      </article>
    </section>
    <section class="m-card">
      <h2 class="m-name"><Icon name="calendar" :size="20" />未来 48–72h 风险日历 <small>北京时间</small></h2>
      <p v-if="!events?.length" class="m-note">—</p>
      <ol v-else>
        <li v-for="(item, i) in events" :key="i">
          <div class="time">
            <time>{{ item.date || '—' }}</time>
            <span v-if="isLater(item)">后续关注</span>
            <span class="m-tag" :class="item.impact?.toLowerCase()">{{ item.impact?.toUpperCase() || '—' }}</span>
          </div>
          <h3>{{ item.event || '—' }}</h3>
          <p class="m-note">{{ item.watch_focus || '—' }}</p>
        </li>
      </ol>
    </section>
  </div>
</template>

<style scoped>
.outlook { margin-top: var(--m-gap); }
.m-name { margin-bottom: 16px; font-size: 1.08rem; }
.m-name svg { color: var(--m-lav); }
h3 { font-size: .95rem; font-weight: 600; }
.check + .check { margin-top: 18px; padding-top: 18px; border-top: 1px solid var(--m-border); }
dl { display: grid; grid-template-columns: auto 1fr; gap: 6px 14px; color: var(--m-soft); font-size: .86rem; margin: 10px 0; }
dt { color: var(--m-sub); }
ol { padding: 0 0 0 5px; margin: 0; list-style: none; }
li { position: relative; padding-left: 20px; }
li:not(:last-child) { padding-bottom: 16px; }
li:not(:last-child)::before { content: ''; position: absolute; left: 0; top: 12px; bottom: -12px; width: 1px; background: var(--m-edge); }
li::after { content: ''; position: absolute; left: -4px; top: 9px; width: 9px; height: 9px; border-radius: 50%; background: var(--m-lav); }
.time { display: flex; align-items: center; gap: 10px; margin-bottom: 4px; color: var(--m-sub); font-size: .84rem; }
.time .m-tag { padding: 3px 7px; font-size: .72rem; }
</style>
