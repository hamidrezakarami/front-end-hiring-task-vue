<template>
  <div class="flex flex-col-reverse sm:flex-row w-full h-full gap-2 justify-end">
    <CustomButton name="Cancel" type="cancel" @on-click="emit('cancel')" />
    <CustomButton name="Delete" type="danger" @on-click="emit('delete')" />
  </div>
</template>

<script setup lang="ts">
import CustomButton from '../../forms/CustomButton.vue'
const emit = defineEmits<{
  (e: 'cancel'): void
  (e: 'delete'): void
}>()
</script>
