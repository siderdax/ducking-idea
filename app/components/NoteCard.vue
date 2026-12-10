<script setup lang="ts">
import type { Note } from '~~/shared/types'

const props = defineProps<{ note: Note }>()

const snippet = computed(() => truncate(props.note.body))
const domain = computed(() => domainOf(props.note.url))
</script>

<template>
  <NuxtLink :to="`/notes/${note.id}`" class="group block h-full">
    <UCard
      class="h-full transition duration-150 hover:-translate-y-0.5 hover:shadow-lg hover:ring-primary/30"
      :ui="{ body: 'p-4 sm:p-5' }"
    >
      <div class="flex items-start justify-between gap-2">
        <div class="flex flex-wrap items-center gap-1.5">
          <TypeBadge :type="note.type" />
          <StatusBadge :status="note.status" />
        </div>
        <UIcon
          v-if="note.favorite"
          name="i-lucide-star"
          class="size-4 shrink-0 fill-amber-500 text-amber-500"
        />
      </div>

      <h3 class="mt-3 line-clamp-1 text-base font-bold leading-snug group-hover:text-primary">
        {{ note.title }}
      </h3>

      <p
        v-if="snippet"
        class="mt-1.5 line-clamp-2 text-sm text-stone-600 dark:text-stone-400"
      >
        {{ snippet }}
      </p>

      <div v-if="note.tags.length" class="mt-3 flex flex-wrap gap-1">
        <UBadge
          v-for="tag in note.tags"
          :key="tag"
          color="neutral"
          variant="soft"
          size="xs"
        >
          #{{ tag }}
        </UBadge>
      </div>

      <div v-if="domain" class="mt-2 flex items-center gap-1 text-xs text-stone-500 dark:text-stone-400">
        <UIcon name="i-lucide-link" class="size-3.5" />
        <span class="truncate">{{ domain }}</span>
      </div>

      <div class="mt-3 flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
        <span>{{ formatRelative(note.updatedAt) }}</span>
        <span class="flex items-center gap-1">
          <UIcon name="i-lucide-link-2" class="size-3.5" />
          {{ note.linkCount + note.backlinkCount }}
        </span>
      </div>
    </UCard>
  </NuxtLink>
</template>
