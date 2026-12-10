<script setup lang="ts">
import type { AssemblySummary } from '~~/shared/types'

defineProps<{ assembly: AssemblySummary }>()
const { assemblyStatusLabels } = useLabels()
</script>

<template>
  <NuxtLink :to="`/assemblies/${assembly.id}`" class="group block h-full">
    <UCard
      class="h-full transition duration-150 hover:-translate-y-0.5 hover:shadow-lg hover:ring-primary/30"
      :ui="{ body: 'p-4 sm:p-5' }"
    >
      <div class="flex items-start justify-between gap-2">
        <UBadge
          :color="ASSEMBLY_STATUS_COLORS[assembly.status]"
          variant="soft"
          size="sm"
          :label="assemblyStatusLabels[assembly.status]"
        />
        <span class="flex items-center gap-1 text-xs text-stone-500 dark:text-stone-400">
          <UIcon name="i-lucide-sticky-note" class="size-3.5" />
          {{ assembly.noteCount }}
        </span>
      </div>

      <h3 class="mt-3 line-clamp-1 text-base font-bold group-hover:text-primary">
        {{ assembly.title }}
      </h3>
      <p v-if="assembly.summary" class="mt-1 line-clamp-2 text-sm text-stone-600 dark:text-stone-400">
        {{ assembly.summary }}
      </p>

      <RelativeTime :value="assembly.updatedAt" class="mt-3 block text-xs text-stone-500 dark:text-stone-400" />
    </UCard>
  </NuxtLink>
</template>
