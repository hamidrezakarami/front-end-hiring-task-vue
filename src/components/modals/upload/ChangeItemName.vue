<template>
  <main class="flex flex-col gap-8">
    <div class="flex flex-col gap-4">
      <CustomInput
        v-bind="getFieldProps('name')"
        label="Name"
        placeholder="Enter item name"
      />
      <CustomSelect
        v-bind="getFieldProps('category')"
        :items="roomTypes"
        label="Category"
      />
    </div>

    <div class="flex flex-row w-full h-full gap-2">
      <CustomButton name="Cancel" type="cancel" :disabled="false" @on-click="emit('cancel')" />
      <CustomButton
        name="Save"
        type="primary"
        :disabled="false"
        @on-click="onSaveClick"
      />
    </div>
  </main>
</template>

<script setup lang="ts">
import { watch } from 'vue'
import CustomButton from '../../forms/CustomButton.vue'
import CustomInput from '../../forms/CustomInput.vue'
import CustomSelect from '../../forms/CustomSelect.vue'
import { useFormValidation, validationRules } from '@/composables'
import { useImages } from '@/stores'
import type { ImageEntry, RoomType } from '@/types'

const roomTypes: RoomType[] = ['Bedroom', 'Living Room', 'Dining Room', 'Office', 'Kitchen']

const props = defineProps<{
  item: ImageEntry
}>()

const emit = defineEmits<{
  (e: 'cancel'): void
  (e: 'save', item: ImageEntry): void
}>()

const {
  getFieldProps,
  handleSubmit
} = useFormValidation(
  {
    name: props.item.name || '',
    category: props.item.category || 'Living Room'
  },
  {
    name: [
      validationRules.minLength(3, 'Name must be at least 3 characters'),
      validationRules.unique(
        () => {
          const images = useImages()
          return images.list
            .filter(item => item.id !== props.item.id) // Exclude current item when editing
            .map(item => item.name || '')
            .filter(Boolean)
        },
        'This name already exists'
      )
    ],
    category: validationRules.required('Category is required')
  },
  {
    validateOnChange: true,
    validateOnBlur: true
  }
)

watch(
  () => props.item,
  (newItem) => {
    getFieldProps('name')['onUpdate:modelValue'](newItem.name || '')
    getFieldProps('category')['onUpdate:modelValue'](newItem.category || 'Living Room')
  },
  { deep: true }
)

function onSaveClick() {
  handleSubmit((values) => {
    emit('save', {
      ...props.item,
      name: values.name,
      category: values.category as RoomType
    })
  })
}
</script>
