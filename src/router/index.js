import { createRouter, createWebHistory } from 'vue-router'

import Home from '../pages/Home.vue'
const Code = () => import('../pages/Code.vue')
const VixDashboard = () => import('../pages/VixDashboard.vue')
const MacroDashboard = () => import('../pages/MacroDashboard.vue')
const MacroArchive = () => import('../pages/MacroArchive.vue')
const MusicBox = () => import('../pages/MusicBox.vue')
const BirthdayPlanet = () => import('../pages/BirthdayPlanet.vue')
const StellarField = () => import('../pages/StellarField.vue')
const Resource = () => import('../pages/Resource.vue')
// import Notes from '../pages/Notes.vue'
const Space1 = () => import('../pages/Space1.vue')
const Space2 = () => import('../pages/Space2.vue')
const Space3 = () => import('../pages/Space3.vue')
const Space4 = () => import('../pages/Space4.vue')
const Talk = () => import('../pages/Talk.vue')
const VisitorCenter = () => import('../pages/VisitorCenter.vue')
const ArticleView = () => import('../pages/ArticleView.vue')
const About = () => import('../pages/About.vue')
const AboutMe = () => import('../pages/AboutMe.vue')
const Credit = () => import('../pages/Credit.vue')
const Portal = () => import('../pages/Portal.vue')
const LabReport = () => import('../pages/LabReport.vue')
// import PostIt from '../pages/PostIt.vue'
const YsyLatex = () => import('../pages/YsyLatex.vue')
const YsyDataAnalysisHelper = () => import('../pages/YsyDataAnalysisHelper.vue')
const BriskNexus = () => import('../pages/BriskNexus.vue')
const PaperSwitchBrush = () => import('../pages/PaperSwitchBrush.vue')
const CyberMatch = () => import('../pages/CyberMatch.vue')
const LYC2048 = () => import('../pages/LYC2048.vue')
const ResourceDirectory = () => import('../pages/ResourceDirectory.vue')
const ResourceLiterature = () => import('../pages/ResourceLiterature.vue')
const ResourceProgramming = () => import('../pages/ResourceProgramming.vue')
const ResourceComputer = () => import('../pages/ResourceComputer.vue')
const ResourceMaterials = () => import('../pages/ResourceMaterials.vue')
const ResourceTools = () => import('../pages/ResourceTools.vue')
const ResourceFiles = () => import('../pages/ResourceFiles.vue')
const AcademicGuide = () => import('../pages/AcademicGuide.vue')
const LifeTree = () => import('../pages/LifeTree.vue')
const ModernControlCourse = () => import('../pages/ModernControlCourse.vue')
const MarkdownComponents = () => import('../pages/MarkdownComponents.vue')
const PrecisionPhyskit = () => import('../pages/PrecisionPhyskit.vue')
const CliTools = () => import('../pages/CliTools.vue')
const TZBox = () => import('../pages/TZBox.vue')
const AIFrontier = () => import('../pages/AIFrontier.vue')
const FrontierDocument = () => import('../pages/FrontierDocument.vue')
const AVIS3Arena = () => import('../pages/AVIS3Arena.vue')
const NotFound = () => import('../pages/NotFound.vue')


