<template>
  <main class="h-full">
    <div class="w-full h-[calc(100vh-80px)]">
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
            <CustomInput
              v-bind="getFieldProps('name')"
              label="Name"
              placeholder="Enter item name"
            />
          </div>
          <div>
            <CustomSelect v-bind="getFieldProps('category')" :items="roomTypes" label="Category" />
          </div>
        </div>
        <CustomButton
          :name="'Manual Masking'"
          :type="'secondary'"
          :disabled="false"
          @on-click="onManualMask"
        />
      </section>
      <br />
    </div>

    <CustomFooter :name="'Add'" :type="'primary'" :disabled="false" @on-click="onAdd" />
  </main>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { useImages, useLoading, useModal } from '../../stores'
import { useFormValidation, validationRules } from '../../composables'
import Uploader from '../../components/Uploader.vue'
import HeaderName from '../../components/HeaderName.vue'
import CustomSelect from '../../components/forms/CustomSelect.vue'
import CustomInput from '../../components/forms/CustomInput.vue'
import CustomButton from '../../components/forms/CustomButton.vue'
import CustomFooter from '../../components/CustomFooter.vue'
import ManualMasking from '../../components/modals/ManualMasking/ManualMasking.vue'
import type { RoomType } from '@/types'
import { useRouter } from 'vue-router'

const props = withDefaults(
  defineProps<{
    imageSrc: string
    initialName?: string
    initialCategory?: RoomType
  }>(),
  {
    initialName: '',
    initialCategory: 'Living Room',
  },
)

const currentDataUrl = computed(() => images?.current?.dataUrl ?? '')

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'manualMask'): void
  (e: 'add', payload: { name: string; category: RoomType }): void
}>()

const roomTypes: RoomType[] = ['Living Room', 'Bedroom', 'Dining Room', 'Office', 'Kitchen']
const images = useImages()
const modal = useModal()
const loading = useLoading()
const router = useRouter()

// Form validation setup
const { getFieldProps, handleSubmit } = useFormValidation(
  {
    name: props.initialName,
    category: props.initialCategory,
  },
  {
    name: [
      validationRules.minLength(3, 'Name must be at least 3 characters'),
      validationRules.unique(
        () => images.list.map((item) => item.name || '').filter(Boolean),
        'This name already exists',
      ),
    ],
    category: validationRules.required('Category is required'),
  },
  {
    validateOnChange: true,
    validateOnBlur: true,
  },
)

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function onClose() {
  emit('close')
}
function onManualMask() {
  modal.open({
    title: 'Manual Masking',
    size: 'large',
    component: ManualMasking,
    props: {
      modelValue: { name: '', category: 'Living Room' },
      roomTypes: ['Living Room', 'Bedroom', 'Dining Room', 'Office', 'Kitchen'],
      onSave: () => {
        modal.close()
      },
      onCancel: () => modal.close(),
      'onUpdate:modelValue': () => {},
    },
  })
}
async function onAdd() {
  if (!images?.current?.file) {
    alert('please upload photo')
    return
  } else {
    return await handleSubmit(async (values) => {
      return await loading.withLoading(async () => {
        await new Promise((r) => setTimeout(r, 900))
        images.addFromFile(
          images.current.file,
          images.current.dataUrl,
          values.name.trim(),
          values.category as RoomType,
        )
        images.clearCurrent()
        router.push('./upload')
      }, 'Saving…')
    })
  }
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
