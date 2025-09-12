<template>
  <section class="h-20 bg-gray-900 flex fixed bottom-0 left-0 flex-row-reverse items-center w-full">
    <div class="mr-[7%]">
      <CustomButton :name="name" :type="type" :disabled="disabled" @on-click="emit('on-click')" />
    </div>
  </section>
</template>

<script setup lang="ts">
import CustomButton from './forms/CustomButton.vue'
const props = withDefaults(
  defineProps<{
    name: string
    type: 'primary' | 'secondary'
    disabled: boolean
  }>(),
  {
    name: '',
    type: 'primary',
    disabled: false,
  },
)

const emit = defineEmits<{
  (e: 'on-click'): void
}>()
</script>
