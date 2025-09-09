import type { RoomType } from '@/types'

export interface ImageItem {
  id: string
  name: string
  url: string
  size: number
  w: number
  h: number
  room?: RoomType
}
