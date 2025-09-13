<template>
  <div class="mt-3 grid gap-3 sm:grid-cols-2">
    <div>
      <CustomInput v-model="name" label="Name" :validate="validateName" />
    </div>
    <div>
      <CustomSelect v-model="category" :items="roomTypes" label="Category" />
    </div>
  </div>
</template>

<script setup lang="ts">
import CustomButton from '../../forms/CustomButton.vue'
import CustomInput from '../../forms/CustomInput.vue'
import CustomSelect from '../../forms/CustomSelect.vue'
</script>
