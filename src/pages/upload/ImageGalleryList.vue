<template>
  <div class="w-full">
    <FilterPills v-model="active" :items="categories" />
    <ul v-if="filteredItems.length" class="space-y-4">
      <li v-for="image in filteredItems" :key="image.id">
        <GalleryItem :item="image" @edit="onEdit" @delete="onDelete" />
      </li>
    </ul>
    <h2 v-else>No image in this category</h2>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import FilterPills from '../../components/forms/FilterPills.vue'
import DeleteImage from '../../components/modals/upload/DeleteImage.vue'
import ChangeItemName from '../../components/modals/upload/ChangeItemName.vue'
import GalleryItem from './GalleryItem.vue'
// import { Pencil, Trash2 } from 'lucide-vue-next'
import { useImages, useModal } from '../../stores'
import type { ImageEntry } from '@/types'

const images = useImages()
const modal = useModal()

const active = ref('All')
const categories = computed(() => {
  return ['All', 'Bedroom', 'Living Room', 'Dining Room', 'Office', 'Kitchen']
})

const filteredItems = computed(() =>
  active.value === 'All' ? images.list : images.list.filter((i) => i.category === active.value),
)

function onEdit(item: ImageEntry) {
  modal.open({
    title: 'Change Item Name',
    size: 'large',
    component: ChangeItemName,
    props: {
      item: item,
      onSave: (v: ImageEntry) => {
        images.updateById(v)
        modal.close()
      },
      onCancel: () => modal.close(),
    },
  })
}

function onDelete(item: ImageEntry) {
  modal.open({
    title: 'Delete Image',
    size: 'medium',
    component: DeleteImage,
    props: {
      onDelete: () => {
        images.removeById(item.id)
        modal.close()
      },
      onCancel: () => modal.close(),
    },
  })
}
</script>
