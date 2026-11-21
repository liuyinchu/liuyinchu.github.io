<script setup>
import { RouterLink } from 'vue-router'

defineProps({ to: { type: String, required: true } })
</script>

<template>
  <RouterLink v-if="to.startsWith('/')" :to="to"><slot /></RouterLink>
  <a v-else :href="to" target="_blank" rel="noopener noreferrer"><slot /></a>
</template>
