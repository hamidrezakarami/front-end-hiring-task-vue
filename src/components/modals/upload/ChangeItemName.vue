<template>
  <main class="flex flex-col gap-8">
    <div class="flex flex-col gap-4">
      <CustomInput v-model="form.name" label="Name" :validate="validateName" />
      <CustomSelect v-model="form.category" :items="roomTypes" label="Category" />
    </div>

    <div class="flex flex-row w-full h-full gap-2">
      <CustomButton name="Cancel" type="cancel" @on-click="emit('cancel')" />
      <CustomButton name="Save" @on-click="onSaveClick" />
    </div>
  </main>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue'
import CustomButton from '../../forms/CustomButton.vue'
import CustomInput from '../../forms/CustomInput.vue'
import CustomSelect from '../../forms/CustomSelect.vue'
import type { ImageEntry, RoomType } from '@/types'

const roomTypes: RoomType[] = ['Bedroom', 'Living Room', 'Dining Room', 'Office', 'Kitchen']

const props = defineProps<{
  item: ImageEntry
}>()

const emit = defineEmits<{
  (e: 'cancel'): void
  (e: 'save', item: ImageEntry): void
}>()

const form = reactive<ImageEntry>({ ...props.item })

watch(
  () => props.item,
  (v) => Object.assign(form, v),
  { deep: true },
)

function validateName(v: string) {
  return v.trim().length >= 3
}

function onSaveClick() {
  emit('save', { ...form })
}
</script>
