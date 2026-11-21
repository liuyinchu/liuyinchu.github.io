<script setup>
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import projects from '../data/featured-projects.json'
import { filterFeaturedProjects, projectCategory } from '../utils/featuredCatalog.mjs'
import PrintedProof from '../components/featured/PrintedProof.vue'
import ProofRack from '../components/featured/ProofRack.vue'
import ProjectLink from '../components/featured/ProjectLink.vue'

const PrintWorkshop = defineAsyncComponent(() => import('../components/featured/PrintWorkshop.vue'))
const route = useRoute()
const router = useRouter()
const indexById = new Map(projects.map((project, index) => [project.id, index]))
const selectedIndex = computed(() => indexById.get(route.query.project) ?? 0)
const selected = computed(() => projects[selectedIndex.value])
const scene = ref('rack')
const query = ref('')
const category = ref('')
const pageSize = 9
const visibleCount = ref(pageSize)
const categories = [...new Set(projects.map(projectCategory))]
const results = computed(() => filterFeaturedProjects(projects, query.value, category.value))
const visibleProjects = computed(() => results.value.slice(0, visibleCount.value))
const hero = ref(null)
const projectTitle = ref(null)
const serial = n => String(n).padStart(2, '0')
const title = "夜班印刷所 · 精选项目 · LiuYinChu'Space"
let previousTitle = ''

function selectProject(id) {
  if (!indexById.has(id)) return
  return router.replace({ path: route.path, query: { ...route.query, project: id } })
}

function step(direction) {
  const next = (selectedIndex.value + direction + projects.length) % projects.length
  return selectProject(projects[next].id)
}

async function openEdition(project) {
  await selectProject(project.id)
  await nextTick()
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  hero.value?.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' })
  projectTitle.value?.focus({ preventScroll: true })
}

function resetFilters() {
  query.value = ''
  category.value = ''
}

watch([query, category], () => { visibleCount.value = pageSize }, { flush: 'sync' })
onMounted(() => { previousTitle = document.title; document.title = title })
onBeforeUnmount(() => { if (document.title === title) document.title = previousTitle })
</script>

