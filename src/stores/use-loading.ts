import { defineStore } from 'pinia'

export const useLoading = defineStore('loading', {
  state: () => ({
    pending: 0 as number,
    message: '' as string | null,
  }),
  getters: {
    isLoading: (s) => s.pending > 0,
  },
  actions: {
    start(msg?: string) {
      if (msg) this.message = msg
      this.pending++
    },
    stop() {
      this.pending = Math.max(0, this.pending - 1)
      if (this.pending === 0) this.message = null
    },
    async withLoading<T>(fn: () => Promise<T>, msg?: string): Promise<T> {
      this.start(msg)
      try {
        return await fn()
      } finally {
        this.stop()
      }
    },
  },
})
