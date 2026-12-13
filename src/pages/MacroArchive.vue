<script setup>
import { computed, ref } from 'vue'
import { useMacro } from '../lib/macro/useMacro.js'
import { number } from '../lib/macro/format.js'
import MacroHeader from '../components/macro/MacroHeader.vue'
import FeedState from '../components/macro/FeedState.vue'
import Icon from '../components/macro/MacroIcon.vue'
import SiteIcon from '../components/common/SiteIcon.vue'

const { index, state, preview, pageLink, retry } = useMacro({ archive: true })
const year = ref('')
const regime = ref('')
const search = ref('')
const reports = computed(() => index.value?.reports ?? [])
const years = computed(() => [...new Set(reports.value.map(item => item.date.slice(0, 4)))])
const regimes = computed(() => [...new Set(reports.value.map(item => item.regime).filter(Boolean))])
const filtered = computed(() => {
  const query = search.value.trim().toLowerCase()
  return reports.value.filter(item =>
    item.date.startsWith(year.value) && (!regime.value || item.regime === regime.value)
    && (!query || item.title?.toLowerCase().includes(query)),
  )
})
const months = computed(() => {
  const result = new Map()
  for (const entry of filtered.value) {
    const month = entry.date.slice(0, 7)
    if (!result.has(month)) result.set(month, [])
    result.get(month).push(entry)
  }
  return [...result]
})
function reset() {
  year.value = regime.value = search.value = ''
}
</script>

<template>
  <main class="macro-page">
    <MacroHeader archive :index="index" :preview="preview" :destination="pageLink('/macro')" />
    <FeedState v-if="state !== 'ready'" :state="state" @retry="retry" />
    <template v-else>
      <div class="filters" role="search" aria-label="筛选归档">
        <label>
          <SiteIcon name="search" :size="18" />
          <input v-model="search" type="search" aria-label="搜索标题" placeholder="搜索报告标题" />
        </label>
        <select v-model="year" aria-label="年份">
          <option value="">全部年份</option>
          <option v-for="value in years" :key="value" :value="value">{{ value }} 年</option>
        </select>
        <select v-model="regime" aria-label="定局">
          <option value="">全部定局</option>
          <option v-for="value in regimes" :key="value" :value="value">{{ value }}</option>
        </select>
        <div class="result">
          <span aria-live="polite">{{ filtered.length }} 期</span>
          <button type="button" @click="reset" :disabled="!search && !year && !regime">重置</button>
        </div>
      </div>
      <p v-if="preview" class="m-note">当前为模拟目录。链接演示原文路径，示例日期可能没有已发布的报告。</p>
      <div v-if="!months.length" class="no-matches m-card">没有匹配的日报，请更换筛选条件。</div>
      <details v-for="([month, rows]) in months" :key="month" open>
        <summary>{{ month.slice(0, 4) }} 年 {{ month.slice(5) }} 月 <span>{{ rows.length }} 期</span></summary>
        <a v-for="entry in rows" :key="entry.date" :href="entry.github_url"
          target="_blank" rel="noopener noreferrer" class="report-row">
          <time :datetime="entry.date">{{ entry.date }}<span v-if="entry.weekday"> · {{ entry.weekday }}</span></time>
          <span class="m-tag">{{ entry.regime || '—' }}</span>
          <strong>{{ entry.title || '—' }}</strong>
          <span class="quotes">
            <span>SPX <b class="m-num">{{ number(entry.spx_close) }}</b></span>
            <span>10Y <b class="m-num">{{ number(entry.us10y, '%') }}</b></span>
            <span>VIX <b class="m-num">{{ number(entry.vix) }}</b></span>
          </span>
          <span class="external">GitHub MD <Icon name="external" :size="15" /></span>
        </a>
      </details>
    </template>
    <nav class="m-foot" aria-label="归档页尾">
      <RouterLink class="m-link" :to="pageLink('/macro')"><Icon name="back" />宏观经济面板</RouterLink>
    </nav>
  </main>
</template>

<style scoped>
.filters { display: grid; grid-template-columns: minmax(220px, 1fr) 145px minmax(165px, 250px) auto; align-items: center; gap: 12px; margin-bottom: 20px; }
label { position: relative; display: flex; align-items: center; color: var(--m-sub); }
label svg { position: absolute; left: 14px; }
input, select { color: var(--m-ink); border: 1px solid var(--m-edge); background: #181825; border-radius: 10px; height: 45px; padding-inline: 12px; width: 100%; min-width: 0; font-size: .92rem; }
input { padding-left: 42px; }
input::placeholder { color: var(--m-sub); }
.result, .external, .quotes { display: flex; align-items: center; gap: 14px; color: var(--m-sub); font-size: .82rem; }
button { padding: 9px 4px; background: none; color: var(--m-lav); border: 0; font-weight: 600; }
button:disabled { color: #7f849c; cursor: default; }
.no-matches { text-align: center; padding: 48px 10px; color: var(--m-soft); }
details { margin-top: 26px; }
summary { padding: 6px 0 12px; font-size: 1.07rem; font-weight: 600; }
summary::marker { color: var(--m-lav); font-size: .76em; }
summary span { font-size: .82rem; color: var(--m-sub); font-weight: 400; margin-left: 8px; }
.report-row {
  display: grid; grid-template-columns: 144px 140px minmax(0, 1fr) auto auto; gap: 16px; align-items: center;
  padding: 18px 20px; background: #313244aa; border: 1px solid var(--m-border);
  color: var(--m-ink); border-radius: 12px; margin-bottom: 9px; transition: background .15s, border-color .15s;
}
.report-row:hover { background: var(--m-surface); border-color: var(--m-lav); text-decoration: none; }
.report-row time { font-size: .88rem; }
.report-row time span { color: var(--m-sub); }
.m-tag { justify-self: start; }
strong { font-size: .95rem; font-weight: 550; }
.quotes { font-size: .74rem; }
.quotes span { display: grid; }
.quotes b { font-size: .82rem; font-weight: 450; color: var(--m-ink); }
.external { gap: 6px; color: var(--m-lav); }
@media (max-width: 1050px) {
  .report-row { grid-template-columns: 140px minmax(0, 1fr) auto; gap: 8px 14px; }
  .m-tag { grid-column: 1; grid-row: 2; }
  strong { grid-column: 2; grid-row: 1; }
  .quotes { grid-column: 2; }
  .quotes span { display: inline; }
  .external { grid-column: 3; grid-row: 1 / span 2; }
}
@media (max-width: 760px) {
  .filters { grid-template-columns: 2fr 3fr; gap: 8px; }
  label { grid-column: 1/-1; }
  .result { grid-column: 1/-1; justify-content: space-between; }
  .report-row { grid-template-columns: 1fr auto; padding: 16px; gap: 10px 4px; }
  .m-tag { grid-column: 2; grid-row: 1; justify-self: end; }
  strong { grid-column: 1 / -1; grid-row: 2; }
  .quotes { grid-column: 1 / -1; grid-row: 3; justify-content: space-between; }
  .quotes span { display: grid; }
  .external { grid-column: 1 / -1; grid-row: 4; }
}
</style>
