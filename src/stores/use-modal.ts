import { defineStore } from 'pinia'
export const useModal = defineStore('modal', {
  state: () => ({
    showMaskModal: false,
    showEditModal: false,
    showDeleteModal: false,
    loading: false,
  }),
})
