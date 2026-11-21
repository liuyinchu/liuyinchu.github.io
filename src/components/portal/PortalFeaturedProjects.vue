<script setup>
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import projects from '../../data/featured-projects.json'
import { filterFeaturedProjects, projectCategory } from '../../utils/featuredCatalog.mjs'
import PrintedProof from '../featured/PrintedProof.vue'
import ProjectLink from '../featured/ProjectLink.vue'

const batchSize = 24
const query = ref('')
const category = ref('')
const view = ref('covers')
const searchInput = ref(null)
const resultLimit = ref(batchSize)
const catalogIndex = new Map(projects.map((project, index) => [project.id, index]))
const categories = [...new Set(projects.map(projectCategory).filter(Boolean))]
const filtered = computed(() => filterFeaturedProjects(projects, query.value, category.value))
const displayed = computed(() => filtered.value.slice(0, resultLimit.value))
const hasFilter = computed(() => Boolean(query.value.trim() || category.value))

const revealedProofs = reactive(new Set())
let proofObserver
const vRevealProof = {
  mounted(element) {
    if (typeof IntersectionObserver === 'undefined') {
      revealedProofs.add(element.dataset.proofId)
      return
    }
    if (!proofObserver) {
      proofObserver = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            revealedProofs.add(entry.target.dataset.proofId)
            proofObserver.unobserve(entry.target)
          }
        }
      }, { root: element.closest('.window-body'), rootMargin: '160px 0px' })
    }
    proofObserver.observe(element)
  },
  unmounted(element) {
    proofObserver?.unobserve(element)
  },
}

onBeforeUnmount(() => proofObserver?.disconnect())

watch([query, category], () => {
  resultLimit.value = batchSize
  const windowBody = searchInput.value?.closest('.window-body')
  if (windowBody) windowBody.scrollTop = 0
})

function clearFilters() {
  query.value = ''
  category.value = ''
  searchInput.value?.focus()
}

function handleSearchEscape(event) {
  if (!query.value) return
  event.preventDefault()
  event.stopPropagation()
  query.value = ''
}
</script>

<template>
  <div class="proof-album">
    <header class="album-coverstrip">
      <div class="album-identity">
        <span class="album-seal" aria-hidden="true">
          <img src="/portal-icons/featured-projects.svg" alt="">
        </span>
        <div>
          <h2>印样收藏册</h2>
          <p role="status" aria-live="polite" aria-atomic="true">
            <template v-if="hasFilter">匹配 {{ filtered.length }} / {{ projects.length }} 件作品</template>
            <template v-else>收录 {{ projects.length }} 件作品</template>
          </p>
        </div>
      </div>
      <ProjectLink class="workshop-link" to="/featured-projects">
        进入印刷所
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9m-4-4 4 4-4 4" /></svg>
      </ProjectLink>
    </header>

    <div class="album-tools">
      <label class="album-search">
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="8.5" cy="8.5" r="5.25" /><path d="m12.5 12.5 4.25 4.25" />
        </svg>
        <input
          ref="searchInput"
          v-model="query"
          type="search"
          aria-label="搜索精选项目"
          placeholder="搜索作品或标签"
          autocomplete="off"
          @keydown.esc="handleSearchEscape"
        >
      </label>
      <label class="category-field">
        <select v-model="category" aria-label="按分类筛选">
          <option value="">全部分类</option>
          <option v-for="item in categories" :key="item" :value="item">{{ item }}</option>
        </select>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
      </label>
      <div class="view-switch" role="group" aria-label="浏览方式">
        <button
          type="button"
          aria-label="封面视图"
          title="封面视图"
          :aria-pressed="view === 'covers'"
          @click="view = 'covers'"
        >
          <svg viewBox="0 0 18 18" aria-hidden="true">
            <rect x="2" y="2" width="5.5" height="5.5" rx="1" />
            <rect x="10.5" y="2" width="5.5" height="5.5" rx="1" />
            <rect x="2" y="10.5" width="5.5" height="5.5" rx="1" />
            <rect x="10.5" y="10.5" width="5.5" height="5.5" rx="1" />
          </svg>
          <span>封面</span>
        </button>
        <button
          type="button"
          aria-label="列表视图"
          title="列表视图"
          :aria-pressed="view === 'list'"
          @click="view = 'list'"
        >
          <svg viewBox="0 0 18 18" aria-hidden="true">
            <path d="M7 4h9M7 9h9M7 14h9M2.5 4h1M2.5 9h1M2.5 14h1" />
          </svg>
          <span>列表</span>
        </button>
      </div>
    </div>

    <div class="album-contents">
      <ul v-if="filtered.length" class="album-works" :class="{ 'list-view': view === 'list' }" aria-label="精选项目">
        <li v-for="(project, index) in displayed" :key="project.id">
          <ProjectLink
            class="project-row"
            :data-project-id="project.id"
            :to="project.homepage"
          >
            <div
              v-reveal-proof
              class="proof-frame"
              :data-proof-id="project.id"
              :style="{ '--proof-ink': project.ink }"
              aria-hidden="true"
            >
              <PrintedProof
                v-if="index < 3 || revealedProofs.has(project.id)"
                :project="project"
                :index="catalogIndex.get(project.id)"
                :eager="index < 3"
                variant="art"
              />
            </div>
            <span class="project-caption">
              <span class="project-category">{{ projectCategory(project) }}</span>
              <strong class="project-name">{{ project.name }}</strong>
              <span class="project-summary">{{ project.description }}</span>
            </span>
            <svg class="project-arrow" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 8h9m-4-4 4 4-4 4" />
            </svg>
          </ProjectLink>
        </li>
      </ul>
      <div v-else class="album-empty">
        <svg viewBox="0 0 28 28" aria-hidden="true">
          <circle cx="12" cy="12" r="7" /><path d="m17.25 17.25 6 6M9 12h6" />
        </svg>
        <h3>{{ projects.length ? '没有匹配的作品' : '收藏册尚未收录作品' }}</h3>
        <button v-if="hasFilter" type="button" class="album-action" @click="clearFilters">清除筛选</button>
      </div>
      <button
        v-if="displayed.length < filtered.length"
        class="album-action more-projects"
        type="button"
        @click="resultLimit += batchSize"
      >
        再显示 {{ Math.min(batchSize, filtered.length - displayed.length) }} 件作品
      </button>
    </div>
  </div>
