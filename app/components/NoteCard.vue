<script setup lang="ts">
import type { Note } from '~~/shared/types'

const props = defineProps<{ note: Note }>()

const snippet = computed(() => {
  const lines = props.note.body.trim().split('\n')
  const rest = lines.slice(1).join('\n').trim()
  return truncate(rest)
})
const domain = computed(() => domainOf(props.note.url))
const { t } = useI18n()
const { openViewer } = usePhotoViewer()
</script>

<template>
  <div class="group h-full">
    <UCard
      class="relative h-full transition duration-150 hover:-translate-y-0.5 hover:shadow-lg hover:ring-primary/30"
      :ui="{ body: 'p-4 sm:p-5' }"
    >
      <div class="flex items-start justify-between gap-2">
        <StatusBadge :status="note.status" />
        <UIcon
          v-if="note.favorite"
          name="i-lucide-star"
          class="size-4 shrink-0 fill-amber-500 text-amber-500"
        />
      </div>

      <h3 class="mt-3 line-clamp-1 text-base font-bold leading-snug group-hover:text-primary">
        <NuxtLink :to="`/notes/${note.id}`" class="before:absolute before:inset-0 before:content-['']">
          {{ note.title }}
        </NuxtLink>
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

      <UCarousel
        v-if="note.photos.length"
        v-slot="{ item, index }"
        :items="note.photos"
        :ui="{ root: 'relative z-10 mt-3', item: 'basis-auto ps-2', container: '-ms-2' }"
        align="start"
        drag-free
        data-testid="note-card-photos"
      >
        <button
          type="button"
          class="block size-14 cursor-zoom-in overflow-hidden rounded-md border border-stone-200 dark:border-stone-700"
          :aria-label="t('note.photoEnlarge')"
          data-testid="note-card-photo"
          @click="openViewer(note.photos, index)"
        >
          <img :src="item.url" alt="" class="size-full object-cover" loading="lazy" decoding="async">
        </button>
      </UCarousel>

      <div class="mt-3 flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
        <RelativeTime :value="note.updatedAt" />
        <span class="flex items-center gap-1">
          <UIcon name="i-lucide-link-2" class="size-3.5" />
          {{ note.linkCount + note.backlinkCount }}
        </span>
      </div>
    </UCard>
  </div>
</template>
