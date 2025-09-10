<template>
  <div
    class="relative w-full rounded-2xl border bg-page text-gray-100 border-white/20 focus-within:border-brand-500 transition-colors"
  >
    <!-- لیبل شناور داخل باکس -->
    <div class="absolute left-4 top-2 text-[12px] leading-none text-gray-400">
      {{ label }}
    </div>

    <!-- ورودی -->
    <input
      v-model="valueProxy"
      :placeholder="placeholder"
      :disabled="disabled"
      class="w-full bg-transparent outline-none px-4 pr-12 pt-6 pb-3 text-[16px] font-semibold disabled:opacity-60"
    />

    <!-- آیکون سمت راست: مداد یا تیک -->
    <button
      type="button"
      class="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-md text-gray-300 hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/60"
      :aria-label="valid ? 'Valid' : 'Edit'"
      @click="emit('icon-click')"
    >
      <!-- تیک وقتی معتبر است -->
      <svg
        v-if="valid"
        viewBox="0 0 24 24"
        class="h-4 w-4"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
      </svg>
      <!-- مداد وقتی نامعتبر/خالی است -->
      <svg
        v-else
        viewBox="0 0 24 24"
        class="h-4 w-4"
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
</template>
<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    modelValue: string
    label?: string
    placeholder?: string
    disabled?: boolean
    isValid?: boolean // اگر دادی، بر validate ارجح است
    validate?: (v: string) => boolean
  }>(),
  {
    label: 'Name',
    placeholder: '',
    disabled: false,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', v: string): void
  (e: 'icon-click'): void // اگر بخواهی روی آیکون کاری انجام دهی (مثلاً باز کردن مودال ادیت)
}>()

const valueProxy = computed({
  get: () => props.modelValue,
  set: (v: string) => emit('update:modelValue', v),
})

// تعیین معتبر بودن
const valid = computed(() => {
  if (typeof props.isValid === 'boolean') return props.isValid
  if (props.validate) return props.validate(props.modelValue)
  return props.modelValue?.trim().length > 0 // پیش‌فرض: خالی نباشد
})
</script>