const routes = [
  { path: '/', component: Home },
  { path: '/code', component: Code },
  { path: '/vix-dashboard', component: VixDashboard },
  { path: '/macro', component: MacroDashboard },
  { path: '/macro/archive', component: MacroArchive },
  { path: '/music-box', component: MusicBox },
  { path: '/birthday-planet', component: BirthdayPlanet },
  { path: '/stellar-field', component: StellarField },
  { path: '/resource', component: Resource },
  // { path: '/notes', component: Notes },
  { path: '/space1', component: Space1 },
  { path: '/space2', component: Space2 },
  { path: '/space3', component: Space3 },
  { path: '/space4', component: Space4 },
  { path: '/talk', component: Talk },
  { path: '/visitor-center', component: VisitorCenter },
  { path: '/space1/post_it', redirect: '/talk' },
  { path: '/space1/:id', component: ArticleView },
  { path: '/about', component: About },
  { path: '/about/me', component: AboutMe },
  { path: '/about/site', redirect: (to) => ({ path: '/about/me', query: to.query, hash: to.hash }) },
  { path: '/about/self', redirect: (to) => ({ path: '/about/me', query: to.query, hash: to.hash }) },
  { path: '/credit', component: Credit },
  { path: '/portal', component: Portal },
  { path: '/labreport', component: LabReport },
  // { path: '/postit', component: PostIt },
  { path: '/ysy-latex', component: YsyLatex },
  { path: '/ysy-data-analysis-helper', component: YsyDataAnalysisHelper },
  { path: '/brisk-nexus', component: BriskNexus },
  { path: '/paper-switch-brush', component: PaperSwitchBrush },
  { path: '/cyber-match', component: CyberMatch },
  { path: '/lyc2048', component: LYC2048 },
  { path: '/rd', component: ResourceDirectory },
  { path: '/rliterature', component: ResourceLiterature },
  { path: '/rprogramming', component: ResourceProgramming },
  { path: '/rmaterials', component: ResourceMaterials },
  { path: '/rcomputer', component: ResourceComputer },
  { path: '/rtools', component: ResourceTools },
  { path: '/rfiles', component: ResourceFiles },
  { path: '/academic-plot-guide', component: AcademicGuide },
  { path: '/life-tree', component: LifeTree },
  { path: '/modern-control-course', component: ModernControlCourse },
  { path: '/markdown-components', component: MarkdownComponents },
  { path: '/precision-physkit', component: PrecisionPhyskit },
  { path: '/cli-tools', component: CliTools },
  { path: '/tzbox', component: TZBox },
  { path: '/ai-frontier', component: AIFrontier, meta: { anchorOffset: 108 } },
  { path: '/ai-frontier/skills', component: FrontierDocument, props: { title: 'Skill 收集', eyebrow: 'SKILL COLLECTION', description: '收集值得参考的 Skill 与使用经验。', src: '/ai-frontier/skills.md' }, meta: { anchorOffset: 108 } },
  { path: '/ai-frontier/trivia', component: FrontierDocument, props: { title: 'AI Trivia', eyebrow: 'AI TRIVIA', description: '关于 AI 的零散知识与发现。', src: '/ai-frontier/trivia.md' }, meta: { anchorOffset: 108 } },
  { path: '/ai-frontier/arena/:arenaId', component: AVIS3Arena, meta: { anchorOffset: 108 } },
  { path: '/:pathMatch(.*)*', component: NotFound },
]

// App reports the mounted route after the outgoing view has been removed.
let renderedPath = null
let pendingView = null

export function markRouteViewReady(path) {
  renderedPath = path
  if (pendingView?.path === path) {
    pendingView.resolve()
    pendingView = null
  }
}

let cancelPositionWait = null

function waitForSavedPosition(position) {
  return new Promise((resolve) => {
    const root = document.documentElement
    const previousAnchor = root.style.overflowAnchor
    let stableTimer = 0
    let deadlineTimer = 0
    let finished = false
    root.style.overflowAnchor = 'none'

    const finish = (restore) => {
      if (finished) return
      finished = true
      observer.disconnect()
      clearTimeout(stableTimer)
      clearTimeout(deadlineTimer)
      for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
        window.removeEventListener(event, cancel)
      }
      root.style.overflowAnchor = previousAnchor
      cancelPositionWait = null
      resolve(restore)
    }
    const cancel = () => finish(false)
    const checkHeight = () => {
      clearTimeout(stableTimer)
      // Space1 and article bodies arrive after mounted; a short shell clamps
      // scrollTop and then browser anchoring can follow its footer downward.
      if (root.scrollHeight - window.innerHeight >= position.top - 1) {
        stableTimer = setTimeout(() => finish(true), 100)
      }
    }
    const observer = new ResizeObserver(checkHeight)
    cancelPositionWait = cancel
    observer.observe(document.body)
    for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      window.addEventListener(event, cancel, { passive: true })
    }
    // Changed or unavailable content must never leave navigation waiting forever.
    deadlineTimer = setTimeout(() => finish(true), 1500)
    checkHeight()
  })
}

const router = createRouter({
  history: createWebHistory(),
  routes,
  async scrollBehavior(to, from, savedPosition) {
    // A newer navigation owns scrolling; release an older pending navigation.
    cancelPositionWait?.()
    pendingView?.resolve()
    pendingView = null
    if (renderedPath !== to.path) {
      await new Promise((resolve) => {
        pendingView = { path: to.path, resolve }
      })
    }
    if (router.currentRoute.value.fullPath !== to.fullPath) return false

    if (savedPosition) {
      const restore = await waitForSavedPosition(savedPosition)
      if (!restore || router.currentRoute.value.fullPath !== to.fullPath) return false
      return { ...savedPosition, behavior: 'instant' }
    }

    const samePage = to.path === from.path && from.matched.length > 0
    if (to.hash && (!samePage || to.hash !== from.hash)) {
      return {
        el: to.hash,
        top: to.meta.anchorOffset ?? 88,
        behavior: samePage && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'smooth'
          : 'instant',
      }
    }
    // Query changes should not pull a reader away from their current position.
    if (samePage && to.hash === from.hash) return false
    return { left: 0, top: 0, behavior: 'instant' }
  }

})

export default router
