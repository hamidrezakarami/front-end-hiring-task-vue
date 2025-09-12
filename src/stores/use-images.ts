import { defineStore } from 'pinia'
export const useImages = defineStore('images', {
  state: () => ({ current: null as string | null }),
  actions: {
    async setCurrent(v: File | null) {
      if (v) this.current = await fileToDataUrl(v)
      else this.current = v
    },
    setCurrentAsDataUrl(v: string) {
      this.current = v
    },
  },
})

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(String(r.result))
    r.onerror = rej
    r.readAsDataURL(file)
  })
}
