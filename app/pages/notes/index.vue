<script setup lang="ts">
import type { Note, NoteFilters, NoteStatus, NoteType, TagCount } from '~~/shared/types'

const route = useRoute()
const { openCapture } = useQuickCapture()

const filters = reactive({
  q: String(route.query.q ?? ''),
  type: 'all' as NoteType | 'all',
  status: 'all' as NoteStatus | 'all',
  tag: 'all',
  favorite: '' as '' | 'true' | 'false',
  sort: 'updated_desc' as NonNullable<NoteFilters['sort']>
})

const queryParams = computed(() => ({
  q: filters.q,
  type: filters.type === 'all' ? '' : filters.type,
  status: filters.status === 'all' ? '' : filters.status,
  tag: filters.tag === 'all' ? '' : filters.tag,
  favorite: filters.favorite,
  sort: filters.sort
}))

watch(() => route.query.q, (value) => {
  filters.q = String(value ?? '')
})

const { data, refresh, pending } = await useFetch<{ notes: Note[]; total: number }>('/api/notes', {
  query: queryParams
})
const { data: tags } = await useFetch<TagCount[]>('/api/tags')

const typeItems = [{ label: '전체 유형', value: 'all' }, ...TYPE_OPTIONS]
const statusItems = [{ label: '전체 상태', value: 'all' }, ...STATUS_OPTIONS]
const tagItems = computed(() => [
  { label: '전체 태그', value: 'all' },
  ...(tags.value ?? []).map(tag => ({ label: `#${tag.name} (${tag.count})`, value: tag.name }))
])
const view = ref<'grid' | 'list'>('grid')

function toggleFavorite() {
  filters.favorite = filters.favorite === 'true' ? '' : 'true'
}

function resetFilters() {
  filters.q = ''
  filters.type = 'all'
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
        <h1 class="text-2xl font-extrabold">노트</h1>
        <p class="mt-1 text-sm text-stone-500 dark:text-stone-400">
          {{ data?.total ?? 0 }}개의 아이디어가 저장되어 있습니다.
        </p>
      </div>
      <UButton icon="i-lucide-plus" data-testid="notes-quick-capture" @click="openCapture">
        새 아이디어
      </UButton>
    </div>

    <UCard :ui="{ body: 'p-3 sm:p-4' }">
      <div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
        <UInput
          v-model="filters.q"
          icon="i-lucide-search"
          placeholder="제목, 본문, URL 검색"
          class="lg:col-span-2"
          data-testid="notes-search"
        />
        <USelect v-model="filters.type" :items="typeItems" />
        <USelect v-model="filters.status" :items="statusItems" />
        <USelect v-model="filters.tag" :items="tagItems" />
        <USelect v-model="filters.sort" :items="SORT_OPTIONS" />
      </div>

      <div class="mt-3 flex flex-wrap items-center gap-2">
        <UButton
          :color="filters.favorite === 'true' ? 'warning' : 'neutral'"
          :variant="filters.favorite === 'true' ? 'soft' : 'ghost'"
          :icon="filters.favorite === 'true' ? 'i-lucide-star' : 'i-lucide-star-off'"
          label="즐겨찾기만"
          size="sm"
          data-testid="notes-favorite-filter"
          @click="toggleFavorite"
        />
        <UButton icon="i-lucide-rotate-ccw" label="필터 초기화" color="neutral" variant="ghost" size="sm" @click="resetFilters" />
        <div class="ml-auto flex items-center gap-1">
          <UButton
            icon="i-lucide-layout-grid"
            color="neutral"
            :variant="view === 'grid' ? 'soft' : 'ghost'"
            size="sm"
            square
            aria-label="카드 보기"
            @click="view = 'grid'"
          />
          <UButton
            icon="i-lucide-list"
            color="neutral"
            :variant="view === 'list' ? 'soft' : 'ghost'"
            size="sm"
            square
            aria-label="목록 보기"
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
      title="조건에 맞는 노트가 없습니다."
      description="검색어나 필터를 바꾸거나 새 아이디어를 적어보세요."
    >
      <template #action>
        <div class="flex flex-wrap justify-center gap-2">
          <UButton color="neutral" variant="subtle" icon="i-lucide-rotate-ccw" @click="resetFilters">필터 초기화</UButton>
          <UButton icon="i-lucide-plus" @click="openCapture">새 아이디어</UButton>
        </div>
      </template>
    </EmptyState>
  </div>
</template>
