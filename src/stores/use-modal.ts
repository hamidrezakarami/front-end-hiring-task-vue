import { defineStore } from 'pinia'
import type { Component } from 'vue'

type ModalSize = 'medium' | 'large' | 'extraLarge'

export const useModal = defineStore('modal', {
  state: () => ({
    show: false,
    title: '' as string,
    size: 'large' as ModalSize,
    component: null as Component | null,
    props: {} as Record<string, unknown>,
  }),
  actions: {
    open(opts: { title?: string; size?: ModalSize; component: Component; props?: Record<string, unknown> }) {
      this.title = opts.title ?? ''
      this.size = opts.size ?? 'large'
      this.component = opts.component
      this.props = opts.props ?? {}
      this.show = true
    },
    close() {
      this.show = false
      this.component = null
      this.props = {}
    },
  },
})
