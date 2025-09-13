<template>
  <main class="h-full">
    <div class="w-full h-[calc(100vh-80px)] overflow-auto">
      <HeaderName
        :header="'Mask Items'"
        :subHeader="'Select an object or brush on objects you want to redesign'"
      />
      <!-- Card -->
      <section class="flex flex-col gap-2">
        <div class="h-[calc(100vh-330px)] min-h-52">
          <Uploader
            v-model="currentDataUrl"
            :uploadHandler="uploadHandler"
            accept=".png,.jpg,.jpeg"
            @remove="onRemove"
            @error="(e) => console.error(e)"
          />
        </div>
        <div class="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <CustomInput v-model="name" label="Name" :validate="validateName" />
          </div>
          <div>
            <CustomSelect v-model="category" :items="roomTypes" label="Category" />
          </div>
        </div>
        <CustomButton :name="'Manual Masking'" :type="'secondary'" @on-click="onManualMask" />
      </section>
    </div>

    <CustomFooter :name="'Add'" @on-click="onAdd" />
  </main>
</template>
<script setup lang="ts">
import { ref, computed } from 'vue'
import { useImages, useLoading, useModal } from '../../stores'
import Uploader from '../../components/Uploader.vue'
import HeaderName from '../../components/HeaderName.vue'
import CustomSelect from '../../components/forms/CustomSelect.vue'
import CustomInput from '../../components/forms/CustomInput.vue'
import CustomButton from '../../components/forms/CustomButton.vue'
import CustomFooter from '../../components/CustomFooter.vue'
import ManualMasking from '../../components/modals/ManualMasking/ManualMasking.vue'
import RoomType from '@/types'
import { useRouter } from 'vue-router'

const internalCurrent = computed(() => uploaded.value[0] ?? preview.value[0] ?? null)
const internalSrc = computed(
  () => (internalCurrent.value?.previewSrc ?? internalCurrent.value?.src) as string | undefined,
)

const props = withDefaults(
  defineProps<{
    imageSrc: string
    initialName?: string
    initialCategory?: RoomType
  }>(),
  {
    initialName: 'Image Item',
    initialCategory: 'Living Room',
  },
)

const currentDataUrl = computed(() => images?.current?.dataUrl ?? '')

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'manualMask'): void
  (e: 'add', payload: { name: string; category: RoomType }): void
}>()

const name = ref(props.initialName)
const category = ref<RoomType>(props.initialCategory)
const roomTypes: RoomType[] = ['Bedroom', 'Living Room', 'Dining Room', 'Office', 'Kitchen']
const images = useImages()
const modal = useModal()
const loading = useLoading()
const validateName = (v: string) => v.trim().length >= 3
const router = useRouter()

function onClose() {
  emit('close')
}
function onManualMask() {
  modal.open({
    title: 'Manual Masking',
    size: 'large',
    component: ManualMasking,
    props: {
      modelValue: { name: 'Image Item', category: 'Living Room' },
      roomTypes: ['Living Room', 'Bedroom', 'Kitchen', 'Bathroom'],
      onSave: (v: { name: string; category: string }) => {
        modal.close()
      },
      onCancel: () => modal.close(),
      'onUpdate:modelValue': (v: any) => {},
    },
  })
}
async function onAdd() {
  return await loading.withLoading(async () => {
    await new Promise((r) => setTimeout(r, 900))
    images.addFromFile(images.current.file, name.value.trim(), category.value)
    images.clearCurrent()
    router.push('./upload')
    return URL.createObjectURL(file)
  }, 'Saving…')
}

function onRemove() {
  images.clearCurrent()
}

async function uploadHandler(file: File) {
  return await loading.withLoading(async () => {
    await new Promise((r) => setTimeout(r, 900))
    images.setCurrentFile(file)
    return URL.createObjectURL(file)
  }, 'Uploading…')
}
</script>
