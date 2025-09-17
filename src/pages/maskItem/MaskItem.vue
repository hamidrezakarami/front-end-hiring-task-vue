<template>
  <main class="h-full">
    <div class="w-full h-[calc(100vh-80px)] overflow-auto">
      <HeaderName
        :header="'Mask Items'"
        :subHeader="'Select an object or brush on objects you want to redesign'"
      />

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
import { ref, computed, type ComputedRef } from 'vue'
import { useImages, useLoading, useModal } from '../../stores'
import Uploader from '../../components/Uploader.vue'
import HeaderName from '../../components/HeaderName.vue'
import CustomSelect from '../../components/forms/CustomSelect.vue'
import CustomInput from '../../components/forms/CustomInput.vue'
import CustomButton from '../../components/forms/CustomButton.vue'
import CustomFooter from '../../components/CustomFooter.vue'
import ManualMasking from '../../components/modals/ManualMasking/ManualMasking.vue'
import type { RoomType, ImageEntry, ManualMaskingModel } from '@/types'
import { useRouter } from 'vue-router'

const props = withDefaults(
  defineProps<{
    imageSrc: string
    initialName?: string
    initialCategory?: RoomType
  }>(),
  { initialName: 'Image Item', initialCategory: 'Living Room' },
)

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'manualMask'): void
  (e: 'add', payload: { name: string; category: RoomType }): void
}>()

/** ---------------- Stores ---------------- */
const images = useImages()
const modal = useModal()
const loading = useLoading()
const router = useRouter()

/** ---------------- Local State ---------------- */
const name = ref<string>(props.initialName)
const category = ref<RoomType>(props.initialCategory)

const roomTypes = [
  'Bedroom',
  'Living Room',
  'Dining Room',
  'Office',
  'Kitchen',
] satisfies ReadonlyArray<RoomType>

const uploaded = ref<ImageEntry[]>([])
const preview = ref<ImageEntry[]>([])

const internalCurrent: ComputedRef<ImageEntry | null> = computed(
  () => uploaded.value[0] ?? preview.value[0] ?? null,
)

const internalSrc: ComputedRef<string | undefined> = computed(
  () => internalCurrent.value?.previewSrc ?? internalCurrent.value?.src,
)

const currentDataUrl = computed<string>(() => images?.current?.dataUrl ?? '')

/** ---------------- Validators ---------------- */
const validateName = (v: string): boolean => {
  const val = v.trim()
  const isDuplicate = images.list.some(
    (item) => item.name.trim().toLowerCase() === val.toLowerCase(),
  )
  return val.length >= 3 && !isDuplicate
}

interface ManualMaskingProps {
  modelValue: ManualMaskingModel
  roomTypes: ReadonlyArray<RoomType>
  onSave: (v: ManualMaskingModel) => void
  onCancel: () => void
  'onUpdate:modelValue': (v: ManualMaskingModel) => void
}

function onClose(): void {
  emit('close')
}

function onManualMask(): void {
  const mProps: ManualMaskingProps = {
    modelValue: { name: name.value, category: category.value },
    roomTypes,
    onSave: (v) => {
      name.value = v.name
      category.value = v.category
      modal.close()
      emit('manualMask')
    },
    onCancel: () => modal.close(),
    'onUpdate:modelValue': (v) => {
      name.value = v.name
      category.value = v.category
    },
  }

  modal.open({
    title: 'Manual Masking',
    size: 'large',
    component: ManualMasking,
    props: mProps,
  })
}

async function onAdd(): Promise<void> {
  await loading.withLoading(async () => {
    await new Promise((r) => setTimeout(r, 900))
    const file = images.current?.file
    if (file) {
      images.addFromFile(file, name.value.trim(), category.value)
    }
    images.clearCurrent()
    emit('add', { name: name.value.trim(), category: category.value })
    router.push('./upload')
  }, 'Saving…')
}

function onRemove(): void {
  images.clearCurrent()
}

async function uploadHandler(file: File): Promise<string> {
  return await loading.withLoading(async () => {
    await new Promise((r) => setTimeout(r, 900))
    images.setCurrentFile(file)
    return URL.createObjectURL(file)
  }, 'Uploading…')
}
</script>
