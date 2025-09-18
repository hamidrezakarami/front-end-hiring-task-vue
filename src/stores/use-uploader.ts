import { ref, computed, watch, type Ref } from 'vue'
import { useFileProcessing } from '@/composables'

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
  errorMessage?: string
}

export type UseUploaderOptions = {
  type?: 'image' | 'file' // حالت غالب
  max?: number // حداکثر تعداد فایل
  multiple?: boolean
  accept?: string // ".png,.jpg,.jpeg,.pdf"
  maxSizeMB?: number // حداکثر حجم هر فایل
  uploadHandler: (file: File) => Promise<string> // باید URL فایل روی سرور برگرداند
  onChange?: (list: UploadedFile[]) => void
  onError?: (err: Error) => void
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

  // Use the file processing composable for validation and processing
  const acceptedExtensions = options.accept.split(',').map(ext => ext.trim().replace('.', ''))
  const acceptedMimeTypes = options.type === 'image'
    ? ['image/jpeg', 'image/png', 'image/webp']
    : ['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'application/zip', 'application/x-rar-compressed']

  const fileProcessor = useFileProcessing({
    maxSizeMB: options.maxSizeMB,
    acceptedExtensions,
    acceptedMimeTypes
  })

  function openPicker() {
    options.onOpen?.()
    inputRef.value?.click()
  }

  function validateFiles(files: File[]) {
    if (!files.length) return { ok: false, reason: 'EMPTY' }

    if (uploaded.value.length + files.length > options.max) {
      throw new Error(`فقط ${options.max} فایل قابل بارگذاری است.`)
    }

    const { valid, invalid } = fileProcessor.validateFiles(files)

    if (invalid.length > 0) {
      throw new Error(invalid[0].error)
    }

    return { ok: true, validFiles: valid }
  }

  async function handleFiles(list: File[]) {
    try {
      options.onAdd?.()
      const validation = validateFiles(list)

      if (!validation.ok) return

      // فقط تا سقف مجاز اضافه کن
      const room = options.max - uploaded.value.length
      const slice = list.slice(0, room)

      // Process files using the composable
      const processedFiles = await fileProcessor.processFiles(slice)

      for (const processedFile of processedFiles) {
        if (!processedFile.isValid) {
          const p: PreviewItem = {
            type: fileProcessor.isImageFile(processedFile.file) ? 'image' : 'file',
            file: processedFile.file,
            fileName: processedFile.name,
            previewSrc: processedFile.dataUrl || undefined,
            error: true,
            errorMessage: processedFile.error
          }
          preview.value.push(p)
          options.onError?.(new Error(processedFile.error))
          continue
        }

        // آیتم پیش‌نمایش
        const p: PreviewItem = {
          type: fileProcessor.isImageFile(processedFile.file) ? 'image' : 'file',
          file: processedFile.file,
          fileName: processedFile.name,
          previewSrc: processedFile.dataUrl,
          error: false,
        }
        preview.value.push(p)

        try {
          // آپلود واقعی
          const remoteUrl = await options.uploadHandler(processedFile.file)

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
          p.errorMessage = e instanceof Error ? e.message : 'Upload failed'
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
      item.errorMessage = undefined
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
      item.errorMessage = e instanceof Error ? e.message : 'Upload failed'
      options.onError?.(e)
    }
  }

  function remove(item: UploadedFile | PreviewItem) {
    // اگر در آپلودشده‌هاست
    const i = uploaded.value.findIndex(
      (u) => u.previewSrc && u.previewSrc === (item as UploadedFile).previewSrc,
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
      (p) => p.previewSrc && p.previewSrc === (item as PreviewItem).previewSrc,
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
    () => (current.value?.previewSrc ?? (current.value as UploadedFile)?.src) as string | undefined,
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
