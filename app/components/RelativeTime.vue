<script setup lang="ts">
const props = defineProps<{ value: string }>()
const relative = computed(() => formatRelative(props.value))
</script>

<template>
  <ClientOnly>
    <span>{{ relative }}</span>
    <template #fallback>
      <span>{{ formatDate(value) }}</span>
    </template>
  </ClientOnly>
</template>
