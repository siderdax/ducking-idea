<script setup lang="ts">
import type { Stats } from '~~/shared/types'

const props = defineProps<{ stats: Stats }>()

const items = computed(() => [
  { label: '전체 노트', value: props.stats.totalNotes, icon: 'i-lucide-sticky-note', color: 'text-primary' },
  { label: '씨앗', value: props.stats.byStatus.seed, icon: 'i-lucide-sprout', color: 'text-emerald-500' },
  { label: '숙성 중', value: props.stats.byStatus.incubating, icon: 'i-lucide-flame', color: 'text-amber-500' },
  { label: '조립실', value: props.stats.assemblies, icon: 'i-lucide-blocks', color: 'text-sky-500' }
])
</script>

<template>
  <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
    <UCard v-for="item in items" :key="item.label" :ui="{ body: 'p-4' }">
      <div class="flex items-center gap-3">
        <div class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-stone-100 dark:bg-stone-800">
          <UIcon :name="item.icon" class="size-5" :class="item.color" />
        </div>
        <div>
          <p class="text-xs text-stone-500 dark:text-stone-400">{{ item.label }}</p>
          <p class="text-2xl font-extrabold leading-tight">{{ item.value }}</p>
        </div>
      </div>
    </UCard>
  </div>
</template>
