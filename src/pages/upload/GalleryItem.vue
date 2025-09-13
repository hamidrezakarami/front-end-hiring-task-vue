<template>
  <div
    class="flex items-start justify-between gap-4 p-3 rounded-xl bg-[#1e1f24] border border-gray-700/70 hover:border-gray-500 transition"
  >
    <!-- تصویر -->
    <div class="flex items-start gap-4">
      <img :src="item.dataUrl" alt="" class="w-[90px] h-[90px] rounded-lg object-cover" />

      <!-- متن -->
      <div class="min-w-0">
        <div class="text-gray-100 font-bold text-[15px]">
          {{ item.name || '-' }}
        </div>
        <div class="mt-0.5 text-[12px]">
          <div>
            <span class="font-medium text-gray-600">Size:</span>
            <span class="text-gray-600">{{ sizeText }}</span>
          </div>
          <div>
            <span class="font-medium text-gray-600">Dimension:</span>
            <span class="text-gray-600">{{ dimText }}</span>
          </div>
          <div>
            <span class="font-medium text-gray-600">Ratio:</span>
            <span class="text-gray-600">{{ ratioText }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- اکشن‌ها -->
    <div class="flex items-center gap-2 shrink-0">
      <button
        class="p-2 rounded-md border border-gray-600 text-gray-200 hover:bg-gray-700/60 transition focus:outline-none focus:ring-2 focus:ring-indigo-400"
        title="Edit"
        @click="$emit('edit', item)"
      >
        <Pencil class="w-4 h-4" />
      </button>
      <button
        class="p-2 rounded-md border border-gray-600 text-gray-200 hover:bg-gray-700/60 transition focus:outline-none focus:ring-2 focus:ring-rose-400"
        title="Delete"
        @click="$emit('delete', item)"
      >
        <Trash2 class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { Pencil, Trash2 } from 'lucide-vue-next'

type ImageItem = {
  id?: string
  file: File | null
  dataUrl?: string | null
  name?: string | null
}

const props = defineProps<{ item: ImageItem }>()
defineEmits<{
  edit: [ImageItem]
  delete: [ImageItem]
}>()

const previewSrc = ref<string>('')
let tempUrl: string | null = null

function ensurePreview() {
  if (props.item?.dataUrl) {
    previewSrc.value = props.item.dataUrl
    revokeTemp()
    return
  }
  if (props.item?.file) {
    revokeTemp()
    tempUrl = URL.createObjectURL(props.item.file)
    previewSrc.value = tempUrl
  } else {
    previewSrc.value = ''
    revokeTemp()
  }
}
function revokeTemp() {
  if (tempUrl) {
    URL.revokeObjectURL(tempUrl)
    tempUrl = null
  }
}

const sizeText = computed(() =>
  props.item?.file ? `${Math.round(props.item.file.size / 1024)}KB` : '—',
)

const w = ref<number | null>(null)
const h = ref<number | null>(null)

async function readDims() {
  w.value = h.value = null
  const f = props.item?.file
  const du = props.item?.dataUrl || previewSrc.value
  try {
    if (f && 'createImageBitmap' in window) {
      const bmp = await createImageBitmap(f)
      w.value = bmp.width
      h.value = bmp.height
      bmp.close?.()
      return
    }
    if (du) {
      await new Promise<void>((resolve, reject) => {
        const img = new Image()
        img.onload = () => {
          w.value = img.naturalWidth
          h.value = img.naturalHeight
          resolve()
        }
        img.onerror = reject
        img.src = du
      })
    }
  } catch (e) {
    console.error('readDims failed', e)
  }
}

const dimText = computed(() => (w.value && h.value ? `${w.value} x ${h.value}` : '—'))

const ratioText = computed(() => {
  if (!w.value || !h.value) return '—'
  const g = gcd(w.value, h.value)
  return `${Math.round(w.value / g)}:${Math.round(h.value / g)}`
})

function gcd(a: number, b: number): number {
  while (b) [a, b] = [b, a % b]
  return a || 1
}

watch(
  () => [props.item?.file, props.item?.dataUrl],
  async () => {
    ensurePreview()
    await readDims()
  },
  { immediate: true },
)

onBeforeUnmount(() => revokeTemp())
</script>
