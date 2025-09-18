import { ref, computed } from 'vue'

export interface FileValidationOptions {
  maxSizeMB?: number
  acceptedExtensions?: string[]
  acceptedMimeTypes?: string[]
}

export interface ProcessedFile {
  id: string
  file: File
  dataUrl: string
  name: string
  size: number
  type: string
  isValid: boolean
  error?: string
}

export function uid(): string {
  return crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)
}

export async function fileToDataUrl(file: File): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export function useFileProcessing(options: FileValidationOptions = {}) {
  const {
    maxSizeMB = 10,
    acceptedExtensions = ['png', 'jpg', 'jpeg', 'webp'],
    acceptedMimeTypes = ['image/jpeg', 'image/png', 'image/webp']
  } = options

  const processing = ref(false)
  const errors = ref<string[]>([])

  const validImageTypes = computed(() => acceptedMimeTypes)
  const validExtensions = computed(() => acceptedExtensions.map(ext => ext.toLowerCase()))

  function validateFile(file: File): { isValid: boolean; error?: string } {
    const ext = file.name.split('.').pop()?.toLowerCase()

    if (!ext || !validExtensions.value.includes(ext)) {
      return {
        isValid: false,
        error: `Invalid file extension. Allowed: ${validExtensions.value.join(', ')}`
      }
    }

    if (!validImageTypes.value.includes(file.type)) {
      return {
        isValid: false,
        error: `Invalid file type. Allowed: ${validImageTypes.value.join(', ')}`
      }
    }

    const sizeMB = file.size / (1024 * 1024)
    if (sizeMB > maxSizeMB) {
      return {
        isValid: false,
        error: `File too large. Maximum size: ${maxSizeMB}MB`
      }
    }

    return { isValid: true }
  }

  function validateFiles(files: File[]): { valid: File[]; invalid: Array<{ file: File; error: string }> } {
    const valid: File[] = []
    const invalid: Array<{ file: File; error: string }> = []

    files.forEach(file => {
      const validation = validateFile(file)
      if (validation.isValid) {
        valid.push(file)
      } else {
        invalid.push({ file, error: validation.error || 'Invalid file' })
      }
    })

    return { valid, invalid }
  }

  async function processFile(file: File): Promise<ProcessedFile> {
    const validation = validateFile(file)
    const id = uid()

    if (!validation.isValid) {
      return {
        id,
        file,
        dataUrl: '',
        name: file.name,
        size: file.size,
        type: file.type,
        isValid: false,
        error: validation.error
      }
    }

    try {
      const dataUrl = await fileToDataUrl(file)
      return {
        id,
        file,
        dataUrl,
        name: file.name,
        size: file.size,
        type: file.type,
        isValid: true
      }
    } catch {
      return {
        id,
        file,
        dataUrl: '',
        name: file.name,
        size: file.size,
        type: file.type,
        isValid: false,
        error: 'Failed to process file'
      }
    }
  }

  async function processFiles(files: File[]): Promise<ProcessedFile[]> {
    processing.value = true
    errors.value = []

    try {
      const promises = files.map(processFile)
      const results = await Promise.all(promises)

      const invalidFiles = results.filter(result => !result.isValid)
      if (invalidFiles.length > 0) {
        errors.value = invalidFiles.map(file => file.error || 'Processing failed')
      }

      return results
    } finally {
      processing.value = false
    }
  }

  function isImageFile(file: File): boolean {
    return validImageTypes.value.includes(file.type)
  }

  function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes'

    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  function getFileExtension(filename: string): string {
    return filename.split('.').pop()?.toLowerCase() || ''
  }

  return {
    processing,
    errors,
    validImageTypes,
    validExtensions,
    validateFile,
    validateFiles,
    processFile,
    processFiles,
    isImageFile,
    formatFileSize,
    getFileExtension,
    fileToDataUrl,
    uid
  }
}