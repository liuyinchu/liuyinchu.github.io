<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import projects from '../data/featured-projects.json'
import PrintedProof from '../components/featured/PrintedProof.vue'
import PrintWorkshop from '../components/featured/PrintWorkshop.vue'
import ProjectLink from '../components/featured/ProjectLink.vue'

const selectedId = ref(projects[0]?.id)
const selectedIndex = computed(() => Math.max(0, projects.findIndex(project => project.id === selectedId.value)))
const selected = computed(() => projects[selectedIndex.value])
const number = value => String(value).padStart(2, '0')
const pageTitle = "夜班印刷所 · 精选项目 · LiuYinChu'Space"
let previousTitle = ''

function turnProof(step) {
  const index = (selectedIndex.value + step + projects.length) % projects.length
  selectedId.value = projects[index].id
}

onMounted(() => {
  previousTitle = document.title
  document.title = pageTitle
})
onBeforeUnmount(() => {
  if (document.title === pageTitle) document.title = previousTitle
})
</script>

<template>
  <div class="press-room" data-page="featured-projects">
    <header class="press-header">
      <div class="press-header__inner">
        <RouterLink :to="{ path: '/', hash: '#projects' }" class="press-brand" aria-label="返回首页的代码与项目板块">
          <span class="press-mark" aria-hidden="true"><i></i><i></i><i></i></span>
          <span>LiuYinChu'Space</span>
        </RouterLink>
        <span class="press-location">精选项目</span>
        <RouterLink to="/code" class="all-projects">全部项目 <span aria-hidden="true">→</span></RouterLink>
      </div>
    </header>

    <main class="press-main">
      <div class="page-heading">
        <h1>夜班印刷所</h1>
        <p v-if="selected">拖动工作台环视，点选晾架上的样张查看项目。</p>
      </div>

      <template v-if="selected">
        <div class="exhibit">
          <section class="scene-stage" aria-label="立体印刷工作台">
            <div class="stage-corners" aria-hidden="true"></div>
            <PrintWorkshop :projects="projects" :selected-id="selected.id" @select="selectedId = $event" />
          </section>
          <article class="proof-slip" :style="{ '--ink': selected.ink || '#9dc9d7' }" aria-labelledby="proof-name">
            <div class="slip-heading">
              <span class="slip-label"><i aria-hidden="true"></i>当前样张</span>
              <span class="slip-number">{{ number(selectedIndex + 1) }} <span>/</span> {{ number(projects.length) }}</span>
            </div>
            <div class="slip-body" aria-live="polite" aria-atomic="true">
              <h2 id="proof-name">{{ selected.name }}</h2>
              <p>{{ selected.description }}</p>
            </div>
            <div class="slip-actions">
              <ProjectLink :to="selected.homepage" class="open-project">
                打开项目 <span aria-hidden="true">{{ selected.homepage.startsWith('/') ? '→' : '↗' }}</span>
              </ProjectLink>
              <ProjectLink :to="selected.repo" class="open-repo">代码仓库 <span aria-hidden="true">↗</span></ProjectLink>
            </div>
            <div v-if="projects.length > 1" class="slip-controls">
              <div class="ink-strip" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
              <div class="stepper">
                <button type="button" aria-label="上一张样张" @click="turnProof(-1)">←</button>
                <button type="button" aria-label="下一张样张" @click="turnProof(1)">→</button>
              </div>
            </div>
          </article>
        </div>

        <section class="proof-drawer" aria-labelledby="drawer-title">
          <div class="drawer-heading"><h2 id="drawer-title">样张目录</h2><span></span></div>
          <div class="proof-list">
            <button
              v-for="(project, index) in projects" :key="project.id" type="button"
              class="proof-option" :class="{ 'is-selected': project.id === selected.id }"
              :style="{ '--ink': project.ink || '#9dc9d7' }"
              :aria-label="'选择 ' + project.name" :aria-pressed="project.id === selected.id"
              @click="selectedId = project.id"
            >
              <PrintedProof class="mini-print" :project="project" :index="index" />
              <span class="option-text">
                <span class="option-index">{{ number(index + 1) }}</span>
                <span class="option-name">{{ project.name }}</span>
              </span>
              <span class="selection-light" aria-hidden="true"></span>
            </button>
          </div>
        </section>
      </template>
      <p v-else class="empty-drawer">目前没有上架的精选项目。</p>
    </main>
  </div>
</template>

