<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import PrintedProof from './PrintedProof.vue'
import {
  armStep, crownHeight, floorHeight, nearestTurn, neighboringSheets,
  pivotDepth, rackFootprint, rackRadius, sheetHeight, sheetPose, sheetWidth, supportLeg, wrapIndex,
} from './rackGeometry.js'

const props = defineProps({
  projects: { type: Array, required: true },
  selectedId: { type: String, required: true },
})
const emit = defineEmits(['select'])
const rack = ref(null)
const width = ref(650), height = ref(430)
const index = computed(() => Math.max(0, props.projects.findIndex(project => project.id === props.selectedId)))
const sequence = computed(() => JSON.stringify(props.projects.map(project => project.id)))
const turn = ref(index.value), extraSide = ref(1), drag = ref(0), dragging = ref(false)
const flipped = ref(false)
let preferred = 1, gesture = null, blockClick = false, observer
const radius = computed(() => rackRadius(width.value))
const scale = computed(() => Math.min(width.value / rackFootprint(width.value), height.value / 427))
const position = computed(() => turn.value + drag.value)
const visible = computed(() => neighboringSheets(props.projects, turn.value, extraSide.value).map(sheet => ({
  ...sheet, ...sheetPose(sheet.station - position.value, sheet.index, radius.value),
  tags: Array.isArray(sheet.project.tags) ? sheet.project.tags.filter(Boolean) : [],
})))
const feet = computed(() => [
  [-143, 53], [143, 53], [0, pivotDepth(radius.value) - 95],
].map(([x, z]) => ({
  leg: supportLeg(x, z, radius.value),
  foot: { transform: 'translate3d(' + x + 'px,' + floorHeight + 'px,' + z + 'px) rotateX(79deg)' },
})))
const sceneStyle = computed(() => ({
  '--scale': scale.value,
  '--radius': radius.value + 'px',
  '--diameter': (2 * radius.value) + 'px',
  '--pivot': pivotDepth(radius.value) + 'px',
  '--crown': crownHeight + 'px',
  '--floor': floorHeight + 'px',
  '--page-width': sheetWidth + 'px',
  '--page-height': sheetHeight + 'px',
  '--wheel-turn': (-position.value * armStep) + 'deg',
}))

watch([index, sequence], ([next, ids], [, previousIds]) => {
  const nextTurn = ids === previousIds ? nearestTurn(next, turn.value, props.projects.length, preferred) : next
  const direction = Math.sign(nextTurn - turn.value)
  if (direction) extraSide.value = -direction
  turn.value = nextTurn
  drag.value = 0
  flipped.value = false
})

function select(indexToSelect, direction) {
  const project = props.projects[indexToSelect]
  if (!project || indexToSelect === index.value) return
  preferred = direction || 1
  emit('select', project.id)
}

function activate(sheet) {
  if (sheet.offset === 0) flipped.value = !flipped.value
  else select(sheet.index, Math.sign(sheet.offset))
}

function label(sheet) {
  const name = '《' + sheet.project.name + '》'
  if (sheet.offset !== 0) return '查看' + name + '的印样'
  return flipped.value ? '翻回' + name + '印样正面' : '翻看' + name + '印样背面'
}

function down(event) {
  if (!event.isPrimary || event.button !== 0) return
  blockClick = false
  gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false }
}

function move(event) {
  if (!gesture || gesture.id !== event.pointerId || props.projects.length < 2) return
  const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y
  if (!gesture.moved) {
    if (Math.hypot(dx, dy) < 7) return
    if (event.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)) {
      gesture = null
      return
    }
    gesture.moved = true
    dragging.value = true
    flipped.value = false
    rack.value.setPointerCapture(event.pointerId)
  }
  drag.value = Math.max(-1.05, Math.min(1.05, -dx / (138 * scale.value)))
  if (props.projects.length === 2 && drag.value) extraSide.value = Math.sign(drag.value)
}

