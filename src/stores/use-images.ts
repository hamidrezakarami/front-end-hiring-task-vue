import { defineStore } from 'pinia'
import { type RoomType } from '@/types'
import type { ImageEntry } from '@/types'
import { uid, useFileProcessing } from '@/composables'

export const useImages = defineStore('images', {
  state: (): {
    current: ImageEntry | null
    list: ImageEntry[]
    errors: string[]
  } => ({
    current: null,
    list: [],
    errors: [],
  }),

  actions: {
    async setCurrentFile(file: File | null) {
      this.errors = []

      if (!file) {
        this.current = { id: uid(), file: null, dataUrl: null, name: null, category: null }
        return
      }

      const fileProcessor = useFileProcessing({
        maxSizeMB: 10,
        acceptedExtensions: ['png', 'jpg', 'jpeg', 'webp'],
        acceptedMimeTypes: ['image/jpeg', 'image/png', 'image/webp']
      })

      try {
        const processedFile = await fileProcessor.processFile(file)

        if (!processedFile.isValid) {
          this.errors.push(processedFile.error || 'File processing failed')
          this.current = { id: uid(), file: null, dataUrl: null, name: null, category: null }
          return
        }

        this.current = {
          id: uid(),
          file,
          dataUrl: processedFile.dataUrl,
          name: null,
          category: null
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to process file'
        this.errors.push(errorMessage)
        this.current = { id: uid(), file: null, dataUrl: null, name: null, category: null }
      }
    },

    updateCurrentFileDataUrl(dataUrl: string) {
      if (this.current) this.current.dataUrl = dataUrl
      else console.error('current image not found')
    },

    clearCurrent() {
      this.current = null
      this.errors = []
    },

    async addFromFile(file: File, name: string, category: RoomType): Promise<ImageEntry | null> {
      this.errors = []

      const fileProcessor = useFileProcessing({
        maxSizeMB: 10,
        acceptedExtensions: ['png', 'jpg', 'jpeg', 'webp'],
        acceptedMimeTypes: ['image/jpeg', 'image/png', 'image/webp']
      })

      try {
        const processedFile = await fileProcessor.processFile(file)

        if (!processedFile.isValid) {
          this.errors.push(processedFile.error || 'File processing failed')
          return null
        }

        const entry: ImageEntry = {
          id: uid(),
          file,
          dataUrl: processedFile.dataUrl,
          name,
          category
        }

        this.list.push(entry)
        return entry
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to add file'
        this.errors.push(errorMessage)
        return null
      }
    },

    updateById(patch: ImageEntry) {
      const i = this.list.findIndex((x) => x.id === patch.id)

      if (i !== -1) this.list[i] = patch
      else console.error('id not found')
    },

    removeById(id: string) {
      this.list = this.list.filter((x) => x.id !== id)
    },

    clearList() {
      this.list = []
    },
  },
})
