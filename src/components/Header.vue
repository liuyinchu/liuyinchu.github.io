<template>
  <header
    class="site-header"
    :class="{
      'is-scrolled': isScrolled,
      'is-hidden': isHeaderHidden && !isMenuOpen,
      'is-menu-open': isMenuOpen,
    }"
  >
    <div class="header-inner">
      <RouterLink to="/" class="logo-area" @click="closeMenu">
        <span class="logo-shell" aria-hidden="true">
          <img src="/favicon_liuyin.svg" alt="" class="logo" />
        </span>
        <span class="site-name">LiuYinChu'Space</span>
      </RouterLink>

      <nav class="nav-menu desktop-menu" aria-label="Primary navigation">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          :class="{ 'is-active': isActive(item) }"
        >
          <SiteIcon :name="item.icon" class="nav-icon" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>

      <button
        ref="mobileToggleRef"
        class="mobile-nav-toggle"
        :class="{ 'is-active': isMenuOpen }"
        type="button"
        :aria-expanded="isMenuOpen.toString()"
        aria-controls="mobile-nav"
        aria-label="Toggle navigation"
        @click="toggleMenu"
      >
        <span class="hamburger-box" aria-hidden="true">
          <span class="hamburger-inner"></span>
        </span>
      </button>
    </div>

    <Teleport to="body">
      <Transition name="mobile-menu">
        <nav
          v-if="isMenuOpen"
          id="mobile-nav"
          class="mobile-menu-container"
          aria-label="Mobile navigation"
        >
          <RouterLink
            v-for="(item, index) in navItems"
            :key="item.to"
            :to="item.to"
            :class="{ 'is-active': isActive(item) }"
            :style="{ '--i': index + 1 }"
            @click="closeMenu"
          >
            <SiteIcon :name="item.icon" class="nav-icon" />
            <span>{{ item.label }}</span>
          </RouterLink>
        </nav>
      </Transition>
    </Teleport>
  </header>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import SiteIcon from './common/SiteIcon.vue'

const navItems = [
  {
    label: '随记',
    icon: 'journal',
    to: '/space1',
    match: ['/space1', '/space4'],
  },
  {
    label: '说说',
    icon: 'talk',
    to: '/talk',
    match: ['/talk'],
  },
  {
    label: '资源链接',
    icon: 'resources',
    to: '/rd',
    match: [
      '/rd',
      '/resource',
      '/rliterature',
      '/rprogramming',
      '/rmaterials',
      '/rcomputer',
      '/rtools',
      '/rfiles',
    ],
  },
  {
    label: '代码与项目',
    icon: 'code',
    to: '/code',
    match: [
      '/code',
      '/vix-dashboard',
      '/music-box',
      '/stellar-field',
      '/labreport',
      '/life-tree',
      '/modern-control-course',
      '/markdown-components',
      '/precision-physkit',
      '/brisk-nexus',
      '/ysy-latex',
      '/ysy-data-analysis-helper',
      '/cyber-match',
      '/lyc2048',
    ],
  },
  {
    label: '宏观面板',
    icon: 'macro',
    to: '/macro',
    match: ['/macro'],
  },
  {
    label: '赛博会客厅',
    icon: 'lounge',
    to: '/space3',
    match: ['/space2', '/space3', '/visitor-center'],
  },
  {
    label: '关于',
    icon: 'about',
    to: '/about',
    match: ['/about', '/credit', '/academic-plot-guide'],
  },
]

const route = useRoute()
const isMenuOpen = ref(false)
const isScrolled = ref(false)
const isHeaderHidden = ref(false)
const mobileToggleRef = ref(null)
const currentPath = computed(() => route.path)

let lastScrollY = 0
let ticking = false
let scrollFrame = 0
let bodyLockSnapshot = null

function isActive(item) {
  return item.match.some((path) => (
    currentPath.value === path || currentPath.value.startsWith(`${path}/`)
  ))
}

function setBodyLocked(locked) {
  if (locked && !bodyLockSnapshot) {
    bodyLockSnapshot = {
      rootOverflow: document.documentElement.style.overflow,
      bodyOverflow: document.body.style.overflow,
    }
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    return
  }

  if (!locked && bodyLockSnapshot) {
    document.documentElement.style.overflow = bodyLockSnapshot.rootOverflow
    document.body.style.overflow = bodyLockSnapshot.bodyOverflow
    bodyLockSnapshot = null
  }
}

function toggleMenu() {
  isMenuOpen.value = !isMenuOpen.value
  isHeaderHidden.value = false
  setBodyLocked(isMenuOpen.value)
}

function closeMenu() {
  if (!isMenuOpen.value) return
  isMenuOpen.value = false
  setBodyLocked(false)
}

function updateHeaderState() {
  const scrollY = Math.max(window.scrollY, 0)
  const delta = scrollY - lastScrollY

  isScrolled.value = scrollY > 12

  if (isMenuOpen.value || scrollY <= 16) {
    isHeaderHidden.value = false
  } else if (delta > 8 && scrollY > 96) {
    isHeaderHidden.value = true
  } else if (delta < -8) {
    isHeaderHidden.value = false
  }

  lastScrollY = scrollY
  ticking = false
  scrollFrame = 0
}

