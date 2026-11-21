<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { drawProof } from './proofArtwork.js'
import { createWorkshopRenderer, workshopProjectSlots } from './workshopRenderer.js'

const props = defineProps({
  projects: { type: Array, required: true },
  selectedId: { type: String, required: true },
})
const emit = defineEmits(['select'])
const host = ref(null)
const canvas = ref(null)
const cursor = ref('grab')
const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
const covers = new Map()
let renderer, observer, motionPreference, pointer
let frameId = 0, settleId = 0
let width = 0, height = 0, yawOffset = 0, pitchOffset = 0

function draw(moving = false) {
  cancelAnimationFrame(frameId)
  frameId = requestAnimationFrame(() => {
    frameId = 0
    renderer?.render(width, height, (width < 490 ? 0.50 : 0.42) + yawOffset, 0.435 + pitchOffset, moving)
  })
}

function resize() {
  const bounds = host.value.getBoundingClientRect()
  width = bounds.width
  height = bounds.height
  draw()
}

function updateTextures() {
  if (!renderer) return
  const decoded = new Map()
  for (const [url, record] of covers) if (record.ready) decoded.set(url, record.image)
  renderer.setProjects(props.projects, props.selectedId, decoded)
  draw()
}

function detach(record) {
  record.image.onload = null
  record.image.onerror = null
}

function synchronize() {
  if (!renderer) return
  const urls = new Set(workshopProjectSlots(props.projects, props.selectedId).map(i => props.projects[i].cover).filter(Boolean))
  for (const [url, record] of covers) {
    if (!urls.has(url)) {
      detach(record)
      covers.delete(url)
    }
  }
  for (const url of urls) {
    if (covers.has(url)) continue
    const image = new Image()
    const record = { image, ready: false }
    covers.set(url, record)
    image.decoding = 'async'
    image.crossOrigin = 'anonymous'
    image.onload = async () => {
      detach(record)
      try {
        await image.decode?.()
      } catch {
        return
      }
      if (covers.get(url) !== record || !renderer) return
      record.ready = true
      updateTextures()
    }
    image.onerror = () => detach(record)
    image.src = url
  }
  updateTextures()
}

function indexAt(event) {
  const rect = canvas.value.getBoundingClientRect()
  return renderer?.pick((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height) ?? -1
}

function down(event) {
  if (!event.isPrimary || event.button !== 0) return
  if (settleId) {
    cancelAnimationFrame(settleId)
    settleId = 0
    draw()
  }
  pointer = {
    id: event.pointerId, x: event.clientX, y: event.clientY, yaw: yawOffset, pitch: pitchOffset,
    previousX: event.clientX, previousTime: event.timeStamp, velocity: 0, dragged: false,
  }
}

function move(event) {
  if (!pointer || pointer.id !== event.pointerId) {
    if (event.pointerType === 'mouse') cursor.value = indexAt(event) >= 0 ? 'pointer' : 'grab'
    return
  }
  const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y
  if (!pointer.dragged) {
    if (Math.hypot(dx, dy) < 6) return
    if (event.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)) {
      pointer = null
      return
    }
    pointer.dragged = true
    canvas.value.setPointerCapture(event.pointerId)
    cursor.value = 'grabbing'
  }
  const factor = 2.35 / Math.max(width, 330)
  yawOffset = clamp(pointer.yaw - dx * factor, -0.35, 0.38)
  pitchOffset = clamp(pointer.pitch + dy * factor * 0.46, -0.15, 0.15)
  pointer.velocity = -(event.clientX - pointer.previousX) * factor / Math.max(6, event.timeStamp - pointer.previousTime)
  pointer.previousX = event.clientX
  pointer.previousTime = event.timeStamp
  draw(true)
}

function settle(velocity) {
  const start = performance.now(), initial = yawOffset
  const travel = clamp(velocity * 23, -0.047, 0.047)
  if (motionPreference?.matches || Math.abs(travel) < 0.006) {
    draw()
    return
  }
  const tick = time => {
    const t = Math.min(1, (time - start) / 125)
    yawOffset = clamp(initial + travel * (1 - (1 - t) ** 2), -0.35, 0.38)
    draw(t < 1)
    settleId = t < 1 ? requestAnimationFrame(tick) : 0
  }
  settleId = requestAnimationFrame(tick)
}

function end(event, cancelled = false) {
  if (!pointer || pointer.id !== event.pointerId) return
  const current = pointer
  pointer = null
  if (canvas.value.hasPointerCapture(event.pointerId)) canvas.value.releasePointerCapture(event.pointerId)
  cursor.value = 'grab'
  if (current.dragged) {
    const recent = !cancelled && event.timeStamp - current.previousTime < 85
    settle(recent ? current.velocity : 0)
  } else if (!cancelled) {
    const index = indexAt(event)
    if (index >= 0 && props.projects[index]) emit('select', props.projects[index].id)
    if (event.pointerType === 'mouse' && index >= 0) cursor.value = 'pointer'
  }
}

function leave(event) {
  if (event.pointerType === 'mouse' && !pointer?.dragged) {
    pointer = null
    cursor.value = 'grab'
  }
}

watch([() => props.projects, () => props.selectedId], synchronize, { deep: true })
onMounted(() => {
  motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
  renderer = createWorkshopRenderer(canvas.value, drawProof)
  synchronize()
  observer = new ResizeObserver(resize)
  observer.observe(host.value)
  resize()
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frameId)
  cancelAnimationFrame(settleId)
  observer?.disconnect()
  for (const record of covers.values()) detach(record)
  covers.clear()
  if (pointer && canvas.value?.hasPointerCapture(pointer.id)) canvas.value.releasePointerCapture(pointer.id)
  pointer = null
  renderer = null
})
</script>

<template>
  <div ref="host" class="print-workshop">
    <canvas
      ref="canvas"
      class="workshop-canvas"
      role="img"
      aria-label="夜班印刷所立体场景。横向拖动可环视，轻点悬挂的印样可选择项目。"
      :style="{ cursor }"
      @pointerdown="down"
      @pointermove="move"
      @pointerup="end($event)"
      @pointercancel="end($event, true)"
      @lostpointercapture="end($event, true)"
      @pointerleave="leave"
    />
  </div>
</template>

<style scoped>
.print-workshop {
  position: relative;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
}

.workshop-canvas {
  display: block;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  touch-action: pan-y pinch-zoom;
  user-select: none;
  -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent;
}
</style>
