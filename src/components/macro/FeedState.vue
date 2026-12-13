<script setup>
import { useRoute } from 'vue-router'
import { REPO_URL } from '../../lib/macro/fetcher.mjs'
import Icon from './MacroIcon.vue'

defineProps({ state: String })
defineEmits(['retry'])
const route = useRoute()
const development = import.meta.env.DEV
</script>

<template>
  <div v-if="state === 'loading'" class="loading" role="status">
    <div class="m-card">正在读取宏观日报…</div>
    <div v-for="n in 4" :key="n" class="m-card" />
  </div>
  <section v-else class="m-hero empty" aria-live="polite">
    <div class="m-eyebrow"><Icon name="clock" />每日宏观报告</div>
    <h2>{{ state === 'empty' ? '数据同步准备中' : '暂时无法读取日报' }}</h2>
    <p>{{ state === 'empty' ? '报告索引尚未发布。首期日报发布后，在此刷新即可查看。' : '当前无法加载报告或解析数据，请稍后重试，也可以直接查看仓库原文。' }}</p>
    <div class="m-actions">
      <RouterLink v-if="development" class="m-button primary" :to="{ path: route.path, query: { sample: '1' } }">
        预览示例数据<Icon name="arrow" />
      </RouterLink>
      <button type="button" class="m-button" @click="$emit('retry')"><Icon name="refresh" />重新加载</button>
      <a class="m-link" :href="REPO_URL" target="_blank" rel="noopener noreferrer">前往 GitHub 仓库查看<Icon name="external" :size="15" /></a>
    </div>
  </section>
</template>

<style scoped>
.empty { padding: clamp(28px, 5vw, 72px) clamp(20px, 4vw, 52px); }
h2 { margin: 18px 0 12px; font-size: clamp(1.55rem, 3vw, 2rem); }
p { max-width: min(570px, 65%); color: var(--m-soft); }
.m-actions { margin-top: 28px; }
.m-link { margin: 0 8px; }
.loading { display: grid; gap: 16px; grid-template-columns: repeat(4, 1fr); }
.loading > div { min-height: 200px; background: linear-gradient(110deg, #31324488, #45475a66); }
.loading > div:first-child { grid-column: 1/-1; color: var(--m-soft); }
@media (max-width: 760px) {
  p { max-width: 100%; }
  .m-link { width: 100%; margin: 8px 0 0; }
  .loading { grid-template-columns: 1fr 1fr; }
}
</style>
