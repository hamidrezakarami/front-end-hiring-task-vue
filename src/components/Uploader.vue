<!-- eslint-disable vue/multi-word-component-names -->
<!-- src/components/uploader/Uploader.vue -->
<template>
  <div class="grid place-items-center w-full h-full">
    <div
      class="relative w-full h-full rounded-2xl shadow-card overflow-hidden transition"
      :class="
        hasImage
          ? ''
          : [
              'bg-card',
              'px-1.5',
              'py-3',
              'flex',
              'flex-col',
              'items-center',
              'justify-center',
              'gap-5',
            ]
      "
      @dragover.prevent="!hasImage && (dragging = true)"
      @dragleave="dragging = false"
      @drop="!hasImage && onDrop"
    >
      <template v-if="!hasImage">
        <p class="text-[20px] font-roboto text-brand-200">Drag or Select Your Photo</p>
        <button
          class="inline-flex items-center justify-center gap-1 rounded-pill px-6 py-2 text-sm font-medium bg-brand-500 hover:bg-brand-600 text-gray-100 text-[15px] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          :disabled="disabled"
          @click="openPicker"
        >
          <img class="w-6 h-6" src="@/assets/icons/upload.svg" alt="upload" />
          upload
        </button>

        <input
          ref="inputRef"
          type="file"
          :accept="accept"
          class="hidden"
          :disabled="disabled"
          @change="onChange"
        />

        <div
          v-if="dragging"
          class="pointer-events-none absolute inset-0 rounded-2xl outline outline-2 outline-brand-400/80"
        ></div>
      </template>
      <template v-else>
        <Image :src="displaySrc!" @remove="onRemoveClick" />
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Image from './Image.vue'
import { useUploader } from '../stores'
import { watchEffect } from 'vue'

const props = withDefaults(
  defineProps<{
    modelValue?: string | null
    accept?: string
    maxSizeMB?: number
    uploadHandler: (file: File) => Promise<string>
    disabled?: boolean
  }>(),
  {
    modelValue: null,
    accept: '.png,.jpg,.jpeg',
    maxSizeMB: 10,
    disabled: false,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | null): void
  (e: 'remove'): void
  (e: 'error', err: Error): void
  (e: 'upload-start'): void
  (e: 'upload-success', value: string): void
}>()

const {
  inputRef,
  dragging,
  openPicker,
  onChange,
  onDrop,
  clearAll,
  currentImage, // ← از useUploader می‌گیریم
} = useUploader({
  max: 1,
  multiple: false,
  accept: props.accept,
  maxSizeMB: props.maxSizeMB,
  uploadHandler: async (file) => {
    emit('upload-start')
    const url = await props.uploadHandler(file)
    emit('upload-success', url)
    return url
  },
  onError: (err) => emit('error', err),
})

// نمایش: اگر والد مقدار داده باشد اولویت با آن است، وگرنه currentImage داخلی
const displaySrc = computed(() => props.modelValue ?? currentImage.value ?? undefined)
const hasImage = computed(() => !!displaySrc.value)

// آپلود داخلی موفق شد → مقدار نهایی را به والد بده و state داخلی را سبک نگه‌دار
// (وقتی uploadHandler resolve شد، useUploader خودش currentImage را به‌روز می‌کند)
watchEffect(() => {
  if (!props.modelValue && currentImage.value) {
    emit('update:modelValue', currentImage.value)

    clearAll() // چون والد کنترل می‌کند
  }
})

function onRemoveClick() {
  emit('update:modelValue', null)
  emit('remove')
  clearAll()
}
</script>
