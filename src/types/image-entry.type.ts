import type { RoomType } from '@/types'
export type ImageEntry = {
  id: string
  file: File | null
  dataUrl: string | null
  category: RoomType | null
  name: string | null
}
