<template>
  <div class="flex flex-nowrap gap-2 mb-6 overflow-x-auto" role="radiogroup">
    <button
      v-for="opt in normItems"
      :key="opt.value"
      role="radio"
      :aria-checked="isSelected(opt.value)"
      :tabindex="isSelected(opt.value) ? 0 : -1"
      @click="select(opt.value)"
      class="px-3 py-1.5 rounded-lg border text-sm flex items-center gap-2 transition select-none focus:outline-none focus:ring-2 focus:ring-indigo-400"
      :class="isSelected(opt.value) ? selectedClass : unselectedClass"
    >
      <Check v-if="showCheck && isSelected(opt.value)" class="w-4 h-4" />
      <p class="text-nowrap">
        {{ opt.label }}
      </p>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Check } from 'lucide-vue-next'

const props = defineProps({
  items: { type: Array, default: () => [] },
  modelValue: { type: [String, Number], default: '' },

  selectedClass: {
    type: String,
    default: 'bg-indigo-600/20 border-indigo-500 text-indigo-200',
  },
  unselectedClass: {
    type: String,
    default: 'bg-transparent border-gray-600 text-gray-300 hover:border-gray-400',
  },
  showCheck: { type: Boolean, default: true },
})

const emit = defineEmits(['update:modelValue', 'change'])

const normItems = computed(() =>
  props.items.map((i) =>
    typeof i === 'object'
      ? { label: i.label ?? String(i.value), value: i.value ?? String(i.label) }
      : { label: i, value: i },
  ),
)

const isSelected = (val) => val === props.modelValue
function select(val) {
  if (val === props.modelValue) return
  emit('update:modelValue', val)
  emit('change', val)
}
</script>