<style scoped>
.press-room {
  min-height: 100svh;
  background: radial-gradient(ellipse at 22% 35%, #252839 0%, transparent 55%), #191a27;
  color: #ece7e0;
  font-family: Inter, -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
  --rule: #414150;
  --muted: #b5b1c1;
  --mono: "Fira Code", ui-monospace, monospace;
  --display: "Noto Serif SC", "Songti SC", "STSong", Georgia, serif;
}
.press-header {
  border-bottom: 1px solid #393946;
  background: #1b1c29;
}
.press-header__inner, .press-main {
  width: min(1410px, 91%);
  margin-inline: auto;
}
.press-header__inner {
  min-height: 59px;
  display: flex;
  align-items: center;
  gap: 17px;
}
.press-brand, .all-projects {
  display: inline-flex;
  align-items: center;
  gap: .65rem;
  color: #e7e2de;
  text-decoration: none;
}
.press-brand {
  font: 600 1.05rem Georgia, serif;
}
.press-brand:hover, .all-projects:hover {
  color: #a7e3cd;
  text-decoration: none;
}
.press-mark {
  position: relative;
  display: inline-block;
  width: 23px;
  height: 24px;
}
.press-mark i {
  position: absolute;
  width: 17px;
  height: 11px;
  left: 2px;
  transform: skewY(-17deg);
  border: 1px solid #191a27;
  background: #b6a0d1;
}
.press-mark i:nth-child(1) { top: 11px; }
.press-mark i:nth-child(2) { top: 7px; left: 4px; background: #e7ba92; }
.press-mark i:nth-child(3) { top: 3px; left: 6px; background: #a1d1bb; }
.press-location, .all-projects { font-size: .83rem; }
.press-location {
  border-left: 1px solid #595767;
  padding-left: 17px;
  color: var(--muted);
}
.all-projects { margin-left: auto; }
.all-projects span, .open-project span, .open-repo span { font-family: system-ui, sans-serif; }
.press-main { padding: clamp(24px, 3.6vw, 53px) 0 42px; }
.page-heading {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  column-gap: 1.75rem;
  row-gap: .45rem;
  margin: 0 0 clamp(20px, 2.1vw, 32px);
}
.page-heading h1 {
  margin: 0;
  font: 700 clamp(2.4rem, 4.2vw, 4.3rem)/1.15 var(--display);
  letter-spacing: -.045em;
  color: #f4ead8;
}
.page-heading p {
  margin: 0;
  font-size: .87rem;
  line-height: 1.6;
  color: var(--muted);
}
.exhibit {
  display: grid;
  grid-template-columns: minmax(0, 2.22fr) minmax(280px, 1fr);
  align-items: stretch;
  gap: clamp(15px, 1.8vw, 28px);
}
.scene-stage {
  position: relative;
  isolation: isolate;
  display: grid;
  min-width: 0;
  height: clamp(355px, 33vw, 510px);
  overflow: hidden;
  border: 1px solid #464652;
  background:
    radial-gradient(ellipse at 64% 76%, #555057 0%, transparent 57%),
    radial-gradient(ellipse at 34% 28%, #484956 0%, transparent 64%),
    #292b39;
}
.scene-stage > :last-child { min-height: 0; min-width: 0; width: 100%; height: 100%; }
.stage-corners {
  position: absolute;
  z-index: 2;
  inset: 10px;
  pointer-events: none;
  --tick: #b5ac9a85;
  background:
    linear-gradient(var(--tick), var(--tick)) left top / 12px 1px,
    linear-gradient(var(--tick), var(--tick)) left top / 1px 12px,
    linear-gradient(var(--tick), var(--tick)) right bottom / 12px 1px,
    linear-gradient(var(--tick), var(--tick)) right bottom / 1px 12px;
  background-repeat: no-repeat;
}
.proof-slip {
  display: flex;
  flex-direction: column;
  color: #292934;
  min-width: 0;
  padding: clamp(20px, 2.15vw, 34px);
  border-top: 5px solid var(--ink);
  background:
    repeating-linear-gradient(0deg, transparent 0 3px, #8a735003 3px 4px),
    #efe5d3;
  box-shadow: inset 0 0 0 1px #f8eedd;
}
.slip-heading, .slip-controls, .stepper, .slip-actions, .slip-label {
  display: flex;
  align-items: center;
}
.slip-heading {
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 13px;
  border-bottom: 1px solid #b3a99b;
}
.slip-label { gap: 8px; font-weight: 650; font-size: .82rem; }
.slip-label i, .selection-light {
  display: inline-block;
  width: .56rem;
  height: .56rem;
  border-radius: 50%;
}
.slip-label i { background: var(--ink); border: 1px solid #4d534b; }
.slip-number, .option-index { font-family: var(--mono); font-variant-numeric: tabular-nums; }
.slip-number { font-size: .78rem; letter-spacing: .04em; }
.slip-number span { color: #867c74; }
.slip-body { margin: auto 0; padding: 19px 0; }
.slip-body h2 {
  margin: 0 0 10px;
  font: 650 clamp(1.6rem, 2.35vw, 2.65rem)/1.09 Georgia, var(--display);
  letter-spacing: -.045em;
  overflow-wrap: break-word;
  text-wrap: balance;
}
.slip-body p {
  margin: 0;
  color: #534d51;
  font-size: clamp(.86rem, 1.05vw, 1.02rem);
  line-height: 1.75;
}
.slip-actions { gap: 10px 18px; flex-wrap: wrap; }
.open-project, .open-repo {
  display: inline-flex;
  gap: .6em;
  align-items: center;
  min-height: 42px;
  font-size: .87rem;
  font-weight: 650;
}
.open-project {
  padding: 0 16px;
  background: #2e303d;
  color: #faf1e3;
}
.open-project:hover { background: #414858; color: white; text-decoration: none; }
.open-repo, .open-repo:hover { color: #373441; text-underline-offset: 4px; }
.proof-slip :focus-visible { outline-color: #305a70; }
.slip-controls {
  justify-content: space-between;
  margin-top: clamp(10px, 1.5vw, 22px);
  padding-top: 7px;
  border-top: 1px dashed #b4a99a;
}
.ink-strip { display: flex; gap: 2px; }
.ink-strip i { width: 14px; height: 5px; background: #89ad9f; }
.ink-strip i:nth-child(2) { background: #aa94b6; }
.ink-strip i:nth-child(3) { background: #d09878; }
.ink-strip i:nth-child(4) { background: #454451; }
.stepper { gap: 3px; }
.stepper button {
  width: 40px;
  height: 36px;
  background: transparent;
  border: 1px solid transparent;
  color: #403b43;
  font-size: 1.15rem;
  cursor: pointer;
}
.stepper button:hover { border-color: #a79d8d; }
.proof-drawer { margin-top: clamp(23px, 2.5vw, 39px); }
.drawer-heading { display: flex; align-items: center; gap: 16px; margin-bottom: 13px; }
.drawer-heading h2 { margin: 0; font-size: 1rem; font-weight: 600; letter-spacing: .05em; }
.drawer-heading span { flex: 1; height: 1px; background: var(--rule); }
.proof-list { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr)); gap: 10px; }
.proof-option {
  display: flex;
  align-items: center;
  text-align: left;
  gap: 15px;
  padding: 12px 15px;
  min-width: 0;
  color: #eae5de;
  background: #242532;
  border: 1px solid #45434f;
  cursor: pointer;
  transition: border-color .16s, background .16s;
}
.proof-option:hover, .proof-option.is-selected { border-color: var(--ink); background: #2c2e39; }
.proof-option:focus-visible { outline-offset: 2px; }
.mini-print { width: 35px; height: auto; flex: none; transform: rotate(-4deg); box-shadow: 2px 3px 4px #12121c70; }
.option-text { display: grid; gap: 4px; min-width: 0; }
.option-index { color: #b7b5c0; font-size: .68rem; }
.option-name { font-size: clamp(.9rem, 1.2vw, 1.12rem); line-height: 1.3; overflow-wrap: anywhere; }
.selection-light { margin-left: auto; flex: none; border: 1px solid #686874; }
.is-selected .selection-light { background: var(--ink); border-color: var(--ink); }
.empty-drawer { padding: 2rem 0; color: var(--muted); border-top: 1px solid var(--rule); }
@media (min-width: 781px) and (max-height: 780px) {
  .press-main { padding-block: 22px; }
  .page-heading { margin-bottom: 18px; }
  .scene-stage { height: clamp(320px, 52.5svh, 410px); }
  .proof-drawer { margin-top: 18px; }
}
@media (max-width: 780px) {
  .exhibit { grid-template-columns: 1fr; gap: 12px; }
  .scene-stage { height: clamp(260px, 65vw, 410px); }
  .proof-slip { padding: 16px 20px 10px; }
  .slip-body { padding: 15px 0; }
  .slip-body h2 { font-size: 1.8rem; }
  .slip-controls { margin-top: 12px; padding-top: 2px; }
  .stepper button { height: 41px; width: 44px; }
}
@media (max-width: 540px) {
  .press-header__inner, .press-main { width: calc(100% - 30px); }
  .press-header__inner { min-height: 51px; gap: 10px; }
  .press-location { padding-left: 10px; }
  .page-heading { display: grid; margin-bottom: 15px; }
  .page-heading p { font-size: .78rem; }
  .proof-list { grid-template-columns: 1fr; gap: 6px; }
  .proof-option { padding: 9px 13px; }
  .mini-print { width: 27px; }
  .option-text { display: flex; align-items: baseline; gap: 10px; }
}
@media (prefers-reduced-motion: reduce) {
  .proof-option { transition: none; }
}
</style>
