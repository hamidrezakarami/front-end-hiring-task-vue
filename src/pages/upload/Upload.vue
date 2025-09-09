<template>
  <main class="min-h-dvh flex flex-col items-center justify-center bg-page text-foreground p-6">
    <section class="flex flex-col w-full h-full gap-2 max-w-[620px] rounded-[22px] px-6 py-5">
      <h1 class="text-[24px] font-roboto">Upload Photo</h1>
      <div class="grid place-items-center">
        <div
          class="flex flex-col justify-center items-center w-full h-[calc(100vh-318px)] rounded-2xl gap-5 bg-card shadow-card px-1.5 py-3"
          @dragover.prevent="dragging = true"
          @dragleave="dragging = false"
          @drop="onDrop"
        >
          <p class="text-[20px] font-roboto col-brand-200">Drag or Select Your Photo</p>

          <button
            class="inline-flex items-center justify-center gap-1 rounded-pill px-6 py-2 text-sm font-medium bg-brand-500 hover:bg-brand-600 text-gray-100 text-[15px] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            @click="onDrop"
          >
            <img class="w-6 h-6" src="@/assets/icons/upload.svg" alt="upload" />
            upload
          </button>

          <input
            ref="input"
            type="file"
            accept="image/*"
            class="hidden"
            multiple
            @change="onChange"
          />
        </div>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Upload as UploadIcon } from 'lucide-vue-next'
import { useLoading } from '../../stores/use-loading'
export default {

const dragging = ref(false)
const input = ref<HTMLInputElement | null>(null)
const loading = useLoading()


async function onDrop(e: DragEvent) {
  e.preventDefault()
  await loading.withLoading(async () => {
    await new Promise((r) => setTimeout(r, 2000))
    this.$route.push('/list')
  }, 'Processing…')
  dragging.value = false
  const files = Array.from(e.dataTransfer?.files ?? [])
  // TODO: اینجا هندل افزودن فایل‌ها
}

function onChange(e: Event) {
  const files = Array.from((e.target as HTMLInputElement).files ?? [])
  // TODO: اینجا هندل افزودن فایل‌ها
}
}
</script>
