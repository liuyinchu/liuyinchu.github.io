<script setup>
defineProps({ name: { type: String, required: true }, size: { type: Number, default: 18 } })
const paths = {
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18m-14 4h2m3 0h2m-7 3h2',
  archive: 'M3 4h18v5H3ZM5 9v11h14V9M10 13h4',
  external: 'M14 4h6v6M20 4 10 14m10 0v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4',
  refresh: 'M20 11a8 8 0 1 0-1.6 5.8M20 5v6h-6',
  back: 'M20 12H4m7-7-7 7 7 7',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  alert: 'M10.3 4a2 2 0 0 1 3.4 0l8 14a2 2 0 0 1-1.7 3H4a2 2 0 0 1-1.7-3ZM12 9v4.5m0 3.5v.1',
  shield: 'm12 3 8 3v5q0 6-8 10-8-4-8-10V6ZM8.5 11.5l2.5 2.4 4.5-4.6',
  pulse: 'M2 12h5l3-9 4 18 3-9h5',
  bank: 'M2 9h20L12 3ZM5 12v5m5-5v5m4-5v5m5-5v5M3 20h18',
  dollar: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 5.7v12.6m3-9.5q-1-1-3-1c-4 0-4 4.2 0 4.2s4 4.2 0 4.2q-2 0-3.3-1',
  oil: 'M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12ZM8.5 14q0 2.5 2.5 3.5',
  bitcoin: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM8 8h5.5a2 2 0 0 1 0 4H10h4a2 2 0 0 1 0 4H8m2-8v8m1-10v2m2-2v2m-2 8v2m2-2v2',
  gold: 'M2 19h20l-2-6H4ZM10 19l2-6 2 6M7 13l2-7h6l2 7',
  candles: 'M5 3v3m0 10v5M3 6h4v10H3Zm9 0v4m0 8v3m-2-11h4v8h-4Zm9-8v2m0 8v4m-2-12h4v8h-4Z',
  sectors: 'M12 3a9 9 0 1 0 9 9h-9Zm3 0a8 8 0 0 1 6 6h-6Z',
  checklist: 'M10 5h11m-11 7h11m-11 7h11M2 5l1.5 1.5L7 3m-5 9 1.5 1.5L7 10m-5 9 1.5 1.5L7 17',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  target: 'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 6-6m-1 1V4l3-3v3h3l-3 3Z',
}
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path :d="paths[name]" />
  </svg>
</template>