function handleScroll() {
  if (ticking) return
  ticking = true
  scrollFrame = window.requestAnimationFrame(updateHeaderState)
}

function handleWindowKeydown(event) {
  if (event.key !== 'Escape' || !isMenuOpen.value) return
  closeMenu()
  window.requestAnimationFrame(() => mobileToggleRef.value?.focus())
}

watch(
  () => route.fullPath,
  () => {
    closeMenu()
    isHeaderHidden.value = false
    lastScrollY = Math.max(window.scrollY, 0)
    isScrolled.value = lastScrollY > 12
  },
)

onMounted(() => {
  lastScrollY = Math.max(window.scrollY, 0)
  isScrolled.value = lastScrollY > 12
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('keydown', handleWindowKeydown)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('keydown', handleWindowKeydown)
  if (scrollFrame) window.cancelAnimationFrame(scrollFrame)
  setBodyLocked(false)
})
</script>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 1000;
  width: 100%;
  --header-surface: rgb(var(--ctp-mocha-base-rgb, 30 30 46) / 0.56);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  transition:
    transform 0.28s ease,
    border-color 0.24s ease,
    box-shadow 0.24s ease;
}

/* Keep backdrop sampling in a bounded layer, separate from the sticky/animated header. */
.site-header::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-color: var(--header-surface);
  backdrop-filter: blur(16px) saturate(135%);
  -webkit-backdrop-filter: blur(16px) saturate(135%);
  clip-path: inset(0);
  transition: background-color 0.24s ease;
}

.site-header.is-scrolled,
.site-header.is-menu-open {
  --header-surface: rgb(var(--ctp-mocha-base-rgb, 30 30 46) / 0.84);
  border-bottom-color: rgba(255, 255, 255, 0.1);
  box-shadow: 0 18px 38px rgba(0, 0, 0, 0.18);
}

.site-header.is-menu-open {
  z-index: 1004;
}

.site-header.is-hidden {
  transform: translateY(-110%);
}

.header-inner {
  position: relative;
  z-index: 1005;
  width: min(1180px, calc(100vw - 48px));
  min-height: 72px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
}

.logo-area {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  gap: 0.72rem;
  color: var(--text-color);
  text-decoration: none;
}

