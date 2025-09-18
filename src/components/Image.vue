<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <div class="relative w-full h-full rounded-2xl overflow-hidden">
    <img
      :src="src"
      alt="image"
      class="absolute inset-0 w-full h-full object-cover select-none"
      draggable="false"
    />
    <button
      class="absolute top-3 right-3 grid place-items-center h-8 w-8 rounded-full bg-black/60 text-white hover:bg-black/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
      aria-label="Remove image"
      @click="$emit('remove')"
    >
      <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M6 6l12 12M18 6l-12 12" />
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  src: string
}>()

defineEmits<{
  (e: 'remove'): void
}>()
</script>
