<template>
  <div class="contents select-none h-full w-full">
    <img
      ref="imgEl"
      :src="dataUrl"
      class="block w-full h-auto pointer-events-none"
      @load="resizeCanvas"
    />
    <canvas
      ref="canvasEl"
      class="absolute w-auto h-auto cursor-crosshair p-0 m-0"
      :class="{ 'pointer-events-none opacity-60': !ready }"
      @pointerdown="onDown"
      @pointermove="onMove"
      @pointerup="onUp"
      @pointercancel="onUp"
      @pointerleave="onUp"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  dataUrl: { type: String, required: true },
  tool: { type: String, default: 'brush' },
  size: { type: [String, Number], default: 'md' },
  color: { type: String, default: '#ffffff' },
})

const imgEl = ref(null)
const canvasEl = ref(null)
let ctx = null
let drawing = false
const ready = ref(false)
const dpr = Math.max(1, window.devicePixelRatio || 1)

const penPx = computed(() => {
  return typeof props.size === 'number' ? props.size : 2
})

watch(
  () => props.dataUrl,
  () => {
    ready.value = false
    if (imgEl.value?.complete) resizeCanvas()
  },
)

// اعمال استایل قلم/پاک‌کن
function applyStyle() {
  if (!ctx) return
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.lineWidth = penPx.value * dpr
  ctx.strokeStyle = props.color
  ctx.globalCompositeOperation = props.tool === 'eraser' ? 'destination-out' : 'source-over'
}
watch(penPx, applyStyle)
watch(() => props.tool, applyStyle)
watch(() => props.color, applyStyle)

// اندازه‌دهی بوم مطابق اندازه‌ی رندر شده‌ی <img>
function resizeCanvas() {
  const c = canvasEl.value
  const img = imgEl.value
  if (!c || !img) return

  const rect = img.getBoundingClientRect()
  const snapshot = c.width && c.height ? c.toDataURL() : null

  c.width = Math.round(rect.width * dpr)
  c.height = Math.round(rect.height * dpr)
  c.style.width = rect.width + 'px'
  c.style.height = rect.height + 'px'

  ctx = c.getContext('2d')
  applyStyle()
  ready.value = true

  // نقاشی قبلی را بعد از تغییر اندازه برگردان
  if (snapshot) {
    const s = new Image()
    s.onload = () => ctx && ctx.drawImage(s, 0, 0, c.width, c.height)
    s.src = snapshot
  }
}

onMounted(() => {
  if (imgEl.value?.complete) resizeCanvas() // اگر تصویر از cache لود شده
  window.addEventListener('resize', resizeCanvas)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeCanvas)
})

// تبدیل مختصات pointer به مختصات بوم
function getXY(e) {
  const c = canvasEl.value
  const r = c.getBoundingClientRect()
  const sx = c.width / r.width
  const sy = c.height / r.height
  return { x: (e.clientX - r.left) * sx, y: (e.clientY - r.top) * sy }
}

// رویدادهای رسم
function onDown(e) {
  if (!ready.value || !ctx) return
  e.preventDefault()
  canvasEl.value.setPointerCapture?.(e.pointerId)
  drawing = true
  const { x, y } = getXY(e)
  ctx.beginPath()
  ctx.moveTo(x, y)
}
function onMove(e) {
  if (!drawing || !ctx) return
  const { x, y } = getXY(e)
  ctx.lineTo(x, y)
  ctx.stroke()
}
function onUp() {
  if (!drawing || !ctx) return
  drawing = false
  ctx.closePath()
}

// خروجی نهایی (تصویر + نقاشی)
async function exportMerged() {
  const bg = imgEl.value
  const fg = canvasEl.value
  const out = document.createElement('canvas')
  out.width = fg.width
  out.height = fg.height
  const octx = out.getContext('2d')

  // draw base image
  const bgi = new Image()
  await new Promise((res) => {
    bgi.onload = res
    bgi.src = bg.currentSrc || bg.src
  })
  octx.drawImage(bgi, 0, 0, out.width, out.height)
  // draw strokes
  octx.drawImage(fg, 0, 0)
  return out.toDataURL('image/png')
}

// پاک کردن همه‌ی نقاشی‌ها
function clearAll() {
  ctx?.clearRect(0, 0, canvasEl.value.width, canvasEl.value.height)
}

// همین پایینِ فایل و کنار exportMerged/clearAll اضافه کن

async function exportMergedBlob(type = 'image/png', quality = 0.92) {
  // همون ترکیب exportMerged ولی خروجی به‌صورت Blob
  const bg = imgEl.value
  const fg = canvasEl.value
  const out = document.createElement('canvas')
  out.width = fg.width
  out.height = fg.height
  const octx = out.getContext('2d')

  const bgi = new Image()
  await new Promise((res) => {
    bgi.onload = res
    bgi.src = bg.currentSrc || bg.src
  })
  octx.drawImage(bgi, 0, 0, out.width, out.height)
  octx.drawImage(fg, 0, 0)

  const blob = await new Promise((resolve) => out.toBlob(resolve, type, quality))
  return blob // Blob برمی‌گردانیم
}

defineExpose({ exportMerged, exportMergedBlob, clearAll })
</script>