.logo-shell {
  position: relative;
  display: inline-flex;
  width: 36px;
  height: 36px;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.logo-shell::before {
  content: '';
  position: absolute;
  inset: -5px;
  border-radius: inherit;
  background: radial-gradient(circle, rgba(116, 199, 236, 0.34), transparent 68%);
  opacity: 0;
  transform: scale(0.7);
  transition: opacity 0.28s ease, transform 0.28s ease;
}

.logo {
  position: relative;
  z-index: 1;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
  transition: transform 0.32s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.site-name {
  overflow: hidden;
  color: rgba(245, 246, 255, 0.92);
  font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 1.08rem;
  font-weight: 760;
  line-height: 1;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color 0.24s ease;
}

.logo-area:hover .logo,
.logo-area:focus-visible .logo {
  transform: rotate(-8deg) scale(1.07);
}

.logo-area:hover .logo-shell::before,
.logo-area:focus-visible .logo-shell::before {
  opacity: 1;
  transform: scale(1.12);
}

.logo-area:hover .site-name,
.logo-area:focus-visible .site-name {
  background: linear-gradient(
    135deg,
    #E57219 0%,
    #EDCC87 16.7%,
    #B4E6CD 40.5%,
    #69F0E1 61%,
    #47F1E8 97.8%
  );
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.nav-menu {
  display: flex;
  align-items: center;
}

.desktop-menu {
  gap: clamp(0.86rem, 2.2vw, 1.55rem);
  padding: 0 0.12rem;
}

.desktop-menu a {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  min-height: 42px;
  color: rgba(205, 214, 244, 0.72);
  font-family: 'LXGW WenKai', 'Inter', system-ui, sans-serif;
  font-size: 1.03rem;
  font-weight: 650;
  line-height: 1;
  text-decoration: none;
  transition: color 0.22s ease, text-shadow 0.22s ease;
}

.nav-icon {
  width: 1.05rem;
  height: 1.05rem;
  color: rgba(137, 180, 250, 0.7);
  transition: color 0.22s ease, transform 0.22s ease;
}

.desktop-menu a:hover .nav-icon,
.desktop-menu a:focus-visible .nav-icon,
.desktop-menu a.is-active .nav-icon {
  color: #b4befe;
  transform: translateY(-1px);
}

.desktop-menu a::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: 0.42rem;
  left: 0;
  height: 2px;
  border-radius: 999px;
  background: linear-gradient(90deg, #74c7ec, #f5c2e7);
  opacity: 0;
  transform: scaleX(0.34);
  transform-origin: center;
  transition: opacity 0.22s ease, transform 0.22s ease;
}

.desktop-menu a:hover,
.desktop-menu a:focus-visible,
.desktop-menu a.is-active {
  color: #fff;
  text-shadow: 0 0 18px rgba(116, 199, 236, 0.28);
}

.desktop-menu a:hover::after,
.desktop-menu a:focus-visible::after,
.desktop-menu a.is-active::after {
  opacity: 0.92;
  transform: scaleX(1);
}

.mobile-nav-toggle {
  position: relative;
  z-index: 1003;
  display: none;
  width: 44px;
  height: 44px;
  align-items: center;
  justify-content: center;
  padding: 0;
  color: var(--text-color);
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 50%;
  cursor: pointer;
  transition: background-color 0.22s ease, border-color 0.22s ease;
}

.mobile-nav-toggle:hover,
.mobile-nav-toggle:focus-visible {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.16);
}

.hamburger-box {
  position: relative;
  display: block;
  width: 22px;
  height: 18px;
}

.hamburger-inner,
.hamburger-inner::before,
.hamburger-inner::after {
  position: absolute;
  left: 0;
  width: 22px;
  height: 2px;
  background-color: currentColor;
  border-radius: 999px;
  transition:
    top 0.2s ease,
    transform 0.24s ease,
    opacity 0.18s ease;
}

.hamburger-inner {
  top: 8px;
}

.hamburger-inner::before,
.hamburger-inner::after {
  content: '';
}

.hamburger-inner::before {
  top: -7px;
}

.hamburger-inner::after {
  top: 7px;
}

.mobile-nav-toggle.is-active .hamburger-inner {
  transform: rotate(45deg);
}

.mobile-nav-toggle.is-active .hamburger-inner::before {
  top: 0;
  opacity: 0;
}

.mobile-nav-toggle.is-active .hamburger-inner::after {
  top: 0;
  transform: rotate(-90deg);
}

.mobile-menu-container {
  position: fixed;
  inset: 0;
  z-index: 1003;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: safe center;
  gap: clamp(0.5rem, 2vh, 1.1rem);
  box-sizing: border-box;
  height: 100dvh;
  overflow-y: auto;
  overscroll-behavior: contain;
  touch-action: pan-y;
  padding: 6.5rem 2rem 3rem;
  padding-bottom: max(3rem, env(safe-area-inset-bottom));
  background:
    radial-gradient(circle at 50% 0%, rgba(116, 199, 236, 0.12), transparent 34%),
    rgb(var(--ctp-mocha-base-rgb, 30 30 46) / 0.94);
  backdrop-filter: blur(18px) saturate(135%);
  -webkit-backdrop-filter: blur(18px) saturate(135%);
}

.mobile-menu-container a {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  color: rgba(245, 246, 255, 0.78);
  font-family: 'LXGW WenKai', 'Inter', system-ui, sans-serif;
  font-size: clamp(1.55rem, 9vw, 2.25rem);
  font-weight: 700;
  line-height: 1;
  text-decoration: none;
  opacity: 0;
  transform: translateY(18px);
  animation: mobileLinkIn 0.42s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
  animation-delay: calc(var(--i) * 0.045s);
}

.mobile-menu-container a > span {
  position: relative;
}

.mobile-menu-container .nav-icon {
  width: 1.15em;
  height: 1.15em;
}

.mobile-menu-container a.is-active,
.mobile-menu-container a:hover,
.mobile-menu-container a:focus-visible {
  color: #fff;
}

.mobile-menu-container a.is-active > span::after {
  content: '';
  position: absolute;
  bottom: -0.5rem;
  left: 50%;
  width: 100%;
  height: 2px;
  border-radius: 999px;
  background: linear-gradient(90deg, #74c7ec, #f5c2e7);
  transform: translateX(-50%);
}

.mobile-menu-enter-active,
.mobile-menu-leave-active {
  transition: opacity 0.24s ease;
}

.mobile-menu-enter-from,
.mobile-menu-leave-to {
  opacity: 0;
}

@keyframes mobileLinkIn {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (min-width: 1800px) {
  .header-inner {
    width: min(1760px, calc(100vw - 96px));
  }

  .desktop-menu {
    gap: clamp(1.35rem, 1.5vw, 2.15rem);
  }
}

@media (min-width: 861px) and (max-width: 1020px) {
  .desktop-menu { gap: 1rem; }
  .desktop-menu .nav-icon { display: none; }
}

@media (max-width: 860px) {
  .header-inner {
    width: min(100% - 32px, 1180px);
    min-height: 68px;
  }

  .desktop-menu {
    display: none;
  }

  .mobile-nav-toggle {
    display: inline-flex;
  }
}

@media (max-width: 420px) {
  .header-inner {
    width: min(100% - 24px, 1180px);
  }

  .logo-shell {
    width: 34px;
    height: 34px;
  }

  .logo {
    width: 32px;
    height: 32px;
  }

  .site-name {
    max-width: calc(100vw - 132px);
    font-size: 1rem;
  }
}

@media (max-height: 520px) and (orientation: landscape) {
  .mobile-menu-container {
    justify-content: flex-start;
    gap: 0.55rem;
    padding-top: max(4.5rem, env(safe-area-inset-top));
  }

  .mobile-menu-container a {
    font-size: clamp(1.15rem, 6vh, 1.55rem);
  }
}
</style>
