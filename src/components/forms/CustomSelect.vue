<template>
  <Listbox v-model="selected" :disabled="disabled" v-slot="{ open }">
    <div
      class="relative w-full rounded-2xl border bg-page text-gray-100 border-white/20 focus-within:border-brand-500 transition-colors"
    >
      <div class="absolute left-4 top-2 text-[12px] leading-none text-gray-400">
        {{ label }}
      </div>
      <ListboxButton
        ref="btnRef"
        class="w-full bg-transparent outline-none px-4 pt-6 pb-3 text-[16px] font-semibold disabled:opacity-60"
        @click="computePlacement"
      >
        <span class="flex items-center justify-between">
          <span class="block truncate font-semibold">
            {{ selected || placeholder }}
          </span>

          <!-- آیکون‌ها -->
          <span class="relative inline-flex items-center gap-2">
            <!-- تیک وقتی معتبر است -->
            <svg
              v-if="valid"
              viewBox="0 0 24 24"
              class="h-4 w-4 text-emerald-300"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            <!-- چِورون با چرخش هنگام بازشدن -->
            <svg
              class="h-4 w-4 text-gray-300 transition-transform duration-150"
              :class="open ? 'rotate-180' : ''"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 9l6 6 6-6" />
            </svg>
          </span>
        </span>
      </ListboxButton>
    </div>
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 -translate-y-1"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-1"
    >
      <ListboxOptions
        v-if="open"
        ref="optsRef"
        :class="[
          'z-10 w-full rounded-2xl border border-white/15 bg-page/95 text-gray-200 shadow-xl backdrop-blur p-4 space-y-3',
          placement === 'bottom' ? 'mt-2 top-full' : 'mb-2 bottom-full',
        ]"
        :style="{ maxHeight: panelMaxHeight + 'px' }"
      >
        <ListboxOption
          v-for="opt in items"
          :key="opt"
          :value="opt"
          as="template"
          v-slot="{ active, selected }"
        >
          <li
            :class="[
              'cursor-pointer select-none rounded-xl px-6 py-3 text-center text-[16px] transition',
              active ? 'bg-white/5' : '',
              selected ? 'text-gray-100 font-semibold' : 'text-gray-400',
            ]"
          >
            {{ opt }}
          </li>
        </ListboxOption>
      </ListboxOptions>
    </Transition>
  </Listbox>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { Listbox, ListboxButton, ListboxOptions, ListboxOption } from '@headlessui/vue'

const props = withDefaults(
  defineProps<{
    modelValue: string | null
    items: string[]
    label?: string
    placeholder?: string
    disabled?: boolean
    isValid?: boolean
    validate?: (v: string | null) => boolean
    /** حداکثر ارتفاع پنل گزینه‌ها (px) */
    maxPanelHeight?: number
  }>(),
  {
    label: 'Category',
    placeholder: 'Select…',
    disabled: false,
    maxPanelHeight: 320,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', v: string | null): void
}>()

// v-model
const selected = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

// اعتبارسنجی: isValid -> validate -> غیرخالی
const valid = computed(() => {
  if (typeof props.isValid === 'boolean') return props.isValid
  if (props.validate) return props.validate(props.modelValue)
  return !!props.modelValue && props.modelValue.trim().length > 0
})

const btnRef = ref<HTMLElement | null>(null)
const optsRef = ref<HTMLElement | null>(null)
const placement = ref<'bottom' | 'top'>('bottom')
const panelMaxHeight = ref<number>(props.maxPanelHeight)

async function computePlacement() {
  await nextTick()
  const btn = btnRef.value
  if (!btn) return
  const rect = btn.getBoundingClientRect()
  const gap = 8

  const spaceBelow = window.innerHeight - rect.bottom - gap
  const spaceAbove = rect.top - gap
  const want = props.maxPanelHeight

  if (spaceBelow < 180 && spaceAbove > spaceBelow) {
    placement.value = 'top'
    panelMaxHeight.value = Math.min(want, Math.max(160, spaceAbove))
  } else {
    placement.value = 'bottom'
    panelMaxHeight.value = Math.min(want, Math.max(160, spaceBelow))
  }
}
</script>
