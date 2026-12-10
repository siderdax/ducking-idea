<script setup lang="ts">
import type { AssemblySummary, Note, Stats } from '~~/shared/types'

const { openCapture } = useQuickCapture()

const { data: stats } = await useFetch<Stats>('/api/stats', { key: 'dashboard-stats' })
const { data: recent } = await useFetch<{ notes: Note[]; total: number }>('/api/notes', {
  key: 'dashboard-recent',
  query: { limit: 6, sort: 'updated_desc' }
})
const { data: randomNote, refresh: refreshRandom } = await useFetch<Note | null>('/api/random-note', {
  key: 'dashboard-random'
})
const { data: assemblies } = await useFetch<AssemblySummary[]>('/api/assemblies', {
  key: 'dashboard-assemblies'
})
</script>

<template>
  <div class="space-y-6">
    <section class="relative overflow-hidden rounded-2xl border border-stone-200 bg-gradient-to-br from-amber-50 via-white to-stone-50 p-6 sm:p-8 dark:border-stone-800 dark:from-amber-950/30 dark:via-stone-900 dark:to-stone-950">
      <div class="relative z-10 max-w-2xl">
        <p class="text-xs font-bold tracking-[0.18em] text-primary">DUCKING IDEA</p>
        <h1 class="mt-2 text-2xl font-extrabold sm:text-3xl">
          떠오른 생각, 지금 적어두세요.
        </h1>
        <p class="mt-2 max-w-xl text-sm leading-6 text-stone-600 dark:text-stone-300">
          작은 아이디어를 빠르게 저장하고, 나중에 에이전트와 함께 조합해 제품 계획으로 키워보세요.
        </p>
        <div class="mt-5 flex flex-wrap gap-2">
          <UButton icon="i-lucide-plus" size="lg" data-testid="dashboard-quick-capture" @click="openCapture">
            새 아이디어
          </UButton>
          <UButton to="/chat" icon="i-lucide-sparkles" size="lg" color="neutral" variant="subtle">
            에이전트와 조립
          </UButton>
        </div>
      </div>
      <img src="/duck.svg" alt="" class="absolute -bottom-6 -right-4 size-32 opacity-20 sm:size-48">
    </section>

    <StatsCards v-if="stats" :stats="stats" />

    <div class="grid gap-6 lg:grid-cols-3">
      <section class="space-y-3 lg:col-span-2">
        <div class="flex items-end justify-between gap-2">
          <div>
            <h2 class="text-lg font-extrabold">최근 노트</h2>
            <p class="text-sm text-stone-500 dark:text-stone-400">방금 저장한 아이디어부터 확인하세요.</p>
          </div>
          <UButton to="/notes" label="전체 보기" color="neutral" variant="ghost" size="sm" trailing-icon="i-lucide-arrow-right" />
        </div>

        <div v-if="recent?.notes.length" class="grid gap-3 sm:grid-cols-2">
          <NoteCard v-for="note in recent.notes" :key="note.id" :note="note" />
        </div>
        <EmptyState
          v-else
          icon="i-lucide-sticky-note"
          title="아직 노트가 없습니다."
          description="첫 아이디어를 적어두면 여기에 모입니다."
        >
          <template #action>
            <UButton icon="i-lucide-plus" @click="openCapture">첫 아이디어 적기</UButton>
          </template>
        </EmptyState>
      </section>

      <aside class="space-y-4">
        <UCard>
          <template #header>
            <div class="flex items-center justify-between">
              <h2 class="text-sm font-extrabold">오늘의 재발견</h2>
              <UButton icon="i-lucide-refresh-cw" color="neutral" variant="ghost" size="xs" square aria-label="다시 뽑기" @click="refreshRandom()" />
            </div>
          </template>
          <div v-if="randomNote">
            <TypeBadge :type="randomNote.type" />
            <NuxtLink :to="`/notes/${randomNote.id}`" class="mt-2 block text-base font-bold hover:text-primary">
              {{ randomNote.title }}
            </NuxtLink>
            <p class="mt-1 line-clamp-3 text-sm text-stone-600 dark:text-stone-400">
              {{ truncate(randomNote.body, 160) || '본문이 비어 있습니다.' }}
            </p>
          </div>
          <p v-else class="text-sm text-stone-500 dark:text-stone-400">
            노트가 쌓이면 무작위로 다시 꺼내 보여줍니다.
          </p>
        </UCard>

        <UCard>
          <template #header>
            <div class="flex items-center justify-between">
              <h2 class="text-sm font-extrabold">조립실</h2>
              <UButton to="/assemblies" label="전체" color="neutral" variant="ghost" size="xs" />
            </div>
          </template>
          <div v-if="assemblies?.length" class="space-y-2">
            <NuxtLink
              v-for="assembly in assemblies.slice(0, 3)"
              :key="assembly.id"
              :to="`/assemblies/${assembly.id}`"
              class="block rounded-lg border border-stone-200 p-2.5 transition hover:border-primary/40 dark:border-stone-700"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="truncate text-sm font-bold">{{ assembly.title }}</span>
                <UBadge :color="ASSEMBLY_STATUS_COLORS[assembly.status]" variant="soft" size="xs" :label="ASSEMBLY_STATUS_LABELS[assembly.status]" />
              </div>
              <p class="mt-0.5 text-xs text-stone-500 dark:text-stone-400">노트 {{ assembly.noteCount }}개</p>
            </NuxtLink>
          </div>
          <p v-else class="text-sm text-stone-500 dark:text-stone-400">
            노트를 모아 제품 브리프를 만들면 여기에 표시됩니다.
          </p>
        </UCard>
      </aside>
    </div>
  </div>
</template>
