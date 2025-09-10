<template>
  <h1 class="text-[24px] font-roboto">{{ header }}</h1>
  <p class="mt-1 text-sm text-foreground/70" :show="subHeader">{{ subHeader }}</p>
  <br />
</template>
<script setup lang="ts">
defineProps<{
  header: string
  subHeader?: string
}>()
</script>
