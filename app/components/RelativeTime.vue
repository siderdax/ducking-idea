<script setup lang="ts">
const props = defineProps<{ value: string }>()
const { locale } = useI18n()
const relative = computed(() => formatRelative(props.value, new Date(), locale.value))
</script>

<template>
  <ClientOnly>
    <span>{{ relative }}</span>
    <template #fallback>
      <span>{{ formatDate(value, locale) }}</span>
    </template>
  </ClientOnly>
</template>
