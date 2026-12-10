<script setup lang="ts">
withDefaults(defineProps<{
  icon?: string
  title: string
  description?: string
}>(), {
  icon: 'i-lucide-sparkles',
  description: ''
})
</script>

<template>
  <div class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 px-6 py-12 text-center dark:border-stone-700">
    <div class="mb-4 flex size-12 items-center justify-center rounded-2xl bg-primary/10">
      <UIcon :name="icon" class="size-6 text-primary" />
    </div>
    <h3 class="text-base font-bold">{{ title }}</h3>
    <p v-if="description" class="mt-1 max-w-md text-sm text-stone-500 dark:text-stone-400">
      {{ description }}
    </p>
    <div v-if="$slots.action" class="mt-5">
      <slot name="action" />
    </div>
  </div>
</template>
