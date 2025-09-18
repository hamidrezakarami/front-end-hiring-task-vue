<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <teleport to="body">
    <!-- بک‌دراپ -->
    <transition
      enter-active-class="transition-opacity duration-150"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-150"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-sm"
        @click="onBackdrop"
      />
    </transition>

    <!-- پنل: موبایل Bottom Sheet / دسکتاپ Centered -->
    <!-- موبایل -->
    <transition
      enter-active-class="transform transition duration-200 ease-out"
      enter-from-class="translate-y-full opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transform transition duration-150 ease-in"
      leave-from-class="translate-y-0 opacity-100"
      leave-to-class="translate-y-full opacity-0"
    >
      <section
        v-if="open"
        class="fixed inset-x-0 bottom-0 z-[1001] mx-auto w-full rounded-t-2xl bg-page text-foreground shadow-2xl ring-1 ring-white/10 p-4 md:hidden"
        role="dialog"
        aria-modal="true"
        :aria-label="title || 'Dialog'"
      >
        <!-- دسته‌ی بالای شیت -->
        <div class="mx-auto mb-3 h-1.5 w-12 rounded-full bg-white/20" />
        <!-- هدر -->
        <header class="flex items-center justify-between">
          <h3 v-if="title" class="text-lg font-semibold">{{ title }}</h3>
          <button
            v-if="showClose"
            class="ml-auto grid h-9 w-9 place-items-center rounded-full text-gray-300 hover:bg-white/10"
            @click="close"
            aria-label="Close"
          >
            <svg
              viewBox="0 0 24 24"
              class="h-5 w-5"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 6l12 12M6 18L18 6" />
            </svg>
          </button>
        </header>

        <!-- بدنه -->
        <div class="mt-3">
          <slot />
        </div>

        <!-- فوتر اختیاری -->
        <div class="mt-4">
          <slot name="footer" />
        </div>
      </section>
    </transition>

    <!-- دسکتاپ -->
    <transition
      enter-active-class="transform transition duration-200 ease-out"
      enter-from-class="scale-95 opacity-0"
      enter-to-class="scale-100 opacity-100"
      leave-active-class="transform transition duration-150 ease-in"
      leave-from-class="scale-100 opacity-100"
      leave-to-class="scale-95 opacity-0"
    >
      <section
        v-if="open"
        class="fixed inset-0 z-[1002] hidden md:flex items-center justify-center p-4"
        role="none"
      >
        <div
          class="min-h-24 max-h-[-webkit-fill-available] h-max overflow-auto w-full rounded-2xl bg-page text-foreground ring-1 ring-white/10 shadow-2xl p-5"
          :class="desktopMaxW"
          role="dialog"
          aria-modal="true"
          :aria-label="title || 'Dialog'"
        >
          <!-- هدر -->
          <header class="flex items-center justify-between">
            <h3 v-if="title" class="text-xl font-semibold">{{ title }}</h3>
            <button
              v-if="showClose"
              class="ml-auto grid h-9 w-9 place-items-center rounded-full text-gray-300 hover:bg-white/10"
              @click="close"
              aria-label="Close"
            >
              <svg
                viewBox="0 0 24 24"
                class="h-5 w-5"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 6l12 12M6 18L18 6" />
              </svg>
            </button>
          </header>

          <!-- بدنه -->
          <div class="mt-4 w-full">
            <slot />
          </div>

          <!-- فوتر اختیاری -->
          <div class="mt-5 w-full">
            <slot name="footer" />
          </div>
        </div>
      </section>
    </transition>
  </teleport>
</template>

<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, watch } from 'vue'

type Size = 'medium' | 'large' | 'extraLarge'

const props = withDefaults(
  defineProps<{
    modelValue: boolean
    title?: string
    size?: Size
    closeOnBackdrop?: boolean
    showClose?: boolean
  }>(),
  {
    title: '',
    size: 'medium',
    closeOnBackdrop: true,
    showClose: true,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'open'): void
  (e: 'close'): void
}>()

const open = computed({
  get: () => props.modelValue,
  set: (v: boolean) => emit('update:modelValue', v),
})

function close() {
  if (!open.value) return
  open.value = false
  emit('close')
}

function onBackdrop(e: MouseEvent) {
  if (!props.closeOnBackdrop) return
  // فقط اگر روی بک‌دراپ کلیک شد (نه روی خود پنل)
  if (e.target === e.currentTarget) close()
}

function onEsc(e: KeyboardEvent) {
  if (e.key === 'Escape') close()
}

onMounted(() => {
  document.addEventListener('keydown', onEsc)
  if (open.value) document.documentElement.classList.add('overflow-y-hidden')
})
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onEsc)
  document.documentElement.classList.remove('overflow-y-hidden')
})
// وقتی باز/بسته می‌شود، اسکرول صفحه کنترل شود
watch(open, (v) => {
  document.documentElement.classList.toggle('overflow-y-hidden', v)
  if (v) emit('open')
})

/** نگاشت اندازه‌ها برای دسکتاپ */
const desktopMaxW = computed(() => {
  switch (props.size) {
    case 'medium':
      return 'max-w-md' // ~28rem
    case 'large':
      return 'max-w-lg' // ~32rem
    case 'extraLarge':
      return 'max-w-2xl' // ~42rem
    default:
      return 'max-w-lg'
  }
})
</script>
