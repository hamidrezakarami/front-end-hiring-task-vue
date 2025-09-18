<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <main class="min-h-dvh flex flex-col items-center justify-center text-foreground">
    <section class="flex flex-col w-full h-full rounded-[22px] py-5">
      <HeaderName :header="'Upload Photo'" />
      <div
        :class="{
          'h-[calc(100vh-318px)]': !images.list.length,
          'h-[calc(100vh-518px)]': images.list.length,
        }"
      >
        <Uploader
          v-model="imageUrl"
          :uploadHandler="uploadHandler"
          accept=".png,.jpg,.jpeg"
          @remove="onRemove"
          @error="(e) => console.error(e)"
        />
      </div>
    </section>
    <ImageGalleryList v-if="images.list.length" />
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Uploader from '../../components/Uploader.vue'
import ImageGalleryList from './ImageGalleryList.vue'
import HeaderName from '../../components/HeaderName.vue'
import { useLoading, useImages } from '../../stores'
import { useRouter } from 'vue-router'

const loading = useLoading()
const imageUrl = ref<string | null>(null)
const router = useRouter()
const images = useImages()

async function uploadHandler(file: File) {
  return await loading.withLoading(async () => {
    await new Promise((r) => setTimeout(r, 2000))
    images.setCurrentFile(file)
    router.push('/mask-item')
    return URL.createObjectURL(file)
  }, 'Uploading…')
}

function onRemove() {
  images.clearCurrent()
}
</script>
