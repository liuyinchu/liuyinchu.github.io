<script setup>
import { computed, ref, watchPostEffect } from 'vue'
import { projectCategory } from '../../utils/featuredCatalog.mjs'
import { drawProofArt } from './proofArtwork.js'

const props = defineProps({
  project: { type: Object, required: true },
  index: { type: Number, required: true },
  variant: { type: String, default: 'poster' },
  eager: Boolean,
})
const failedCover = ref('')
const fallback = ref(null)
const cover = computed(() => props.project.cover && props.project.cover !== failedCover.value ? props.project.cover : '')

watchPostEffect(() => {
  const ctx = fallback.value?.getContext('2d')
  if (ctx) drawProofArt(ctx, props.project, props.index, 300, 320)
})
</script>

<template>
  <span class="printed-proof" :class="{ 'art-only': variant === 'art' }" :style="{ '--print-ink': project.ink || '#a9c7b9' }" aria-hidden="true">
    <span v-if="variant !== 'art'" class="proof-imprint">
      <b>Nº {{ String(index + 1).padStart(2, '0') }}</b><span>{{ projectCategory(project) }}</span>
    </span>
    <span class="proof-image">
      <img v-if="cover" :key="cover" :src="cover" alt="" :loading="eager ? 'eager' : 'lazy'" decoding="async" draggable="false" @error="failedCover = cover">
      <canvas v-else ref="fallback" width="300" height="320"></canvas>
    </span>
    <span v-if="variant !== 'art'" class="proof-caption">
      <strong>{{ project.name }}</strong>
      <span class="proof-colophon"><span>{{ project.id }}</span><i></i></span>
    </span>
  </span>
</template>

<style scoped>
.printed-proof {
  display: grid;
  position: relative;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  box-sizing: border-box;
  grid-template-rows: auto minmax(0, 1fr) auto;
  gap: 2.1%;
  padding: 4.5% 5% 5%;
  background: #efe6d2;
  color: #2c2d33;
  container-type: inline-size;
  text-align: left;
}
.proof-imprint, .proof-colophon {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 3%;
  min-width: 0;
  font: 600 clamp(6px, 4.6cqi, 13px)/1.3 ui-monospace, monospace;
}
.proof-imprint b { font-weight: 700; }
.proof-image { display: block; position: relative; min-width: 0; min-height: 0; overflow: hidden; background: #2c3438; }
.proof-image img, .proof-image canvas { display: block; position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.proof-caption { display: grid; gap: 4cqi; padding-top: 1.5cqi; }
.proof-caption strong { font: 700 clamp(9px, 9.5cqi, 31px)/1.06 Georgia, "Songti SC", serif; letter-spacing: -.04em; overflow-wrap: anywhere; }
.proof-colophon { border-top: 1px solid #aaa38f; padding-top: 3cqi; font-size: clamp(5px, 3.8cqi, 11px); font-weight: 400; }
.proof-colophon > span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.proof-colophon i { flex: 0 0 15%; height: 2.7cqi; background: linear-gradient(to right, var(--print-ink) 0 31%, transparent 31% 35%, #c59d68 35% 65%, transparent 65% 69%, #30313a 69%); }
.art-only { display: block; padding: 0; background: #2c3438; }
.art-only .proof-image { width: 100%; height: 100%; }
</style>
