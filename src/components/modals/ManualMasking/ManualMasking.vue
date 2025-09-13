<template>
  <main class="h-full flex flex-col w-full gap-3">
    <dev class="flex h-full max-w-[814px] w-full max-h-[calc(100vh-400px)] bg-gray-850 rounded-2xl">
      <ImageDraw
        :dataUrl="currentDataUrl"
        :tool="choice"
        :size="sizeMap[choice2]"
        color="#ffffff"
        ref="painterRef"
      />
    </dev>
    <dev class="h-[72px] w-full bg-gray-850 rounded-full p-4 flex justify-between">
      <CircleIconRadio v-model="choice" :items="options" />
      <CircleIconRadio v-model="choice2" :items="options2" />
    </dev>
    <div class="flex flex-row-reverse w-full">
      <CustomButton name="Save" @on-click="onSave" />
    </div>
  </main>
</template>

<script setup lang="ts">
import CircleIconRadio from './CircleIconRadio.vue'
import ImageDraw from './ImageDraw.vue'
import CustomButton from '../../forms/CustomButton.vue'
import { ref, computed } from 'vue'
import { Brush, Eraser } from 'lucide-vue-next'
import { useImages, useModal } from '../../../stores'

const choice = ref('brush')
const choice2 = ref('mini')
const options = [
  { value: 'brush', icon: Brush },
  { value: 'eraser', icon: Eraser },
]
const options2 = [
  { value: 'mini', size: 'mini' },
  { value: 'sm', size: 'sm' },
  { value: 'md', size: 'md' },
  { value: 'lg', size: 'lg' },
]
const images = useImages()
const modal = useModal()
const painterRef = ref(null)
const sizeMap = { mini: 2, sm: 4, md: 8, lg: 14 }

const currentDataUrl = computed(() => images?.current?.dataUrl ?? '')

async function onSave() {
  const data = await painterRef.value.exportMerged()
  images.updateCurrentFileDataUrl(data)
  modal.close()
}
</script>
