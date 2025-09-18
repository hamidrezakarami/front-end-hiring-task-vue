<template>
  <div class="w-full">
    <div
      class="relative w-full rounded-2xl border bg-page text-gray-100 transition-colors"
      :class="[hasError ? 'border-red-500' : 'border-white/20 focus-within:border-brand-500']"
    >
      <div v-if="label" class="absolute left-4 top-2 text-[12px] leading-none text-gray-400">
        {{ label }}
      </div>
      <input
        v-model="valueProxy"
        :placeholder="placeholder || ''"
        :disabled="disabled || false"
        class="w-full bg-transparent outline-none px-4 pr-12 pt-6 pb-3 text-[16px] font-semibold disabled:opacity-60"
        @blur="emit('blur')"
      />
      <button
        type="button"
        class="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-md text-gray-300 hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/60"
        :aria-label="valid ? 'Valid' : 'Edit'"
        @click="emit('icon-click')"
      >
        <svg
          v-if="valid && !hasError"
          viewBox="0 0 24 24"
          class="h-4 w-4 text-emerald-400"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
        </svg>
        <svg
          v-else
          viewBox="0 0 24 24"
          class="h-4 w-4"
          :class="hasError ? 'text-red-400' : 'text-gray-300'"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 20h9" />
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M16.5 3.5a2.121 2.121 0 113 3L7 19l-4 1 1-4 12.5-12.5z"
          />
        </svg>
      </button>
    </div>
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 -translate-y-1"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-1"
    >
      <div v-if="hasError" class="mt-2 text-sm text-red-400 px-4">
        {{ error }}
      </div>
    </Transition>
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  modelValue: string
  label?: string
  placeholder?: string
  disabled?: boolean
  isValid?: boolean
  error?: string | null
  isDirty?: boolean
  validate?: (v: string) => boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: string): void
  (e: 'icon-click'): void
  (e: 'blur'): void
}>()

const valueProxy = computed({
  get: () => props.modelValue,
  set: (v: string) => emit('update:modelValue', v),
})

const hasError = computed(() => {
  return !!(props.error && (props.isDirty ?? false))
})

const valid = computed(() => {
  if (hasError.value) return false
  if (typeof props.isValid === 'boolean') return props.isValid
  if (props.validate) return props.validate(props.modelValue)
  return props.modelValue?.trim().length > 0
})
</script>
