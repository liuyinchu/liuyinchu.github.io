<script setup>
import { computed } from 'vue'
import SiteIcon from '../common/SiteIcon.vue'
import Icon from './MacroIcon.vue'
import { githubUrl, REPO_URL } from '../../lib/macro/fetcher.mjs'
import { timestamp } from '../../lib/macro/format.js'
import './macro.css'

const props = defineProps({
  archive: Boolean, preview: Boolean, index: Object, data: Object, destination: Object,
})
const session = computed(() => ({
  trading_day_daily: '交易日盘后主报', weekend_holiday_daily: '周末休市观察',
})[props.data?.session_type])
</script>

<template>
  <header class="mast">
    <div>
      <div class="title-line">
        <h1>{{ archive ? '历史归档' : '宏观经济面板' }}</h1>
        <RouterLink v-if="preview" class="m-tag warning demo" :to="archive ? '/macro/archive' : '/macro'"
          title="退出示例，查看正式数据">示例数据 · 退出</RouterLink>
        <span v-if="!archive" class="cadence"><Icon name="clock" :size="15" />每日快照 · 计划 08:20 UTC+8 更新</span>
      </div>
      <div v-if="archive" class="meta">
        <span>宏观经济面板</span>
        <template v-if="index">
          <span>共收录 {{ index.reports.length }} 期宏观日报</span>
          <span>最新更新于 <time>{{ index.latest_date }}</time></span>
        </template>
      </div>
      <div v-else-if="data" class="meta">
        <span><Icon name="calendar" :size="16" /><time>{{ data.date || index.latest_date }}</time>{{ session }}</span>
        <span>美东截止 <time>{{ timestamp(data.market_as_of_et, 'America/New_York') }} ET</time></span>
        <span>北京编制 <time>{{ timestamp(data.generated_at, 'Asia/Shanghai') }} UTC+8</time></span>
      </div>
    </div>
    <nav class="m-actions" aria-label="宏观日报导航">
      <RouterLink :to="destination" class="m-button primary">
        <Icon :name="archive ? 'back' : 'archive'" />{{ archive ? '返回面板' : '历史归档' }}
      </RouterLink>
      <a v-if="archive || (index && !preview)" :href="archive ? REPO_URL : githubUrl(index.latest_path)"
        class="m-button" target="_blank" rel="noopener noreferrer">
        <SiteIcon name="github" />{{ archive ? 'GitHub 仓库' : '查看原文' }}<Icon name="external" :size="14" />
      </a>
      <a v-else-if="preview" class="m-button" href="#review"><Icon name="book" />深度复盘</a>
    </nav>
  </header>
</template>

<style scoped>
.mast, .title-line, .meta, .meta span, .cadence { display: flex; align-items: center; }
.mast { justify-content: space-between; gap: 18px; flex-wrap: wrap; margin-bottom: 24px; }
.title-line { flex-wrap: wrap; gap: 10px 16px; }
h1 { font-size: clamp(1.75rem, 2.65vw, 2.15rem); letter-spacing: .015em; line-height: 1.3; }
.cadence { gap: 6px; color: var(--m-soft); font-size: .84rem; }
.demo { text-decoration: none; }
.meta { flex-wrap: wrap; gap: 6px 0; margin-top: 10px; color: var(--m-sub); font-size: .82rem; }
.meta span { gap: 7px; }
.meta span + span::before { content: ''; height: 12px; width: 1px; background: var(--m-edge); margin: 0 7px 0 14px; }
@media (max-width: 680px) {
  .meta span:first-child, .cadence { width: 100%; }
  .meta span + span::before { display: none; }
  .meta { column-gap: 14px; font-size: .78rem; }
  .mast { margin-bottom: 18px; gap: 15px; }
}
</style>
