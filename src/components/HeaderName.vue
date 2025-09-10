<template>
  <h1 class="text-[24px] font-roboto mt-2 text-gray-100">{{ header }}</h1>
  <p class="text-sm text-gray-500" :show="subHeader">{{ subHeader }}</p>
  <br />
</template>
<script setup lang="ts">
defineProps<{
  header: string
  subHeader?: string
}>()
</script>
