<template>
  <div class="flex items-center gap-3">
    <button
      v-for="(item, i) in items"
      :key="i"
      @click="emit('update:modelValue', item.value)"
      class="relative inline-flex items-center justify-center rounded-full border transition focus:outline-none focus:ring-2 focus:ring-indigo-400 w-10 h-10"
      :class="[
        isSelected(item)
          ? 'bg-indigo-500 border-indigo-500 text-white shadow-sm'
          : 'bg-transparent border-gray-500 text-gray-400 hover:border-gray-300',
      ]"
    >
      <component v-if="item.icon" :is="item.icon" class="pointer-events-none" />
      <div :class="sizeClass(item?.size)" class="bg-amber-50 rounded-full" v-else></div>
    </button>
  </div>
</template>

<script setup>
import { computed, watch } from 'vue'

const props = defineProps({
  items: { type: Array, default: () => [] }, // [{ value:any, icon:Component }]
  modelValue: { type: [String, Number, Object, Boolean, null], default: null },
})
function sizeClass(value = 'md') {
  return (
    {
      mini: 'w-1 h-1',
      sm: 'w-2 h-2',
      md: 'w-4 h-4',
      lg: 'w-5 h-5',
    }[value] || 'w-2 h-2'
  )
}

const emit = defineEmits(['update:modelValue'])

const isSelected = (item) => item.value === props.modelValue
</script>
