<script setup>
import { ref, watchPostEffect } from 'vue'
import { drawProof } from './proofArtwork.js'

const props = defineProps({ project: { type: Object, required: true }, index: { type: Number, required: true } })
const canvas = ref(null)

watchPostEffect(() => {
  const ctx = canvas.value?.getContext('2d')
  if (ctx) drawProof(ctx, props.project, props.index, 180, 270)
})
</script>

<template>
  <canvas ref="canvas" width="180" height="270" aria-hidden="true" />
</template>
