<template>
  <div class="flex flex-col h-full max-h-96 overflow-hidden">
    <!-- Options List -->
    <div class="flex-1 overflow-y-auto p-4 space-y-2">
      <button
        v-for="option in options"
        :key="option"
        @click="selectOption(option)"
        class="w-full text-left px-4 py-3 rounded-xl transition-colors"
        :class="[
          option === currentValue
            ? 'bg-brand-500 text-white font-semibold'
            : 'bg-white/5 text-gray-300 hover:bg-white/10'
        ]"
      >
        {{ option }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  options: string[]
  currentValue?: string | null
}>()

const emit = defineEmits<{
  (e: 'select', value: string): void
}>()

function selectOption(option: string) {
  emit('select', option)
}
</script>