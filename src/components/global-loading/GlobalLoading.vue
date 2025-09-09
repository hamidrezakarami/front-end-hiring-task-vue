<template>
  <teleport to="body">
    <transition name="fade">
      <div
        v-if="loading.isLoading"
        class="fixed inset-0 z-[9999] grid place-items-center bg-black/50 backdrop-blur-[2px]"
      >
        <div
          class="flex flex-col items-center gap-3 rounded-2xl bg-zinc-900 text-zinc-100 px-6 py-5 shadow-card border border-white/10"
        >
          <!-- اسپینر ساده -->
          <div
            class="h-6 w-6 animate-spin rounded-full border-2 border-white/30 border-t-white"
          ></div>
          <p class="text-sm">{{ loading.message ?? 'Loading…' }}</p>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<script setup lang="ts">
import { useLoading } from '../../stores/use-loading'
const loading = useLoading()
</script>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
