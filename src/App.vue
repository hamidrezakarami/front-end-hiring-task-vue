<template>
  <div
    class="flex items-center justify-center bg-page w-full h-full m-0 p-0 overflow-y-auto overflow-x-hidden"
  >
    <div class="max-w-[620px] w-full h-full mx-8 my-1 p-0">
      <RouterView />
    </div>
  </div>
  <GlobalLoading />
  <Modal v-model="modal.show" :title="modal.title" :size="modal.size">
    <component v-if="modal.component" :is="modal.component" v-bind="modal.props" />
    <template #footer>
      <slot name="global-footer" />
    </template>
  </Modal>
</template>

<script setup lang="ts">
import Modal from '@/components/Modal.vue'
import { useModal } from '@/stores/use-modal'
const modal = useModal()
</script>
