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

<script setup lang="ts">
import { ref, toRef } from 'vue'
import { useCanvasDrawing } from '@/composables'

const props = defineProps({
  dataUrl: { type: String, required: true },
  tool: { type: String, default: 'brush' },
  size: { type: [String, Number], default: 'md' },
  color: { type: String, default: '#ffffff' },
})

const imgEl = ref<HTMLImageElement | null>(null)
const canvasEl = ref<HTMLCanvasElement | null>(null)

const {
  ready,
  resizeCanvas,
  onDown,
  onMove,
  onUp,
  exportMerged,
  exportMergedBlob,
  clearAll
} = useCanvasDrawing(
  imgEl,
  canvasEl,
  toRef(props, 'dataUrl'),
  {
    tool: toRef(props, 'tool'),
    size: toRef(props, 'size'),
    color: toRef(props, 'color')
  }
)

defineExpose({ exportMerged, exportMergedBlob, clearAll })
</script>
