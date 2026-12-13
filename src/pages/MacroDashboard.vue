<script setup>
import { computed } from 'vue'
import { useMacro } from '../lib/macro/useMacro.js'
import MacroHeader from '../components/macro/MacroHeader.vue'
import FeedState from '../components/macro/FeedState.vue'
import RegimeHeader from '../components/macro/RegimeHeader.vue'
import MacroAnchorsGrid from '../components/macro/MacroAnchorsGrid.vue'
import CrossAssetSplit from '../components/macro/CrossAssetSplit.vue'
import EquitiesAndRotationSection from '../components/macro/EquitiesAndRotationSection.vue'
import PriceInAndCalendar from '../components/macro/PriceInAndCalendar.vue'
import MarkdownNarrative from '../components/macro/MarkdownNarrative.vue'
import Icon from '../components/macro/MacroIcon.vue'

const { index, report, state, preview, pageLink, retry } = useMacro()
const data = computed(() => report.value?.data)
</script>

<template>
  <main class="macro-page">
    <MacroHeader :index="index" :data="data" :preview="preview" :destination="pageLink('/macro/archive')" />
    <FeedState v-if="state !== 'ready'" :state="state" @retry="retry" />
    <template v-else>
      <RegimeHeader :data="data" />
      <MacroAnchorsGrid :anchors="data.macro_anchors" />
      <CrossAssetSplit :assets="data.cross_assets" />
      <EquitiesAndRotationSection :equities="data.us_equities" :rotation="data.sector_rotation" />
      <PriceInAndCalendar :checks="data.price_in_checks" :events="data.upcoming_events" :generated-at="data.generated_at" />
      <MarkdownNarrative :body="report.body" />
    </template>
    <nav class="m-foot" aria-label="面板页尾">
      <RouterLink class="m-link" to="/code"><Icon name="back" />代码与项目</RouterLink>
      <RouterLink v-if="data" class="m-link" :to="pageLink('/macro/archive')">浏览往期日报<Icon name="arrow" /></RouterLink>
    </nav>
  </main>
</template>
