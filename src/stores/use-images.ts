import { defineStore } from 'pinia'
import { type RoomType } from '@/types'
import type { ImageEntry } from '@/types'

function uid() {
  return crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)
}

export async function fileToDataUrl(file: File): Promise<string> {
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export const useImages = defineStore('images', {
  state: (): {
    current: ImageEntry | null
    list: ImageEntry[]
  } => ({
    current: null,
    list: [],
  }),

  actions: {
    async setCurrentFile(file: File | null) {
      if (!file) {
        this.current = { id: uid(), file: null, dataUrl: null, name: null, category: null }
        return
      }
      const dataUrl = await fileToDataUrl(file)
      this.current = { id: uid(), file, dataUrl, name: null, category: null }
    },

    updateCurrentFileDataUrl(dataUrl: string) {
      if (this.current) this.current.dataUrl = dataUrl
      else console.error('current image not found')
    },

    clearCurrent() {
      this.current = null
    },

    async addFromFile(file: File, name: string, category: RoomType): Promise<ImageEntry> {
      const dataUrl = await fileToDataUrl(file)
      const entry: ImageEntry = { id: uid(), file, dataUrl, name, category }
      this.list.push(entry)
      return entry
    },

    updateById(patch: ImageEntry) {
      const i = this.list.findIndex((x) => x.id === patch.id)

      if (i !== -1) this.list[i] = patch
      else console.error('id not found')
    },

    removeById(id: string) {
      const i = this.list.findIndex((x) => x.id === id)
      if (i !== -1) this.list = this.list.filter((x) => x.id !== id)
      else console.error('id not found')
    },

    clearList() {
      this.list = []
    },
  },
})
