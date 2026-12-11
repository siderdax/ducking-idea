<script setup lang="ts">
import { NOTE_STATUSES, type Note, type NoteFilters, type NoteStatus, type TagCount } from '~~/shared/types'

const { t } = useI18n()
const { statusOptions, sortOptions } = useLabels()
const route = useRoute()
const { openCapture } = useQuickCapture()

function statusFromQuery(value: unknown): NoteStatus | 'all' {
  return typeof value === 'string' && NOTE_STATUSES.includes(value as NoteStatus)
    ? value as NoteStatus
    : 'all'
}

const filters = reactive({
  q: String(route.query.q ?? ''),
  status: statusFromQuery(route.query.status),
  tag: 'all',
  favorite: '' as '' | 'true' | 'false',
  sort: 'updated_desc' as NonNullable<NoteFilters['sort']>
})

const queryParams = computed(() => ({
  q: filters.q,
  status: filters.status === 'all' ? '' : filters.status,
  tag: filters.tag === 'all' ? '' : filters.tag,
  favorite: filters.favorite,
  sort: filters.sort
}))

watch(() => route.query.q, (value) => {
  filters.q = String(value ?? '')
})

watch(() => route.query.status, (value) => {
  filters.status = statusFromQuery(value)
})

const { data, refresh, pending } = await useFetch<{ notes: Note[]; total: number }>('/api/notes', {
  query: queryParams
})
const { data: tags } = await useFetch<TagCount[]>('/api/tags')

const statusItems = computed(() => [
  { label: t('notes.statusAll'), value: 'all' },
  ...statusOptions.value
])
const tagItems = computed(() => [
  { label: t('notes.tagAll'), value: 'all' },
  ...(tags.value ?? []).map(tag => ({ label: `#${tag.name} (${tag.count})`, value: tag.name }))
])
const view = ref<'grid' | 'list'>('grid')

function toggleFavorite() {
  filters.favorite = filters.favorite === 'true' ? '' : 'true'
}

function resetFilters() {
  filters.q = ''
  filters.status = 'all'
  filters.tag = 'all'
  filters.favorite = ''
  filters.sort = 'updated_desc'
  navigateTo('/notes')
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-extrabold">{{ t('notes.title') }}</h1>
        <p class="mt-1 text-sm text-stone-500 dark:text-stone-400">
          {{ t('notes.count', { count: data?.total ?? 0 }) }}
        </p>
      </div>
      <UButton icon="i-lucide-plus" :label="t('notes.new')" data-testid="notes-quick-capture" @click="openCapture" />
    </div>

    <UCard :ui="{ body: 'p-3 sm:p-4' }">
      <div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <UInput
          v-model="filters.q"
          icon="i-lucide-search"
          :placeholder="t('notes.searchPlaceholder')"
          class="lg:col-span-2"
          data-testid="notes-search"
        />
        <USelect v-model="filters.status" :items="statusItems" />
        <USelect v-model="filters.tag" :items="tagItems" />
        <USelect v-model="filters.sort" :items="sortOptions" />
      </div>

      <div class="mt-3 flex flex-wrap items-center gap-2">
        <UButton
          :color="filters.favorite === 'true' ? 'warning' : 'neutral'"
          :variant="filters.favorite === 'true' ? 'soft' : 'ghost'"
          :icon="filters.favorite === 'true' ? 'i-lucide-star' : 'i-lucide-star-off'"
          :label="t('notes.favoriteOnly')"
          size="sm"
          data-testid="notes-favorite-filter"
          @click="toggleFavorite"
        />
        <UButton icon="i-lucide-rotate-ccw" :label="t('notes.reset')" color="neutral" variant="ghost" size="sm" @click="resetFilters" />
        <div class="ml-auto flex items-center gap-1">
          <UButton
            icon="i-lucide-layout-grid"
            color="neutral"
            :variant="view === 'grid' ? 'soft' : 'ghost'"
            size="sm"
            square
            :aria-label="t('notes.gridView')"
            @click="view = 'grid'"
          />
          <UButton
            icon="i-lucide-list"
            color="neutral"
            :variant="view === 'list' ? 'soft' : 'ghost'"
            size="sm"
            square
            :aria-label="t('notes.listView')"
            @click="view = 'list'"
          />
        </div>
      </div>
    </UCard>

    <div v-if="pending && !data" class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <USkeleton v-for="i in 6" :key="i" class="h-44 rounded-xl" />
    </div>

    <div v-else-if="data?.notes.length" :class="view === 'grid' ? 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3' : 'space-y-3'">
      <NoteCard v-for="note in data.notes" :key="note.id" :note="note" />
    </div>

    <EmptyState
      v-else
      icon="i-lucide-search"
      :title="t('notes.noMatch')"
      :description="t('notes.noMatchDescription')"
    >
      <template #action>
        <div class="flex flex-wrap justify-center gap-2">
          <UButton color="neutral" variant="subtle" icon="i-lucide-rotate-ccw" :label="t('notes.reset')" @click="resetFilters" />
          <UButton icon="i-lucide-plus" :label="t('notes.new')" @click="openCapture" />
        </div>
      </template>
    </EmptyState>
  </div>
</template>