</template>

<style scoped>
.proof-album {
  --paper: #f4f0e5;
  --sheet: #fffdf5;
  --ink: #202b26;
  --muted: #58594e;
  --rule: #d0c7b5;
  --binding: #22332e;
  --focus: #8d402a;
  --display: 'Songti SC', 'Noto Serif CJK SC', 'STSong', Georgia, serif;
  min-width: 0;
  color: var(--ink);
  background: linear-gradient(105deg, #ede8d9, var(--paper) 24%, #f6f2e8);
  color-scheme: light;
  font-family: var(--portal-system-font);
  text-shadow: none;
  container: proof-album / inline-size;
}

.proof-album :where(button, input, select, a) {
  box-sizing: border-box;
}

.album-tools svg,
.workshop-link svg,
.project-arrow,
.album-empty svg {
  display: block;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.65;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.album-coverstrip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 16px 22px;
  border-bottom: 2px solid #b08b5e;
  background: linear-gradient(110deg, #1d2d28, var(--binding) 52%, #304239);
  color: #faf1dd;
}

.album-identity {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 11px;
}

.album-seal {
  display: grid;
  width: 32px;
  height: 38px;
  flex: none;
  place-items: center;
  border: 1px solid #ddc494;
  border-radius: 2px 4px 4px 2px;
  background: linear-gradient(90deg, #bb9866 0 3px, #e3c999 3px);
  box-shadow: 0 2px 3px #0004;
}

.album-seal img {
  display: block;
  width: 24px;
  height: 24px;
}

.album-identity h2 {
  margin: 0;
  color: inherit;
  font: 650 25px/1.15 var(--display);
  letter-spacing: 0.035em;
}

.album-identity p {
  margin: 4px 0 0;
  color: #d0d4bf;
  font-size: 12px;
  line-height: 1.3;
  font-variant-numeric: tabular-nums;
}

.workshop-link {
  --focus: #f1ca82;
  display: inline-flex;
  min-height: 34px;
  flex: none;
  align-items: center;
  gap: 5px;
  padding: 0 10px;
  border: 1px solid #738172;
  border-radius: 6px;
  color: #faf1df;
  font-size: 12px;
  font-weight: 550;
  text-decoration: none;
}

.workshop-link svg,
.project-arrow {
  width: 15px;
  height: 15px;
}

.album-tools {
  position: sticky;
  z-index: 2;
  top: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 21px;
  border-bottom: 1px solid var(--rule);
  background: #ede9dc;
}

.album-search,
.category-field select,
.view-switch {
  border: 1px solid #c6beaa;
  border-radius: 7px;
}

.album-search {
  display: flex;
  min-width: 0;
  flex: 1;
  align-items: center;
  gap: 7px;
  padding-left: 9px;
  background: var(--sheet);
  box-shadow: inset 0 1px 2px #25281b0b;
}

.album-search svg {
  width: 16px;
  height: 16px;
  flex: none;
  color: #686b5f;
}

.album-search input {
  width: 100%;
  min-width: 0;
  height: 31px;
  padding: 0 6px 0 0;
  border: 0;
  outline: none;
  color: var(--ink);
  background: transparent;
  font: inherit;
  font-size: 13px;
}

.album-search input::placeholder {
  color: #6b6c5f;
}

.category-field {
  position: relative;
  max-width: 26%;
}

.category-field select {
  display: block;
  max-width: 100%;
  height: 33px;
  padding: 0 25px 0 9px;
  color: var(--ink);
  background: #fbf8ef;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
  appearance: none;
  text-overflow: ellipsis;
}

.category-field svg {
  position: absolute;
  top: 50%;
  right: 8px;
  width: 12px;
  height: 12px;
  transform: translateY(-50%);
  pointer-events: none;
}

.view-switch {
  display: inline-flex;
  flex: none;
  gap: 2px;
  padding: 2px;
  background: #ded9ca;
}

.view-switch button {
  display: inline-flex;
  min-height: 27px;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 0 9px;
  border: 0;
  border-radius: 4px;
  color: #555b4e;
  background: transparent;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.view-switch button[aria-pressed='true'] {
  color: #172c23;
  background: var(--sheet);
  box-shadow: 0 1px 3px #36362738;
}

.view-switch svg {
  width: 14px;
  height: 14px;
}

.album-contents {
  padding: 19px 21px 23px;
}

.album-works {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 205px), 1fr));
  align-items: stretch;
  gap: 15px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.album-works:not(.list-view) li:only-child {
  grid-column: 1 / -1;
  width: 100%;
  max-width: 360px;
}

.album-works li,
.project-caption {
  min-width: 0;
}

.project-row {
  display: grid;
  grid-template: 'art art' auto 'caption arrow' 1fr / minmax(0, 1fr) 25px;
  height: 100%;
  overflow: hidden;
  border: 1px solid #c7bda9;
  border-radius: 5px;
  color: var(--ink);
  background: var(--sheet);
  box-shadow: 0 2px 5px #38342313, 0 3px 0 -1px #e5decd, 0 4px 0 -1px #c9bfaa;
  text-align: left;
  text-decoration: none;
}

.proof-frame {
  position: relative;
  display: block;
  grid-area: art;
  overflow: hidden;
  aspect-ratio: 1.46;
  background: var(--proof-ink, #d7cbb0);
  box-shadow: inset 0 0 0 1px #322b2021;
}

.proof-frame > :deep(*) {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.project-caption {
  display: grid;
  grid-area: caption;
  align-content: start;
  gap: 4px;
  padding: 12px 0 15px 13px;
}

.project-category {
  color: #785334;
  font-size: 11px;
  font-weight: 650;
  line-height: 1.4;
}

.project-name {
  color: var(--ink);
  font: 650 19px/1.25 var(--display);
  overflow-wrap: anywhere;
}

.project-summary {
  display: -webkit-box;
  overflow: hidden;
  margin-top: 1px;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.55;
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.project-arrow {
  grid-area: arrow;
  align-self: start;
  margin-top: 13px;
  color: #775a39;
}

.list-view {
  grid-template-columns: minmax(0, 1fr);
  gap: 0;
  overflow: hidden;
  border: 1px solid var(--rule);
  border-radius: 6px;
  background: var(--sheet);
}

.list-view li + li {
  border-top: 1px solid var(--rule);
}

.list-view .project-row {
  grid-template: 'art caption arrow' auto / 72px minmax(0, 1fr) 16px;
  align-items: center;
  gap: 13px;
  padding: 8px 12px;
  border: 0;
  border-radius: 0;
  box-shadow: none;
}

.list-view .proof-frame {
  width: 100%;
  border-radius: 2px;
}

.list-view .project-caption {
  grid-template: 'name category' auto 'summary summary' auto / minmax(0, 1fr) auto;
  align-items: baseline;
  gap: 2px 10px;
  padding: 0;
}

.list-view .project-name {
  grid-area: name;
  font: 600 15px/1.4 var(--portal-system-font);
}

.list-view .project-category {
  grid-area: category;
}

.list-view .project-summary {
  grid-area: summary;
  -webkit-line-clamp: 1;
}

.list-view .project-arrow {
  align-self: center;
  margin: 0;
}

.album-empty {
  display: grid;
  min-height: 165px;
  align-content: center;
  justify-items: center;
  gap: 12px;
  border: 1px dashed #bdb29b;
  border-radius: 6px;
}

.album-empty svg {
  width: 26px;
  height: 26px;
  color: #786a50;
}

.album-empty h3 {
  margin: 0;
  color: var(--ink);
  font: 600 18px/1.4 var(--display);
}

.album-action {
  min-height: 34px;
  padding: 0 13px;
  border: 1px solid #bab19b;
  border-radius: 6px;
  color: var(--ink);
  background: var(--sheet);
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}

.more-projects {
  display: block;
  margin: 20px auto 0;
}

.proof-album :is(a, button, select):focus-visible,
.album-search:focus-within {
  outline: 2px solid var(--focus);
  outline-offset: 2px;
}

.list-view .project-row:focus-visible {
  outline-offset: -3px;
}

@media (hover: hover) {
  .project-row:hover {
    border-color: #978267;
    background: #fffaf0;
  }

  .workshop-link:hover {
    background: #3a4b3e;
  }

  .album-action:hover,
  .view-switch button[aria-pressed='false']:hover {
    background: #f5f0df;
  }
}

@container album-window (min-width: 626px) and (max-height: 455px) {
  .album-coverstrip {
    padding: 8px 18px;
  }

  .album-identity > div {
    display: flex;
    align-items: baseline;
    gap: 12px;
  }

  .album-identity h2 {
    font-size: 22px;
  }

  .album-identity p {
    margin: 0;
  }

  .album-seal {
    width: 26px;
    height: 30px;
  }

  .album-tools {
    padding-block: 6px;
  }

  .album-contents {
    padding-block: 11px 14px;
  }

  .album-works:not(.list-view) {
    max-width: 1080px;
    margin-inline: auto;
  }

  .album-works:not(.list-view) .proof-frame {
    width: 100%;
    max-height: max(96px, calc(100cqh - 202px));
  }

  .album-works:not(.list-view) .project-caption {
    gap: 2px;
    padding-block: 9px 10px;
  }

  .album-works:not(.list-view) .project-summary {
    -webkit-line-clamp: 1;
  }
}

@container album-window (min-width: 626px) and (max-height: 340px) {
  .album-works:not(.list-view) .project-summary {
    display: none;
  }
}

@container proof-album (max-width: 625px) {
  .album-tools,
  .album-contents {
    padding-inline: 15px;
  }

  .album-works:not(.list-view) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .view-switch button {
    width: 31px;
    padding: 0;
  }

  .view-switch button span {
    display: none;
  }
}

@container proof-album (max-width: 455px) {
  .album-coverstrip {
    padding: 11px 13px;
  }

  .album-seal {
    width: 27px;
    height: 33px;
  }

  .album-identity h2 {
    font-size: 21px;
  }

  .album-tools {
    gap: 6px;
    padding: 7px 10px;
  }

  .album-contents {
    padding: 12px 10px 18px;
  }

  .album-works:not(.list-view) {
    gap: 10px;
  }

  .proof-frame {
    aspect-ratio: 1.32;
  }

  .project-row {
    grid-template-columns: minmax(0, 1fr) 19px;
  }

  .project-caption {
    gap: 3px;
    padding: 9px 0 10px 9px;
  }

  .project-name {
    font-size: 16px;
  }

  .project-arrow {
    width: 12px;
    margin-top: 10px;
  }

  .list-view .project-row {
    grid-template-columns: 56px minmax(0, 1fr) 12px;
    gap: 9px;
    padding: 7px 8px;
  }

  .list-view .project-caption {
    grid-template: 'category' 'name' 'summary' / minmax(0, 1fr);
  }
}

@container proof-album (max-width: 325px) {
  .album-tools {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
  }

  .album-search {
    grid-column: 1 / -1;
  }

  .category-field {
    max-width: 100%;
    justify-self: start;
  }
}

@media (pointer: coarse) {
  .workshop-link,
  .album-action,
  .category-field select {
    min-height: 44px;
  }

  .album-search input {
    height: 42px;
    font-size: 16px;
  }

  .view-switch button {
    min-width: 44px;
    min-height: 40px;
  }
}
</style>
