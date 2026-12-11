<script setup lang="ts">
import type { NoteStatus, Stats } from '~~/shared/types'

const props = defineProps<{ stats: Stats }>()
const { t } = useI18n()
const { statusLabels } = useLabels()

const statuses: NoteStatus[] = ['seed', 'incubating', 'validating', 'building', 'archived']

const pipelineClasses: Record<NoteStatus, string> = {
  seed: 'border-stone-200 bg-stone-50/70 text-stone-600 dark:border-stone-800 dark:bg-stone-900/40 dark:text-stone-300',
  incubating: 'border-amber-200 bg-amber-50/70 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/20 dark:text-amber-300',
  validating: 'border-sky-200 bg-sky-50/70 text-sky-700 dark:border-sky-900/60 dark:bg-sky-950/20 dark:text-sky-300',
  building: 'border-emerald-200 bg-emerald-50/70 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/20 dark:text-emerald-300',
  archived: 'border-violet-200 bg-violet-50/70 text-violet-700 dark:border-violet-900/60 dark:bg-violet-950/20 dark:text-violet-300'
}
</script>

<template>
  <div class="grid items-stretch gap-3 lg:grid-cols-[minmax(0,1fr)_15rem]">
    <UCard class="h-full" :ui="{ body: 'p-4' }">
      <div class="flex items-center justify-between gap-2">
        <h2 class="text-sm font-extrabold">{{ t('dashboard.pipeline') }}</h2>
        <UIcon name="i-lucide-workflow" class="size-4 text-stone-400" />
      </div>

      <div class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
        <div
          v-for="status in statuses"
          :key="status"
          class="rounded-lg border px-3 py-3"
          :class="pipelineClasses[status]"
        >
          <p class="text-[11px] font-medium opacity-80">{{ statusLabels[status] }}</p>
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