function release(event, cancelled = false) {
  if (!gesture || event.pointerId !== gesture.id) return
  const moved = gesture.moved, delta = drag.value, id = gesture.id
  gesture = null
  if (rack.value?.hasPointerCapture(id)) rack.value.releasePointerCapture(id)
  if (!moved) return
  blockClick = true
  dragging.value = false
  drag.value = 0
  if (!cancelled && Math.abs(delta) >= 0.27) {
    const amount = Math.sign(delta)
    select(wrapIndex(index.value + amount, props.projects.length), amount)
  }
}

function guardClick(event) {
  if (event.detail && blockClick) {
    blockClick = false
    event.preventDefault()
    event.stopPropagation()
  }
}

function leave(event) {
  if (event.pointerType === 'mouse' && !gesture?.moved) gesture = null
}

onMounted(() => {
  const resize = () => {
    const bounds = rack.value.getBoundingClientRect()
    if (bounds.width && bounds.height) {
      width.value = bounds.width
      height.value = bounds.height
    }
  }
  resize()
  observer = new ResizeObserver(resize)
  observer.observe(rack.value)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  if (gesture && rack.value?.hasPointerCapture(gesture.id)) rack.value.releasePointerCapture(gesture.id)
  gesture = null
})
</script>

<template>
  <div
    ref="rack" class="proof-rack" :class="{ dragging }" :style="sceneStyle"
    data-testid="proof-rack" role="group" aria-label="可旋转的实体晾版架"
    @pointerdown="down" @pointermove="move" @pointerup="release($event)"
    @pointercancel="release($event, true)" @lostpointercapture="release($event, true)"
    @pointerleave="leave" @click.capture="guardClick" @dragstart.prevent
  >
    <div class="rack-world">
      <div class="rack-origin">
        <i class="contact-shadow" aria-hidden="true" />
        <i
          v-for="sheet in visible" :key="'shadow-' + sheet.station"
          class="paper-shadow" :style="{ transform: sheet.shadow }" aria-hidden="true"
        />
        <template v-for="(foot, i) in feet" :key="'foot-' + i">
          <i class="foot-rod" :style="foot.leg" aria-hidden="true" />
          <i class="foot-pad" :style="foot.foot" aria-hidden="true" />
        </template>
        <div class="mast" aria-hidden="true">
          <i class="spindle" /><i class="mast-socket" />
          <i class="head-pin" /><i class="head-collar" /><i class="head-cap" />
        </div>
        <div class="wheel" aria-hidden="true">
          <i class="hoop hoop-under" /><i class="hoop hoop-top" /><i class="hoop hoop-inner" />
          <span v-for="rib in 9" :key="rib" class="rib" :style="{ transform: 'rotateY(' + (rib - 1) * 40 + 'deg)' }">
            <i class="rib-side" /><i class="rib-top" /><i class="rib-end" />
          </span>
        </div>
        <div
          v-for="sheet in visible" :key="sheet.station + '/' + sheet.project.id" class="rack-leaf"
          data-rack-sheet :data-project-id="sheet.project.id" :data-offset="sheet.offset"
          :style="{ transform: sheet.transform, '--ink': sheet.project.ink || '#618984' }"
        >
          <span class="swivel" aria-hidden="true" />
          <div class="hanger" :class="{ reversed: flipped && sheet.offset === 0 }">
            <span class="bridle bridle-left" aria-hidden="true" /><span class="bridle bridle-right" aria-hidden="true" />
            <span class="holding-rail" aria-hidden="true" />
            <button
              type="button" class="sheet-button" :class="{ current: sheet.offset === 0 }"
              :tabindex="sheet.offset === 0 ? 0 : -1" :aria-label="label(sheet)"
              :aria-pressed="sheet.offset === 0 ? flipped : undefined"
              :aria-description="sheet.offset === 0 && flipped ? [sheet.project.category, sheet.project.description, ...sheet.tags].filter(Boolean).join('，') : undefined"
              @click="activate(sheet)"
            >
              <span class="sheet-face front">
                <PrintedProof :project="sheet.project" :index="sheet.index" :eager="Math.abs(sheet.offset) <= 1" />
                <span v-if="sheet.offset === 0" class="turn-tab" aria-hidden="true">↻</span>
              </span>
              <span class="sheet-face reverse" :aria-hidden="sheet.offset !== 0 || !flipped">
                <span v-if="sheet.project.category" class="back-category">{{ sheet.project.category }}</span>
                <strong class="back-name">{{ sheet.project.name }}</strong>
                <span v-if="sheet.project.description" class="back-description">{{ sheet.project.description }}</span>
                <span v-if="sheet.tags.length" class="back-tags">{{ sheet.tags.join(' · ') }}</span>
                <span v-else class="ink-line" aria-hidden="true" />
                <span v-if="sheet.offset === 0" class="turn-tab" aria-hidden="true">↺</span>
              </span>
              <span class="edge edge-right" aria-hidden="true" /><span class="edge edge-left" aria-hidden="true" />
              <span class="edge edge-bottom" aria-hidden="true" />
            </button>
            <span class="grip grip-left" aria-hidden="true"><i /></span>
            <span class="grip grip-right" aria-hidden="true"><i /></span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.proof-rack {
  --metal: linear-gradient(90deg, #4a362c 0%, #946e4d 16%, #c8975d 36%, #f0d49b 55%, #ac7c48 72%, #5b4032 100%);
  --travel: 560ms cubic-bezier(.23, .78, .19, 1);
  position: relative;
  width: 100%;
  height: 100%;
  min-width: 0;
  touch-action: pan-y pinch-zoom;
  user-select: none;
  -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent;
  cursor: grab;
}
.proof-rack.dragging, .dragging .sheet-button { cursor: grabbing; }
.rack-world {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 590px;
  height: 427px;
  transform: translate(-50%, -50%) scale(var(--scale));
  perspective: 970px;
  perspective-origin: 50% 45%;
  pointer-events: none;
}
.rack-origin, .mast, .wheel, .rib, .rack-leaf, .hanger {
  position: absolute;
  width: 0;
  height: 0;
  transform-style: preserve-3d;
}
.rack-origin { left: 50%; top: 49%; transform: rotateX(-7deg); }
.mast { transform: translateZ(var(--pivot)); }
.mast i, .wheel i, .wheel span, .rack-leaf > span, .hanger > span, .foot-rod, .foot-pad,
.paper-shadow, .contact-shadow { display: block; position: absolute; pointer-events: none; }
.contact-shadow {
  width: 448px; height: 282px; margin: -141px 0 0 -224px; border-radius: 50%;
  background: radial-gradient(ellipse, rgb(13 12 17 / .67), rgb(19 14 19 / .33) 37%, transparent 72%);
  transform: translate3d(5px, var(--floor), -68px) rotateX(87deg);
}
.paper-shadow {
  width: var(--page-width); height: var(--page-height); transform-origin: 0 0;
  background: linear-gradient(105deg, rgb(17 12 19 / .29), rgb(18 13 18 / .06));
  filter: blur(7px); transition: transform var(--travel);
}
.foot-rod {
  height: 9px; margin-top: -4px; transform-origin: 0 50%;
  background: linear-gradient(#b0a18b, #647873 17%, #405a57 48%, #293d3b 76%, #493e34);
  border-radius: 3px;
}
.foot-pad {
  width: 47px; height: 34px; margin: -17px 0 0 -23.5px;
  border: 3px solid #846e50; border-radius: 50%;
  background: radial-gradient(ellipse at 40% 28%, #697b6a 4%, #41534c 58%, #293d38 68%);
  box-shadow: 0 3px 0 #2c2826, inset 1px 1px 1px #c7b095;
}
.spindle { left: -6px; top: -209px; width: 12px; height: 394px; border-radius: 5px; background: var(--metal); }
.mast-socket {
  top: 155px; left: -18px; width: 36px; height: 31px; border-radius: 40% / 18%;
  background: linear-gradient(90deg, #343e3d, #56716a 24%, #899487 51%, #4e6760 72%, #333e3b);
  box-shadow: inset 0 2px #c4aa7e, inset 0 -4px #3a4541;
}
.head-pin { left: -5px; top: -223px; width: 10px; height: 22px; border-radius: 6px 6px 2px 2px; background: var(--metal); }
.head-collar {
  left: -25px; top: -195px; width: 50px; height: 25px; border-radius: 50% / 29%;
  background: repeating-linear-gradient(90deg, transparent 0 2px, #57452d43 3px 4px), var(--metal);
  box-shadow: inset 0 3px #eed3a2, inset 0 -3px #805f3e, 0 2px 1px #392d28;
}
.head-cap { left: -15px; top: -206px; width: 30px; height: 14px; border-radius: 50% / 32%; background: var(--metal); box-shadow: inset 0 2px #e9c99a; }
.wheel { transform: translate3d(0, var(--crown), var(--pivot)) rotateY(var(--wheel-turn)); transition: transform var(--travel); }
.hoop {
  width: var(--diameter); height: var(--diameter); left: calc(-1 * var(--radius)); top: calc(-1 * var(--radius));
  box-sizing: border-box; border-radius: 50%; transform: rotateX(90deg);
}
.hoop-under { border: 7px solid #594738; transform: translateY(3px) rotateX(90deg); }
.hoop-top {
  border: 5px solid #bc945f; border-top-color: #e5c690; border-left-color: #e5c690;
  border-bottom-color: #ad7e4b; box-shadow: inset 0 0 0 1px #f1d6a4, 0 0 0 1px #806747;
}
.hoop-inner {
  width: calc(var(--diameter) - 26px); height: calc(var(--diameter) - 26px);
  left: calc(13px - var(--radius)); top: calc(13px - var(--radius)); border: 2px solid #a38157;
}
.rib { left: 0; top: 0; }
.rib-side {
  top: -2px; width: var(--radius); height: 4px; transform-origin: 0 50%; transform: rotateY(-90deg);
  background: linear-gradient(#c6a87a, #705942);
}
.rib-top {
  width: 4px; height: var(--radius); left: -2px; transform-origin: top center; transform: translateY(-2px) rotateX(90deg);
  background: linear-gradient(#bc915e, #d8ba84 83%, #a88560);
}
.rib-end {
  width: 10px; height: 8px; left: -5px; top: -3px; border-radius: 40%;
  transform: translateZ(var(--radius)); background: var(--metal);
}
.rack-leaf { transform-origin: 0 0; transition: transform var(--travel); }
.hanger { transition: transform 680ms cubic-bezier(.32, .07, .17, 1); }
.hanger.reversed { transform: rotateY(180deg); }
.swivel {
  width: 9px; height: 16px; top: -39px; left: -4.5px; border-radius: 40% / 18%; background: var(--metal);
  box-shadow: inset 0 2px #edc990, inset 0 -3px #5e4830; transform: translateZ(2px);
}
.bridle {
  top: -28px; width: 76px; height: 2px; transform-origin: left center;
  background: linear-gradient(#e8c798, #947451); box-shadow: 0 1px #473a30;
}
.bridle-left { transform: rotateZ(166deg); }
.bridle-right { transform: rotateZ(14deg); }
.holding-rail {
  top: -13px; left: -116px; width: 232px; height: 6px; border-radius: 4px;
  background: linear-gradient(#ead0a1, #ccab76 30%, #a1784e 57%, #6c503a 81%, #453c36);
  box-shadow: 0 1px 1px #221a16a8;
}
.grip {
  top: -10px; width: 18px; height: 18px; transform: translateZ(3px);
  border-radius: 2px 2px 4px 4px;
  background: linear-gradient(90deg, #745c43, #c4a477 20%, #ebca95 43%, #bc965e 62%, #775b3e);
  box-shadow: inset 0 -3px 0 #916e49, 1px 2px 2px #20181162;
}
.grip-left { left: -81px; }
.grip-right { left: 63px; }
.grip i {
  display: block; position: absolute; width: 12px; height: 4px; left: 3px; top: 2px; border-radius: 3px;
  background: linear-gradient(#604d3c, #eccf9d 47%, #a27e55 85%);
}
.sheet-button {
  position: absolute; top: 0; left: calc(var(--page-width) * -.5);
  width: var(--page-width); height: var(--page-height); margin: 0; padding: 0;
  display: block; appearance: none; -webkit-appearance: none; border: 0; border-radius: 0;
  overflow: visible; background: transparent; color: #302b28; text-align: left;
  transform-style: preserve-3d; pointer-events: auto; cursor: pointer;
}
.sheet-face {
  display: block; position: absolute; inset: 0; box-sizing: border-box;
  background: #eee0c4; backface-visibility: hidden; -webkit-backface-visibility: hidden;
  box-shadow: 2px 4px 4px #21181444, 8px 12px 19px -9px #17101680;
}
.front { transform: translateZ(.8px); }
.front > :first-child { width: 100%; height: 100%; margin: 0; }
.front::after {
  content: ''; pointer-events: none; position: absolute; inset: 0;
  background: linear-gradient(103deg, rgb(255 246 217 / .09), transparent 30%, transparent 79%, rgb(90 65 41 / .08));
  box-shadow: inset 0 0 0 1px #f4dec572;
}
.sheet-button:focus-visible { outline: none; }
.sheet-button:focus-visible .sheet-face { outline: 3px solid #ffe0a2; outline-offset: 4px; }
.turn-tab {
  position: absolute; z-index: 1; right: -7px; bottom: 26px; width: 25px; height: 27px; box-sizing: border-box;
  display: grid; place-items: center; padding-bottom: 1px; border-radius: 1px 3px 3px 1px;
  color: #493729; background: linear-gradient(90deg, #af8a53, #e3c78f 21%, #ebd3a4 69%, #ba975f);
  box-shadow: inset 0 1px #f8e4bd, 0 1px 2px #51412a81; font: 19px/1 system-ui, sans-serif;
}
.sheet-button:hover .turn-tab, .sheet-button:focus-visible .turn-tab { background: linear-gradient(90deg, #b59563, #f8e3b1 33%, #e0c18b); }
.reverse {
  transform: rotateY(180deg) translateZ(.8px); padding: 29px 23px 24px;
  display: flex; flex-direction: column; justify-content: center; align-items: flex-start; gap: 12px;
  background: radial-gradient(ellipse at 24% 15%, #f6ecd7 0, #eee1c4 72%, #ddc8a3);
  font-family: Georgia, 'Songti SC', 'Noto Serif CJK SC', serif;
}
.back-category { align-self: stretch; border-bottom: 1px solid #ad9b7b; padding-bottom: 9px; font: 600 12px/1.2 system-ui, sans-serif; letter-spacing: .07em; }
.back-name { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; font-size: 26px; line-height: 1.12; font-weight: 600; overflow-wrap: anywhere; }
.back-description { display: -webkit-box; -webkit-line-clamp: 5; -webkit-box-orient: vertical; overflow: hidden; font-size: 14px; line-height: 1.57; }
.back-tags { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; align-self: stretch; padding-top: 8px; border-top: 1px solid #b5a384; color: #625342; font: 600 11px/1.45 system-ui, sans-serif; overflow-wrap: anywhere; }
.ink-line { display: block; width: 35px; height: 3px; margin-top: 2px; background: var(--ink); }
.edge { position: absolute; display: block; background: linear-gradient(90deg, #e8d4ae, #b69b75); pointer-events: none; }
.edge-left, .edge-right { width: 1.6px; height: 100%; top: 0; transform: rotateY(90deg); }
.edge-right { right: -.8px; }
.edge-left { left: -.8px; }
.edge-bottom { width: 100%; height: 1.6px; bottom: -.8px; left: 0; transform: rotateX(90deg); }
.dragging .wheel, .dragging .rack-leaf, .dragging .paper-shadow { transition-duration: 0s; }
@media (prefers-reduced-motion: reduce) {
  .wheel, .rack-leaf, .hanger, .paper-shadow { transition: none; }
}
</style>
