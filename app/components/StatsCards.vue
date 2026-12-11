<script setup lang="ts">
import type { NoteStatus, Stats } from '~~/shared/types'

const props = defineProps<{ stats: Stats }>()
const { t } = useI18n()
const { statusLabels } = useLabels()

const statuses: NoteStatus[] = ['seed', 'incubating', 'validating', 'building', 'archived']
</script>

<template>
  <div class="grid items-stretch gap-3 lg:grid-cols-[minmax(0,1fr)_15rem]">
    <UCard class="h-full" :ui="{ body: 'p-4' }">
      <div class="flex items-center justify-between gap-2">
        <h2 class="text-sm font-extrabold">{{ t('dashboard.pipeline') }}</h2>
        <UIcon name="i-lucide-workflow" class="size-4 text-stone-400" />
      </div>

      <div class="mt-3 grid grid-cols-2 overflow-hidden rounded-lg border border-stone-200 sm:grid-cols-5 dark:border-stone-800">
        <div
          v-for="status in statuses"
          :key="status"
          class="border-stone-200 px-3 py-3 dark:border-stone-800 [&:nth-child(n+3)]:border-t [&:nth-child(even)]:border-l sm:[&:nth-child(n+3)]:border-t-0 sm:[&:not(:first-child)]:border-l"
        >
          <p class="text-[11px] font-medium text-stone-500 dark:text-stone-400">{{ statusLabels[status] }}</p>
          <p class="mt-1 text-xl font-extrabold tabular-nums">{{ props.stats.byStatus[status] }}</p>
        </div>
      </div>
    </UCard>

    <UCard
      class="h-full border-emerald-200/70 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/20"
      :ui="{ body: 'flex h-full items-center p-4' }"
    >
      <div class="flex items-center gap-3">
        <div class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-900/30">
          <UIcon name="i-lucide-blocks" class="size-5 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div>
          <p class="text-xs font-medium text-emerald-700 dark:text-emerald-300">{{ t('dashboard.stats.assemblies') }}</p>
          <p class="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">{{ props.stats.assemblies }}</p>
        </div>
      </div>
    </UCard>
  </div>
</template>
