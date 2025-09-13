<template>
  <div class="w-full">
    <!-- فیلترها -->
    <FilterPills v-model="active" :items="categories" />

    <!-- لیست آیتم‌ها -->
    <ul class="space-y-4">
      <li v-for="image in images.list" :key="images.id">
        <GalleryItem :item="image" @edit="onEdit" @delete="onDelete" />
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import FilterPills from '../../components/forms/FilterPills.vue'
import DeleteImage from '../../components/modals/upload/DeleteImage.vue'
import GalleryItem from './GalleryItem.vue'
import { Pencil, Trash2 } from 'lucide-vue-next'
import { useImages, useModal } from '../../stores'

const images = useImages()
const modal = useModal()

/* ------------------ Filter state ------------------ */
const active = ref('All')
const categories = computed(() => {
  return ['All', 'Bedroom', 'Living Room', 'Dining Room', 'Office', 'Kitchen']
})

const filteredItems = computed(() =>
  active.value === 'All' ? items.value : items.value.filter((i) => i.category === active.value),
)

function onEdit(item) {}
function onDelete(item) {
  modal.open({
    title: 'Delete Image',
    size: 'medium',
    component: DeleteImage,
    props: {
      onDelete: (v) => {
        images.removeById(item.id)
        modal.close()
      },
      onCancel: () => modal.close(),
    },
  })
}
</script>
