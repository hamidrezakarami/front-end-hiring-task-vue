import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import type { Ref } from 'vue'

export interface CanvasDrawingOptions {
  tool?: Ref<string> | string
  size?: Ref<string | number> | string | number
  color?: Ref<string> | string
}

export function useCanvasDrawing(
  imgEl: Ref<HTMLImageElement | null>,
  canvasEl: Ref<HTMLCanvasElement | null>,
  dataUrl: Ref<string>,
  options: CanvasDrawingOptions = {}
) {
  const tool = typeof options.tool === 'string' ? ref(options.tool) : options.tool || ref('brush')
  const size = typeof options.size === 'string' || typeof options.size === 'number'
    ? ref(options.size) : options.size || ref('md')
  const color = typeof options.color === 'string' ? ref(options.color) : options.color || ref('#ffffff')

  let ctx: CanvasRenderingContext2D | null = null
  let drawing = false
  const ready = ref(false)
  const dpr = Math.max(1, window.devicePixelRatio || 1)

  const penPx = computed(() => {
    return typeof size.value === 'number' ? size.value : 2
  })

  function applyStyle() {
    if (!ctx) return
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = penPx.value * dpr
    ctx.strokeStyle = color.value
    ctx.globalCompositeOperation = tool.value === 'eraser' ? 'destination-out' : 'source-over'
  }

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

    if (snapshot) {
      const s = new Image()
      s.onload = () => ctx && ctx.drawImage(s, 0, 0, c.width, c.height)
      s.src = snapshot
    }
  }

  function getXY(e: PointerEvent) {
    const c = canvasEl.value
    if (!c) return { x: 0, y: 0 }

    const r = c.getBoundingClientRect()
    const sx = c.width / r.width
    const sy = c.height / r.height
    return { x: (e.clientX - r.left) * sx, y: (e.clientY - r.top) * sy }
  }

  function onDown(e: PointerEvent) {
    if (!ready.value || !ctx) return
    e.preventDefault()
    canvasEl.value?.setPointerCapture?.(e.pointerId)
    drawing = true
    const { x, y } = getXY(e)
    ctx.beginPath()
    ctx.moveTo(x, y)
  }

  function onMove(e: PointerEvent) {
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

  async function exportMerged(): Promise<string> {
    const bg = imgEl.value
    const fg = canvasEl.value
    if (!bg || !fg) throw new Error('Canvas or image not ready')

    const out = document.createElement('canvas')
    out.width = fg.width
    out.height = fg.height
    const octx = out.getContext('2d')
    if (!octx) throw new Error('Cannot get canvas context')

    const bgi = new Image()
    await new Promise((resolve) => {
      bgi.onload = resolve
      bgi.src = bg.currentSrc || bg.src
    })

    octx.drawImage(bgi, 0, 0, out.width, out.height)
    octx.drawImage(fg, 0, 0)
    return out.toDataURL('image/png')
  }

  async function exportMergedBlob(type = 'image/png', quality = 0.92): Promise<Blob> {
    const bg = imgEl.value
    const fg = canvasEl.value
    if (!bg || !fg) throw new Error('Canvas or image not ready')

    const out = document.createElement('canvas')
    out.width = fg.width
    out.height = fg.height
    const octx = out.getContext('2d')
    if (!octx) throw new Error('Cannot get canvas context')

    const bgi = new Image()
    await new Promise((resolve) => {
      bgi.onload = resolve
      bgi.src = bg.currentSrc || bg.src
    })

    octx.drawImage(bgi, 0, 0, out.width, out.height)
    octx.drawImage(fg, 0, 0)

    return new Promise((resolve) => out.toBlob(resolve as BlobCallback, type, quality))
  }

  function clearAll() {
    ctx?.clearRect(0, 0, canvasEl.value?.width || 0, canvasEl.value?.height || 0)
  }

  // Watch for changes
  watch(penPx, applyStyle)
  watch(tool, applyStyle)
  watch(color, applyStyle)
  watch(dataUrl, () => {
    ready.value = false
    if (imgEl.value?.complete) resizeCanvas()
  })

  onMounted(() => {
    if (imgEl.value?.complete) resizeCanvas()
    window.addEventListener('resize', resizeCanvas)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', resizeCanvas)
  })

  return {
    ready,
    resizeCanvas,
    onDown,
    onMove,
    onUp,
    exportMerged,
    exportMergedBlob,
    clearAll,
  }
}