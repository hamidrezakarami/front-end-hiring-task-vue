import type { ImageItem } from '@/interfaces'
import type { RoomType } from '@/types'
import { defineStore } from 'pinia'

export const useFiles = defineStore('files', {
  state: () => ({
    items: [] as ImageItem[],
    activeId: null as string | null,
    filter: null as RoomType | null,
  }),
  getters: {
    active(state) {
      return state.items.find((i) => i.id === state.activeId) || null
    },
    filtered(state) {
      return state.filter ? state.items.filter((i) => i.room === state.filter) : state.items
    },
  },
  actions: {
    async add(file: File) {
      if (!file.type.startsWith('image/')) return
      const url = URL.createObjectURL(file)
      const img = new Image()
      img.src = url
      await img.decode()
      this.items.push({
        id: crypto.randomUUID(),
        name: file.name,
        url,
        w: img.width,
        h: img.height,
        size: file.size,
      })
    },
    remove(id: string) {
      const i = this.items.findIndex((x) => x.id === id)
      if (i >= 0) {
        URL.revokeObjectURL(this.items[i].url)
        this.items.splice(i, 1)
      }
      if (this.activeId === id) this.activeId = null
    },
    setRoom(id: string, room: RoomType) {
      const it = this.items.find((i) => i.id === id)
      if (it) it.room = room
    },
    setActive(id: string | null) {
      this.activeId = id
    },
    setFilter(room: RoomType | null) {
      this.filter = room
    },
    reset() {
      this.items.forEach((i) => URL.revokeObjectURL(i.url))
      this.items = []
      this.activeId = null
    },
  },
})
