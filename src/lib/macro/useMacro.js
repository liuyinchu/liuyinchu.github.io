import { computed, onUnmounted, ref, shallowRef, watch } from 'vue'
import { useRoute } from 'vue-router'
import { loadIndex, loadReport } from './fetcher.mjs'

export function useMacro({ archive = false } = {}) {
  const route = useRoute()
  const preview = computed(() => import.meta.env.DEV && route.query.sample === '1')
  const pageLink = path => ({ path, query: preview.value ? { sample: '1' } : {} })
  const index = shallowRef(null)
  const report = shallowRef(null)
  const state = ref('loading')
  let controller

  async function load(refresh = false) {
    controller?.abort()
    controller = new AbortController()
    const { signal } = controller
    state.value = 'loading'
    index.value = report.value = null
    try {
      const mock = import.meta.env.DEV && preview.value ? await import('./mock.js') : null
      const listing = mock?.index ?? await loadIndex({ signal, refresh })
      if (signal.aborted) return
      index.value = listing
      if (!listing || (archive && !listing.reports.length)) {
        state.value = 'empty'
        return
      }
      if (!archive) {
        const latest = mock?.report ?? await loadReport(listing.latest_path, { signal, refresh })
        if (signal.aborted) return
        report.value = latest
      }
      state.value = 'ready'
    } catch {
      if (!signal.aborted) state.value = 'error'
    }
  }

  watch(preview, () => load(), { immediate: true })
  onUnmounted(() => controller?.abort())
  return { index, report, state, preview, pageLink, retry: () => load(true) }
}
