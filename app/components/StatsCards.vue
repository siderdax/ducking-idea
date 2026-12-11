<script setup lang="ts">
import type { NoteStatus, Stats } from '~~/shared/types'

const props = defineProps<{ stats: Stats }>()
const { t } = useI18n()
const { statusLabels } = useLabels()

const statuses: NoteStatus[] = ['seed', 'incubating', 'validating', 'building', 'archived']

const dotClasses: Record<NoteStatus, string> = {
  seed: 'bg-stone-400',
  incubating: 'bg-amber-500',
  validating: 'bg-sky-500',
  building: 'bg-emerald-500',
  archived: 'bg-stone-500'
}
</script>

<template>
  <div class="grid gap-3 lg:grid-cols-[minmax(0,1fr)_15rem]">
    <UCard :ui="{ body: 'p-4' }">
      <div class="flex items-center justify-between gap-2">
        <h2 class="text-sm font-extrabold">{{ t('dashboard.pipeline') }}</h2>
        <UIcon name="i-lucide-workflow" class="size-4 text-stone-400" />
      </div>

      <div class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
        <div
          v-for="status in statuses"
          :key="status"
          class="rounded-lg border border-stone-200 bg-stone-50/70 px-3 py-2 dark:border-stone-800 dark:bg-stone-900/40"
        >
          <div class="flex items-center gap-1.5">
            <span class="size-2 rounded-full" :class="dotClasses[status]" />
            <span class="text-xs text-stone-500 dark:text-stone-400">{{ statusLabels[status] }}</span>
          </div>
          <p class="mt-1 text-xl font-extrabold">{{ props.stats.byStatus[status] }}</p>
        </div>
      </div>
    </UCard>

    <UCard
      class="border-emerald-200/70 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/20"
      :ui="{ body: 'p-4' }"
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
