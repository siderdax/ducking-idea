<script setup lang="ts">
import type { NoteStatus, Stats } from '~~/shared/types'

const props = defineProps<{ stats: Stats }>()
const { t } = useI18n()
const { statusLabels } = useLabels()

const statuses: NoteStatus[] = ['seed', 'incubating', 'validating', 'building', 'archived']

const STATUS_IMAGES: Record<NoteStatus, string> = {
  seed: '/brand/pipeline-seed-local.png',
  incubating: '/brand/pipeline-incubating-local.png',
  validating: '/brand/pipeline-validating-local.png',
  building: '/brand/pipeline-building-local.png',
  archived: '/brand/pipeline-archived-local.png'
}

const pipelineClasses: Record<NoteStatus, string> = {
  seed: 'border-stone-200 bg-stone-100/60 text-stone-600 dark:border-stone-700 dark:bg-stone-800/50 dark:text-stone-300',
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
        <NuxtLink
          v-for="status in statuses"
          :key="status"
          :to="{ path: '/notes', query: { status } }"
          class="group relative overflow-hidden rounded-lg border px-3 py-3 transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary/40"
          :class="pipelineClasses[status]"
          :data-testid="`pipeline-status-${status}`"
        >
          <img
            :src="STATUS_IMAGES[status]"
            alt=""
            aria-hidden="true"
            loading="lazy"
            class="pointer-events-none absolute -bottom-6 -right-8 size-20 select-none opacity-20 transition-opacity duration-200 group-hover:opacity-30 dark:opacity-20"
          >
          <div class="relative z-10">
            <p class="text-[11px] font-medium opacity-80">{{ statusLabels[status] }}</p>
            <p class="mt-1 text-xl font-extrabold tabular-nums">{{ props.stats.byStatus[status] }}</p>
          </div>
        </NuxtLink>
      </div>
    </UCard>

    <UCard
      class="h-full border-emerald-200/70 bg-gradient-to-br from-emerald-50/80 via-white to-stone-50/60 dark:border-emerald-900/60 dark:from-emerald-950/20 dark:via-stone-900 dark:to-stone-950"
      :ui="{ body: 'relative flex h-full items-center justify-center p-4' }"
    >
      <div class="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
        <h2 class="text-sm font-extrabold">{{ t('dashboard.stats.assemblies') }}</h2>
        <span class="flex size-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
          <UIcon name="i-lucide-blocks" class="size-4" />
        </span>
      </div>

      <p class="text-4xl font-extrabold tabular-nums text-emerald-700 dark:text-emerald-300">{{ props.stats.assemblies }}</p>
    </UCard>
  </div>
</template>
