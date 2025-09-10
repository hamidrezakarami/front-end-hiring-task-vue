import { ref, onBeforeUnmount, computed, watch, type Ref } from 'vue'

export type RoomType = 'Bedroom' | 'Living room' | 'Dining room' | 'Office' | 'Kitchen' // اگر لازم داری

export type UploadedFile = {
  type: 'image' | 'file'
  src: string // آدرس فایل آپلودشده (URL سرور)
  fileName: string
  previewSrc?: string // ObjectURL فقط برای نمایش
}

export type PreviewItem = {
  type: 'image' | 'file'
  file: File
  fileName: string
  previewSrc?: string
  error?: boolean
}

export type UseUploaderOptions = {
  type?: 'image' | 'file' // حالت غالب
  max?: number // حداکثر تعداد فایل
  multiple?: boolean
  accept?: string // ".png,.jpg,.jpeg,.pdf"
  maxSizeMB?: number // حداکثر حجم هر فایل
  uploadHandler: (file: File) => Promise<string> // باید URL فایل روی سرور برگرداند
  onChange?: (list: UploadedFile[]) => void
  onError?: (err: any) => void
  onAdd?: () => void
  onOpen?: () => void
  bindCurrent: Ref<string | null> | undefined
}

const defaultOpts: Required<Omit<UseUploaderOptions, 'uploadHandler'>> = {
  type: 'image',
  max: 2,
  multiple: true,
  accept: '.png,.jpg,.jpeg,.pdf,.zip,.rar',
  maxSizeMB: 20,
  bindCurrent: undefined,
  onChange: () => {},
  onError: () => {},
  onAdd: () => {},
  onOpen: () => {},
}

export function useUploader(opts: UseUploaderOptions) {
  if (!opts.uploadHandler) throw new Error('useUploader: uploadHandler is required')
  const options = { ...defaultOpts, ...opts }
  const inputRef = ref<HTMLInputElement | null>(null)
  const dragging = ref(false)
  const uploaded = ref<UploadedFile[]>([])
  const preview = ref<PreviewItem[]>([])

  const validImageTypes = ['image/jpeg', 'image/png', 'image/webp']

  function openPicker() {
    options.onOpen?.()
    inputRef.value?.click()
  }

  function parseAccept(): string[] {
    return options.accept.split(',').map((s) => s.trim().replace('.', '').toLowerCase())
  }

  function validate(files: File[]) {
    if (!files.length) return { ok: false, reason: 'EMPTY' }

    if (uploaded.value.length + files.length > options.max) {
      throw new Error(`فقط ${options.max} فایل قابل بارگذاری است.`)
    }

    const exts = parseAccept()
    for (const f of files) {
      const ext = f.name.split('.').pop()?.toLowerCase()
      if (!ext || !exts.includes(ext)) {
        throw new Error(`پسوند مجاز: ${exts.join(', ')}`)
      }
      const sizeMB = f.size / 1024 ** 2
      if (sizeMB > options.maxSizeMB) {
        throw new Error(`حجم هر فایل نباید بیش از ${options.maxSizeMB}MB باشد.`)
      }
    }
  }

  async function handleFiles(list: File[]) {
    try {
      options.onAdd?.()
      validate(list)

      // فقط تا سقف مجاز اضافه کن
      const room = options.max - uploaded.value.length
      const slice = list.slice(0, room)

      for (const file of slice) {
        const isImage = validImageTypes.includes(file.type)
        const objUrl = isImage ? URL.createObjectURL(file) : undefined

        // آیتم پیش‌نمایش
        const p: PreviewItem = {
          type: isImage ? 'image' : 'file',
          file,
          fileName: file.name,
          previewSrc: objUrl,
          error: false,
        }
        preview.value.push(p)

        try {
          // آپلود واقعی
          const remoteUrl = await options.uploadHandler(file)

          // انتقال از preview به uploaded
          uploaded.value.push({
            type: p.type,
            src: remoteUrl,
            fileName: p.fileName,
            previewSrc: p.previewSrc,
          })
          // حذف از لیست preview
          preview.value = preview.value.filter((x) => x !== p)

          // اعلام تغییر
          options.onChange?.(uploaded.value)
        } catch (e) {
          p.error = true
          options.onError?.(e)
        }
      }
    } catch (e) {
      options.onError?.(e)
    } finally {
      if (inputRef.value) inputRef.value.value = ''
    }
  }

  async function retry(item: PreviewItem) {
    try {
      item.error = false
      const url = await options.uploadHandler(item.file)
      uploaded.value.push({
        type: item.type,
        src: url,
        fileName: item.fileName,
        previewSrc: item.previewSrc,
      })
      preview.value = preview.value.filter((x) => x !== item)
      options.onChange?.(uploaded.value)
    } catch (e) {
      item.error = true
      options.onError?.(e)
    }
  }

  function remove(item: UploadedFile | PreviewItem) {
    // اگر در آپلودشده‌هاست
    const i = uploaded.value.findIndex(
      (u) => u.previewSrc && u.previewSrc === (item as any).previewSrc,
    )
    if (i >= 0) {
      const u = uploaded.value[i]
      if (u.previewSrc) URL.revokeObjectURL(u.previewSrc)
      uploaded.value.splice(i, 1)
      options.onChange?.(uploaded.value)
      return
    }
    // اگر در پیش‌نمایش است
    const j = preview.value.findIndex(
      (p) => p.previewSrc && p.previewSrc === (item as any).previewSrc,
    )
    if (j >= 0) {
      const p = preview.value[j]
      if (p.previewSrc) URL.revokeObjectURL(p.previewSrc)
      preview.value.splice(j, 1)
      if (inputRef.value) inputRef.value.value = ''
    }
  }

  function clearAll() {
    uploaded.value.forEach((u) => u.previewSrc && URL.revokeObjectURL(u.previewSrc))
    preview.value.forEach((p) => p.previewSrc && URL.revokeObjectURL(p.previewSrc))
    uploaded.value = []
    preview.value = []
    if (inputRef.value) inputRef.value.value = ''
  }

  function onChange(e: Event) {
    const list = Array.from((e.target as HTMLInputElement).files ?? [])
    handleFiles(list)
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    dragging.value = false
    const list = Array.from(e.dataTransfer?.files ?? [])
    handleFiles(list)
  }
  const current = computed(() => uploaded.value[0] ?? preview.value[0] ?? null)
  const currentImage = computed<string | undefined>(
    () => (current.value?.previewSrc ?? (current.value as any)?.src) as string | undefined,
  )

  // اگر کاربر bindCurrent داده، هر تغییر را sync کن
  if (options.bindCurrent) {
    watch(
      currentImage,
      (val) => {
        options.bindCurrent!.value = val ?? null
      },
      { immediate: true },
    )
  }

  // onBeforeUnmount(() => clearAll())

  return {
    // state
    inputRef,
    dragging,
    uploaded,
    preview,
    // derived
    current,
    currentImage,
    // actions
    openPicker,
    onChange,
    onDrop,
    retry,
    remove,
    clearAll,
  }
}