<template>
  <div class="press-room" data-page="featured-projects">
    <header class="archive-header">
      <div class="archive-header__inner">
        <RouterLink :to="{ path: '/', hash: '#projects' }" class="press-brand" aria-label="返回首页的代码与项目板块">
          <span class="brand-sign" aria-hidden="true">←</span>
          <span>LiuYinChu'Space</span>
        </RouterLink>
        <span class="header-place">精选项目</span>
        <nav aria-label="精选项目导航">
          <a v-if="projects.length" href="#press-index">印样目录</a>
          <RouterLink to="/code">全部项目 <span aria-hidden="true">↗</span></RouterLink>
        </nav>
      </div>
    </header>

    <main>
      <section ref="hero" class="atelier" aria-labelledby="atelier-title" :style="{ '--active-ink': selected?.ink || '#b5cec2' }">
        <div class="atelier-room" aria-hidden="true"></div>
        <div class="atelier-spread">
          <div class="atelier-heading">
            <div class="press-wordmark" lang="en"><i aria-hidden="true"></i> Night Shift Press</div>
            <h1 id="atelier-title">夜班印刷所</h1>
          </div>

          <template v-if="selected">
            <article class="edition-notes" aria-labelledby="proof-name">
              <div class="edition-rule"><i></i><span>本次展印</span><span>{{ projectCategory(selected) }}</span></div>
              <div aria-live="polite" aria-atomic="true">
                <h2 id="proof-name" ref="projectTitle" tabindex="-1">{{ selected.name }}</h2>
                <p>{{ selected.description }}</p>
              </div>
              <div class="edition-links">
                <ProjectLink class="open-project" :to="selected.homepage">打开项目 <span aria-hidden="true">{{ selected.homepage.startsWith('/') ? '→' : '↗' }}</span></ProjectLink>
                <ProjectLink class="open-repo" :to="selected.repo">代码仓库 <span aria-hidden="true">↗</span></ProjectLink>
              </div>
            </article>

            <div class="exhibition">
              <div class="scene-stage" :class="{ 'bench-view': scene === 'bench' }">
                <ProofRack v-if="scene === 'rack'" :projects="projects" :selected-id="selected.id" @select="selectProject" />
                <PrintWorkshop v-else :projects="projects" :selected-id="selected.id" @select="selectProject" />
              </div>
              <div class="exhibit-controls">
                <div class="exhibit-toolbar" role="group" aria-label="展览视角">
                  <button type="button" aria-label="切换到展架" :aria-pressed="scene === 'rack'" @click="scene = 'rack'">展架</button>
                  <button type="button" aria-label="切换到印刷台" :aria-pressed="scene === 'bench'" @click="scene = 'bench'">印刷台</button>
                </div>
                <span class="scene-hint">{{ scene === 'rack' ? '横向拖动翻阅，轻点当前印样看背面' : '拖动环视工作台，点选悬挂的印样' }}</span>
                <div class="edition-stepper" role="group" aria-label="切换印样">
                  <button v-if="projects.length > 1" type="button" aria-label="上一张样张" @click="step(-1)">←</button>
                  <span><b>{{ serial(selectedIndex + 1) }}</b><i>/</i>{{ serial(projects.length) }}</span>
                  <button v-if="projects.length > 1" type="button" aria-label="下一张样张" @click="step(1)">→</button>
                </div>
              </div>
            </div>
          </template>
          <p v-else class="empty-edition">目前没有上架的精选项目。</p>
        </div>
      </section>

      <section v-if="projects.length" id="press-index" class="archive-index" aria-labelledby="drawer-title">
        <div class="index-inner">
          <div class="index-toolbar">
            <div class="index-title">
              <h2 id="drawer-title">印样目录</h2>
              <span aria-live="polite">{{ results.length }} 件作品</span>
            </div>
            <div class="catalog-tools" role="search" aria-label="筛选印样目录">
              <label class="catalog-search">
                <img src="/portal-icons/spotlight.svg" alt="">
                <input v-model="query" type="search" aria-label="搜索精选项目" placeholder="搜索项目、关键词">
              </label>
              <select v-model="category" aria-label="按分类筛选">
                <option value="">全部分类</option>
                <option v-for="item in categories" :key="item" :value="item">{{ item }}</option>
              </select>
            </div>
          </div>
          <ul v-if="results.length" class="index-entries">
            <li v-for="project in visibleProjects" :key="project.id">
              <button class="proof-option" type="button" :aria-pressed="selected.id === project.id" :aria-label="'选择 ' + project.name" @click="openEdition(project)">
                <span class="catalog-caption">
                  <span><small><b>Nº {{ serial(indexById.get(project.id) + 1) }}</b> / {{ projectCategory(project) }}</small><strong>{{ project.name }}</strong></span>
                  <span class="show-print" aria-hidden="true">↗</span>
                </span>
                <span class="catalog-art">
                  <PrintedProof variant="art" :project="project" :index="indexById.get(project.id)" />
                </span>
              </button>
            </li>
          </ul>
          <div v-else class="empty-index" role="status">没有找到匹配的印样。<button type="button" @click="resetFilters">清除筛选</button></div>
          <button v-if="visibleCount < results.length" type="button" class="more-prints" @click="visibleCount += pageSize">显示更多 <span aria-hidden="true">↓</span></button>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.press-room {
  --night: #171d23;
  --ivory: #eee5d5;
  --paper: #eee9df;
  --type: #252822;
  --faint: #635f55;
  --serif: Georgia, "Noto Serif SC", "Songti SC", "STSong", serif;
  --mono: ui-monospace, "SFMono-Regular", Consolas, monospace;
  --gutter: clamp(20px, 5.8vw, 96px);
  min-height: 100svh;
  color: var(--ivory);
  background: var(--night);
  font-family: Inter, -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
}
.archive-header { background: #151a1f; border-bottom: 1px solid #494b46; }
.archive-header__inner, .atelier-spread, .index-inner {
  width: min(100%, 1660px);
  margin-inline: auto;
  padding-inline: var(--gutter);
}
.archive-header__inner { display: flex; align-items: center; min-height: 58px; gap: 18px; }
.press-brand, .archive-header nav a { display: inline-flex; align-items: center; color: #ede6d7; text-decoration: none; }
.press-brand { gap: 8px; font: 600 clamp(16px, 1.55vw, 22px)/1 var(--serif); letter-spacing: -.04em; }
.brand-sign { color: #cdac7e; font: 24px/1 Georgia, serif; }
.header-place { padding-left: 18px; border-left: 1px solid #565750; font-size: 12px; color: #c6c3b8; }
.archive-header nav { display: flex; align-items: center; gap: clamp(16px, 2.8vw, 40px); margin-left: auto; }
.archive-header nav a { min-height: 44px; gap: 9px; font-size: 13px; }
.archive-header a:hover { color: #f1cd9e; }
.atelier { isolation: isolate; position: relative; background: #20282b; overflow: clip; scroll-margin-top: 0; }
.atelier-room {
  position: absolute; inset: 0; z-index: -2;
  background: #222a2c url('/featured/atelier.jpg') center 55% / cover no-repeat;
}
.atelier-room::after {
  content: ""; position: absolute; inset: 0;
  background: linear-gradient(90deg, #10171ba8 0%, #131a1f95 25%, #18202339 49%, #18202008 74%, #0f14192e),
    linear-gradient(0deg, #13171bd1 0%, transparent 24%, transparent 87%, #15191c52);
}
.atelier-spread {
  display: grid;
  grid-template-columns: minmax(0, .83fr) minmax(0, 1.22fr);
  grid-template-areas: "title exhibit" "notes exhibit";
  column-gap: clamp(12px, 2.6vw, 46px);
  padding-block: clamp(20px, 2.15vw, 39px) clamp(24px, 2.4vw, 39px);
}
.atelier-heading { grid-area: title; align-self: end; padding-bottom: clamp(22px, 2.8vw, 44px); }
.press-wordmark { display: flex; align-items: center; gap: 13px; margin-bottom: 12px; font: italic 500 clamp(18px, 1.9vw, 29px)/1.2 var(--serif); color: #e5c294; }
.press-wordmark i { width: 32px; height: 1px; background: currentColor; }
.atelier h1 { margin: 0; font: 700 clamp(43px, 5.1vw, 86px)/1.12 var(--serif); letter-spacing: -.055em; color: #f8efd9; text-wrap: balance; }
.edition-notes { grid-area: notes; align-self: start; min-width: 0; max-width: 460px; padding-bottom: 10px; }
.edition-rule { display: flex; align-items: center; gap: 10px; color: #c9c9bd; font-size: 11px; letter-spacing: .06em; }
.edition-rule > i { width: 7px; height: 7px; background: var(--active-ink); transform: rotate(45deg); }
.edition-rule > span:last-child::before { content: "/"; color: #8d958f; margin-right: 10px; }
.edition-notes h2 { margin: 11px 0 10px; font: 600 clamp(24px, 2.45vw, 42px)/1.12 var(--serif); letter-spacing: -.04em; overflow-wrap: break-word; text-wrap: balance; color: #fff6e9; }
.edition-notes h2:focus { outline: none; }
.edition-notes p { max-width: 35em; margin: 0; color: #d0d1c7; font-size: clamp(13px, 1.07vw, 16px); line-height: 1.75; }
.edition-links { display: flex; align-items: center; gap: clamp(16px, 2.1vw, 34px); flex-wrap: wrap; margin-top: clamp(15px, 1.8vw, 27px); }
.edition-links a { display: inline-flex; align-items: center; min-height: 43px; gap: 16px; font-size: 13px; font-weight: 650; text-decoration: none; }
.edition-links a > span { font: 18px/1 system-ui, sans-serif; }
.open-project { padding: 0 20px; background: #eee4ce; color: #252821; border: 1px solid #eee4ce; }
.open-project:hover { color: #151a19; background: #ffefd1; }
.open-repo { color: #f3ebe0; }
.open-repo:hover { color: #f2cd9b; text-decoration: underline; text-underline-offset: 5px; }
.exhibition { grid-area: exhibit; position: relative; display: grid; grid-template-rows: minmax(0, 1fr) auto; min-width: 0; }
.exhibit-toolbar {
  display: inline-flex; justify-self: end; align-items: center; padding: 2px;
  border: 1px solid #aaaa9057; border-radius: 22px; background: #172024bf;
}
.exhibit-toolbar button {
  min-height: 32px; min-width: 60px; border: 0; border-radius: 18px;
  background: transparent; color: #cdd0c8; padding-inline: 13px; font-size: 12px; cursor: pointer;
}
.exhibit-toolbar button[aria-pressed="true"] { color: #292a23; background: #e9dfc9; }
.scene-stage { height: clamp(330px, 34vw, 490px); min-width: 0; position: relative; }
.scene-stage > * { width: 100%; height: 100%; }
.exhibit-controls { display: flex; align-items: center; justify-content: space-between; gap: 10px; border-top: 1px solid #cbc3ac3d; padding-top: 8px; }
.scene-hint { font-size: 11px; color: #d0cfc2; line-height: 1.45; }
.edition-stepper { flex-shrink: 0; display: flex; align-items: center; gap: 9px; }
.edition-stepper button {
  display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%;
  border: 1px solid #a8aa9790; background: #1720239c; color: #f3e9d5; cursor: pointer; font: 17px/1 system-ui, sans-serif;
}
.edition-stepper button:hover { background: #eee4cd; color: #222520; }
.edition-stepper > span { display: flex; gap: 7px; align-items: baseline; font: 11px/1 var(--mono); color: #d1ccbe; }
.edition-stepper b { color: #f3eada; font-size: 14px; }
.edition-stepper i { font-style: normal; color: #969b91; }
.empty-edition { grid-area: notes; color: #ddd7c8; padding: 0 0 45px; }
.archive-index { background: var(--paper); color: var(--type); color-scheme: light; scroll-margin-top: 0; }
.index-inner { padding-block: clamp(25px, 2.7vw, 47px) clamp(40px, 5.5vw, 85px); }
.index-toolbar { display: flex; justify-content: space-between; align-items: center; gap: 18px; margin-bottom: 20px; }
.index-title, .catalog-tools, .catalog-search { display: flex; align-items: center; }
.index-title { gap: 14px; align-items: baseline; }
.index-title h2 { margin: 0; font: 650 clamp(25px, 2.65vw, 43px)/1.1 var(--serif); letter-spacing: -.055em; }
.index-title > span { color: var(--faint); font-size: 12px; white-space: nowrap; }
.catalog-tools { gap: 10px; }
.catalog-search, .catalog-tools select {
  color: var(--type); background: #f5f0e7; border: 1px solid #c6bfb1; border-radius: 3px; min-height: 38px;
}
.catalog-search { gap: 8px; padding: 0 10px; }
.catalog-search:focus-within { outline: 2px solid #47615f; outline-offset: 1px; }
.catalog-search img { width: 15px; height: 15px; opacity: .7; }
.catalog-search input { padding: 6px 0; width: clamp(120px, 13vw, 200px); min-width: 0; background: none; color: var(--type); border: 0; outline: none; font-size: 12px; }
.catalog-search input::placeholder { color: #696b61; }
.catalog-tools select { max-width: 150px; padding-inline: 10px 6px; font-size: 12px; cursor: pointer; }
.archive-index :focus-visible { outline-color: #47615f; }
.index-entries { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(12px, 1.65vw, 26px); margin: 0; padding: 0; list-style: none; }
.index-entries li { min-width: 0; }
.proof-option {
  display: block; width: 100%; height: 100%; text-align: start; border: 0; padding: 0 0 10px; color: var(--type); background: transparent; cursor: pointer;
  border-top: 1px solid #c2b9aa;
}
.catalog-art { display: block; position: relative; width: 100%; aspect-ratio: 2.35; overflow: hidden; background: #303737; }
.catalog-art > .printed-proof { transition: transform .3s ease; }
.proof-option:hover .catalog-art > .printed-proof { transform: scale(1.035); }
.catalog-caption small b { font: 500 10px/1 var(--mono); letter-spacing: .03em; }
.catalog-caption { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-block: 9px 12px; }
.catalog-caption small { color: #656459; font-size: 11px; }
.catalog-caption strong { display: block; margin-top: 4px; font: 600 clamp(17px, 1.55vw, 24px)/1.2 var(--serif); letter-spacing: -.025em; overflow-wrap: anywhere; }
.show-print { font: 18px/1 system-ui, sans-serif; }
.proof-option[aria-pressed="true"] { border-top-color: #67644d; }
.empty-index { padding: 24px 0; color: var(--faint); }
.empty-index button, .more-prints { color: var(--type); cursor: pointer; }
.empty-index button { margin-left: 12px; background: none; border: 0; text-decoration: underline; text-underline-offset: 4px; }
.more-prints { display: block; padding: 10px 22px; margin: 22px auto 0; background: #f7f2e8; border: 1px solid #b8b09f; border-radius: 3px; }
@media (min-width: 751px) and (max-height: 760px) {
  .atelier-spread { padding-block: 16px 20px; }
  .scene-stage { height: clamp(315px, 51vh, 411px); }
}
@media (max-width: 900px) {
  .press-room { --gutter: clamp(21px, 4vw, 38px); }
  .scene-hint { max-width: 12em; }
  .index-entries { gap: 14px; }
}
@media (max-width: 750px) {
  .atelier-spread { grid-template-columns: 1fr; grid-template-areas: "title" "exhibit" "notes"; padding-block: 22px 27px; }
  .atelier-heading { padding-bottom: 3px; }
  .atelier h1 { font-size: clamp(39px, 8.7vw, 60px); }
  .press-wordmark { margin-bottom: 6px; font-size: 15px; }
  .press-wordmark i { width: 21px; }
  .exhibition { margin-top: 3px; }
  .exhibit-toolbar { z-index: 3; }
  .exhibit-toolbar button { min-width: 48px; min-height: 34px; padding-inline: 10px; }
  .scene-stage { height: clamp(250px, 68vw, 345px); }
  .exhibit-controls { display: grid; grid-template-columns: 1fr auto; padding-top: 6px; gap: 5px; }
  .exhibit-toolbar { justify-self: start; }
  .edition-stepper { grid-column: 2; grid-row: 1; }
  .scene-hint { grid-column: 1 / -1; color: #dcd7c9; max-width: none; font-size: 11px; }
  .edition-stepper button { width: 39px; height: 39px; }
  .edition-notes { padding: 15px 0 0; max-width: none; }
  .edition-rule { font-size: 10.5px; }
  .edition-notes h2 { margin: 6px 0 4px; font-size: clamp(25px, 5.3vw, 34px); }
  .edition-links { margin-top: 11px; }
  .edition-links a { min-height: 41px; }
  .atelier { background: #181e22; }
  .atelier-room {
    bottom: auto;
    height: calc(clamp(250px, 68vw, 345px) + 145px);
    background-size: auto 100%;
    background-position: 95% center;
  }
  .atelier-room::after {
    background: linear-gradient(0deg, #181e22 0%, #181e221c 9%, transparent 22%),
      linear-gradient(90deg, #11191c87 0%, transparent 70%);
  }
  .index-toolbar { align-items: flex-start; flex-direction: column; gap: 15px; }
  .catalog-tools { width: 100%; }
  .catalog-search { flex: 1; }
  .catalog-search input { width: 100%; }
  .index-entries { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 15px; }
  .catalog-art { aspect-ratio: 1.65; }
}
@media (max-width: 470px) {
  .press-room { --gutter: 18px; }
  .archive-header__inner { gap: 10px; min-height: 49px; }
  .header-place { display: none; }
  .archive-header nav { gap: 14px; }
  .archive-header nav a { font-size: 12px; }
  .catalog-caption { padding-top: 8px; align-items: end; }
  .catalog-caption strong { font-size: 16px; }
  .index-entries { gap: 14px 10px; }
}
@media (prefers-reduced-motion: reduce) {
  .catalog-art > .printed-proof { transition: none; }
}
</style>
