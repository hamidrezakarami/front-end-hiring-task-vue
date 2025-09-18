<template>
  <button
    type="button"
    :class="{
      'border border-brand-300  text-foreground hover:border-brand-400 hover:text-brand-400':
        type === 'secondary',
      'bg-brand-500  text-white hover:bg-brand-600': type === 'primary',
      'bg-red-500  text-white hover:bg-red-300': type === 'danger',
      ' bg-transparent  text-brand-500 hover:bg-[#8d7ffb14]': type === 'cancel',
      ' sm:w-max w-full min-w-32 items-center rounded-pill px-6 py-3 text-sm  focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 cursor-pointer': true,
    }"
    :disabled="disabled"
    @click="emit('on-click')"
  >
    {{ name }}
  </button>
</template>
<script setup lang="ts">
withDefaults(
  defineProps<{
    name?: string
    type: 'primary' | 'secondary' | 'danger' | 'cancel'
    disabled: boolean
  }>(),
  {
    type: 'primary',
    disabled: false,
  },
)

const emit = defineEmits<{
  (e: 'on-click'): void
}>()
</script>
