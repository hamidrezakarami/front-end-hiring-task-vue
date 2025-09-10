<template>
  <main class="min-h-dvh text-foreground">
    <div class="w-full">
      <HeaderName
        :header="'Mask Items'"
        :subHeader="'Select an object or brush on objects you want to redesign'"
      />
      <!-- Card -->
      <section class="relative">
        <div class="relative overflow-hidden rounded-[16px] ring-1 ring-black/10">
          <Uploader
            v-model="image.current"
            :uploadHandler="uploadHandler"
            accept=".png,.jpg,.jpeg"
            @remove="onRemove"
            @error="(e) => console.error(e)"
          />
        </div>

        <!-- فرم پایین تصویر -->
        <div class="mt-3 grid gap-3 sm:grid-cols-2">
          <!-- Name -->
          <label
            class="group relative flex items-center gap-2 rounded-xl border border-white/10 bg-page/40 px-3 py-2"
          >
            <span class="absolute -top-2 left-3 bg-card px-1 text-[11px] text-foreground/70"
              >Name</span
            >
            <svg
              viewBox="0 0 24 24"
              class="h-4 w-4 opacity-80"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 20h9" />
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M16.5 3.5a2.121 2.121 0 113 3L7 19l-4 1 1-4L16.5 3.5z"
              />
            </svg>
            <input
              v-model="name"
              type="text"
              class="w-full bg-transparent outline-none placeholder:text-foreground/50"
              placeholder="Image Item"
            />
          </label>

          <!-- Category -->
          <label
            class="relative flex items-center gap-2 rounded-xl border border-white/10 bg-page/40 px-3 py-2"
          >
            <span class="absolute -top-2 left-3 bg-card px-1 text-[11px] text-foreground/70"
              >Category</span
            >
            <svg
              viewBox="0 0 24 24"
              class="h-4 w-4 opacity-80"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M8 9l4-4 4 4M16 15l-4 4-4-4"
              />
            </svg>
            <select v-model="category" class="w-full bg-transparent outline-none">
              <option v-for="rt in roomTypes" :key="rt" :value="rt">{{ rt }}</option>
            </select>
          </label>
        </div>

        <!-- Manual Masking -->
        <div class="mt-4">
          <button
            class="inline-flex items-center gap-2 rounded-pill border border-brand-500/60 px-5 py-2 text-sm text-foreground hover:bg-brand-500/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            @click="onManualMask"
          >
            Manual Masking
          </button>
        </div>
      </section>
    </div>

    <!-- Bottom bar -->
    <div
      class="sticky bottom-0 mt-6 w-full bg-page/80 backdrop-blur supports-[backdrop-filter]:backdrop-blur-md border-t border-white/10"
    >
      <div class="mx-auto flex w-full max-w-4xl items-center justify-end px-4 lg:px-6 py-4">
        <button
          class="rounded-pill bg-brand-500 px-8 py-2 text-sm font-medium text-white hover:bg-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          @click="onAdd"
        >
          Add
        </button>
      </div>
    </div>
  </main>
</template>
<script setup lang="ts">
import { ref, computed } from 'vue'
import { useImages } from '../../stores'
import Uploader from '../../components/Uploader.vue'
import HeaderName from '../../components/HeaderName.vue'

type RoomType = 'Bedroom' | 'Living Room' | 'Dining Room' | 'Office' | 'Kitchen'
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

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'manualMask'): void
  (e: 'add', payload: { name: string; category: RoomType }): void
}>()

const name = ref(props.initialName)
const category = ref<RoomType>(props.initialCategory)
const roomTypes: RoomType[] = ['Bedroom', 'Living Room', 'Dining Room', 'Office', 'Kitchen']
const image = useImages()

function onClose() {
  emit('close')
}
function onManualMask() {
  emit('manualMask')
}
function onAdd() {
  emit('add', { name: name.value.trim(), category: category.value })
}

function onRemove() {
  console.log('removed')
}

async function uploadHandler(file: File) {
  return await loading.withLoading(async () => {
    await new Promise((r) => setTimeout(r, 900))
    // router.push('/mask-item')
    return URL.createObjectURL(file)
  }, 'Uploading…')
}
</script>
