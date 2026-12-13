<script setup>
import { computed } from 'vue'
import MarkdownIt from 'markdown-it'
import Icon from './MacroIcon.vue'

const props = defineProps({ body: String })
// The report is fetched at runtime. Keep the site's Markdown engine, without raw HTML or author extensions.
const md = new MarkdownIt({ html: false, linkify: true })
const article = computed(() => {
  const tokens = md.parse(props.body || '', {})
  for (const token of tokens) {
    if (token.type.startsWith('heading_')) token.tag = 'h' + Math.min(6, Number(token.tag[1]) + 2)
  }
  return md.renderer.render(tokens, md.options, {})
})
</script>

<template>
  <section id="review" aria-labelledby="review-heading">
    <h2 class="m-heading" id="review-heading"><Icon name="book" :size="22" />深度投研复盘</h2>
    <div class="m-card">
      <article v-if="article" class="narrative" v-html="article" />
      <p v-else class="m-note">本期暂无复盘正文。</p>
    </div>
  </section>
</template>

<style scoped>
.narrative { max-width: 52rem; margin: 0 auto; padding: clamp(0px, 2vw, 24px) 0; font-size: 1.02rem; line-height: 1.95; color: var(--m-soft); }
.narrative :deep(:is(h3,h4,h5,h6)) { color: var(--m-ink); line-height: 1.55; margin: 1.6em 0 .65em; }
.narrative :deep(h3) { font-size: 1.5rem; }
.narrative :deep(h4) { font-size: 1.2rem; color: var(--m-lav); }
.narrative :deep(> :first-child) { margin-top: 0; }
.narrative :deep(p) { margin: .85em 0; }
.narrative :deep(strong) { color: var(--m-ink); }
.narrative :deep(a) { color: var(--m-blue); text-decoration: underline; text-underline-offset: 3px; }
.narrative :deep(:is(ul,ol)) { padding-left: 1.55em; }
.narrative :deep(li + li) { margin-top: .5em; }
.narrative :deep(code) { color: var(--m-mauve); background: #181825; font: .9em/1.65 var(--m-mono); padding: .15em .35em; border-radius: .25em; }
.narrative :deep(pre) { padding: 1em; overflow: auto; background: #181825; border-radius: 8px; }
.narrative :deep(blockquote) { border-left: 3px solid var(--m-lav); padding-left: 1em; margin-inline: 0; }
.narrative :deep(table) { display: block; border-collapse: collapse; overflow-x: auto; }
.narrative :deep(:is(td,th)) { padding: .45em 1em; border: 1px solid var(--m-edge); }
.narrative :deep(th) { background: var(--m-border); }
.narrative :deep(img) { max-width: 100%; }
</style>
