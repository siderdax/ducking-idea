<script setup lang="ts">
import type { Assembly, Note, NoteDetail, NoteStatus, NoteType } from '~~/shared/types'

const route = useRoute()
const toast = useToast()
const id = computed(() => String(route.params.id))

const { data: note, refresh, error } = await useFetch<NoteDetail>(
  () => `/api/notes/${id.value}`,
  { key: 'note-detail' }
)

const form = reactive({
  title: '',
  body: '',
  type: 'idea' as NoteType,
  status: 'seed' as NoteStatus,
  tags: [] as string[],
  url: '',
  favorite: false
})

const savedSnapshot = ref('')
const saving = ref(false)
const preview = ref(false)
const deleteOpen = ref(false)
const linkTarget = ref('')

function snapshot() {
  return JSON.stringify({
    title: form.title,
    body: form.body,
    type: form.type,
    status: form.status,
    tags: [...form.tags].sort(),
    url: form.url,
    favorite: form.favorite
  })
}

function syncForm(value: NoteDetail) {
  form.title = value.title
  form.body = value.body
  form.type = value.type
  form.status = value.status
  form.tags = [...value.tags]
  form.url = value.url
  form.favorite = value.favorite
  savedSnapshot.value = snapshot()
}

watch(note, (value) => {
  if (value) syncForm(value)
}, { immediate: true })

const dirty = computed(() => snapshot() !== savedSnapshot.value)
const ytId = computed(() => youtubeId(form.url))
const domain = computed(() => domainOf(form.url))

const { data: allNotes } = await useFetch<{ notes: Note[] }>('/api/notes', {
  key: 'note-link-candidates',
  query: { limit: 200 }
})

const candidates = computed(() => {
  const linked = new Set((note.value?.links ?? []).map(item => item.id))
  return (allNotes.value?.notes ?? [])
    .filter(item => item.id !== id.value && !linked.has(item.id))
    .map(item => ({ label: item.title, value: item.id }))
})

async function save() {
  if (!form.title.trim()) {
    toast.add({ title: '제목을 입력하세요.', color: 'error', icon: 'i-lucide-circle-alert' })
    return
  }

  saving.value = true
  try {
    await $fetch(`/api/notes/${id.value}`, {
      method: 'PATCH',
      body: { ...form, url: normalizeUrl(form.url) }
    })
    await refresh()
    toast.add({ title: '저장했습니다.', color: 'success', icon: 'i-lucide-check' })
  } catch (err) {
    toast.add({ title: '저장하지 못했습니다.', description: errorMessage(err), color: 'error', icon: 'i-lucide-circle-alert' })
  } finally {
    saving.value = false
  }
}

async function toggleFavorite() {
  try {
    await $fetch(`/api/notes/${id.value}`, {
      method: 'PATCH',
      body: { favorite: !form.favorite }
    })
    form.favorite = !form.favorite
    await refresh()
  } catch (err) {
    toast.add({ title: '즐겨찾기를 변경하지 못했습니다.', description: errorMessage(err), color: 'error' })
  }
}

async function addLink() {
  if (!linkTarget.value) return
  try {
    await $fetch(`/api/notes/${id.value}/links`, {
      method: 'POST',
      body: { targetId: linkTarget.value }
    })
    linkTarget.value = ''
    await refresh()
    toast.add({ title: '노트를 연결했습니다.', color: 'success', icon: 'i-lucide-link' })
  } catch (err) {
    toast.add({ title: '연결하지 못했습니다.', description: errorMessage(err), color: 'error' })
  }
}

async function removeLink(targetId: string) {
  try {
    await $fetch(`/api/notes/${id.value}/links/${targetId}`, { method: 'DELETE' })
    await refresh()
  } catch (err) {
    toast.add({ title: '연결을 해제하지 못했습니다.', description: errorMessage(err), color: 'error' })
  }
}

async function createAssembly() {
  try {
    const assembly = await $fetch<Assembly>('/api/assemblies', {
      method: 'POST',
      body: {
        title: `${note.value?.title ?? '아이디어'} 조립`,
        summary: '노트에서 시작한 제품 조립',
        noteIds: [id.value]
      }
    })
    await navigateTo(`/assemblies/${assembly.id}`)
  } catch (err) {
    toast.add({ title: '조립을 만들지 못했습니다.', description: errorMessage(err), color: 'error' })
  }
}

async function remove() {
  try {
    await $fetch(`/api/notes/${id.value}`, { method: 'DELETE' })
    toast.add({ title: '노트를 삭제했습니다.', color: 'success', icon: 'i-lucide-trash-2' })
    await navigateTo('/notes')
  } catch (err) {
    toast.add({ title: '삭제하지 못했습니다.', description: errorMessage(err), color: 'error' })
  }
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <UButton to="/notes" icon="i-lucide-arrow-left" label="노트 목록" color="neutral" variant="ghost" />
      <div v-if="note" class="flex flex-wrap items-center gap-2">
        <UButton
          :icon="form.favorite ? 'i-lucide-star' : 'i-lucide-star-off'"
          :color="form.favorite ? 'warning' : 'neutral'"
          :variant="form.favorite ? 'soft' : 'ghost'"
          square
          aria-label="즐겨찾기"
          @click="toggleFavorite"
        />
        <UButton icon="i-lucide-blocks" label="조립실로" color="neutral" variant="subtle" @click="createAssembly" />
        <UButton icon="i-lucide-trash-2" color="error" variant="ghost" square aria-label="삭제" data-testid="note-delete" @click="deleteOpen = true" />
        <UButton icon="i-lucide-check" label="저장" :loading="saving" :disabled="!dirty" data-testid="note-save" @click="save" />
      </div>
    </div>

    <UAlert
      v-if="error"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      title="노트를 불러오지 못했습니다."
      :description="errorMessage(error)"
    />

    <div v-else-if="note" class="grid gap-5 lg:grid-cols-3">
      <div class="space-y-4 lg:col-span-2">
        <UCard>
          <UInput
            v-model="form.title"
            size="lg"
            class="text-lg font-bold"
            placeholder="아이디어 제목"
            data-testid="note-title"
          />

          <div class="mt-3 grid gap-3 sm:grid-cols-2">
            <USelect v-model="form.type" :items="TYPE_OPTIONS" />
            <USelect v-model="form.status" :items="STATUS_OPTIONS" />
          </div>

          <div class="mt-3 flex flex-wrap items-center gap-2">
            <UButton
              :icon="preview ? 'i-lucide-pencil' : 'i-lucide-eye'"
              :label="preview ? '편집' : '미리보기'"
              color="neutral"
              variant="ghost"
              size="sm"
              @click="preview = !preview"
            />
            <span class="text-xs text-stone-500 dark:text-stone-400">
              {{ dirty ? '저장되지 않은 변경' : '저장됨' }}
            </span>
            <span class="ml-auto text-xs text-stone-400">{{ formatDate(note.createdAt) }} 생성</span>
          </div>

          <UTextarea
            v-if="!preview"
            v-model="form.body"
            :rows="18"
            class="mt-2 font-mono text-sm"
            placeholder="아이디어를 자유롭게 적어보세요. Markdown을 지원합니다."
            data-testid="note-body"
          />
          <div v-else class="mt-2 min-h-72 rounded-lg border border-stone-200 p-4 dark:border-stone-700">
            <MarkdownPreview :value="form.body" />
          </div>
        </UCard>

        <UCard>
          <template #header>
            <h2 class="text-sm font-extrabold">태그</h2>
          </template>
          <TagInput v-model="form.tags" />
        </UCard>
      </div>

      <aside class="space-y-4">
        <UCard>
          <template #header>
            <h2 class="text-sm font-extrabold">링크</h2>
          </template>
          <UFormField label="YouTube 또는 사이트 URL">
            <UInput v-model="form.url" icon="i-lucide-link" placeholder="https://..." />
          </UFormField>

          <div v-if="ytId" class="mt-3 overflow-hidden rounded-lg border border-stone-200 dark:border-stone-700">
            <iframe
              :src="`https://www.youtube.com/embed/${ytId}`"
              title="YouTube 미리보기"
              class="aspect-video w-full"
              loading="lazy"
              allowfullscreen
            />
          </div>
          <a
            v-else-if="domain"
            :href="normalizeUrl(form.url)"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-3 flex items-center gap-2 rounded-lg border border-stone-200 p-3 text-sm font-medium transition hover:border-primary/40 dark:border-stone-700"
          >
            <UIcon name="i-lucide-external-link" class="size-4 text-primary" />
            <span class="truncate">{{ domain }}</span>
          </a>
        </UCard>

        <UCard>
          <template #header>
            <div class="flex items-center justify-between">
              <h2 class="text-sm font-extrabold">연결된 노트</h2>
              <span class="text-xs text-stone-500">{{ note.links.length }}</span>
            </div>
          </template>

          <div v-if="note.links.length" class="space-y-2">
            <div
              v-for="link in note.links"
              :key="link.id"
              class="flex items-center gap-2 rounded-lg border border-stone-200 px-3 py-2 dark:border-stone-700"
            >
              <NuxtLink :to="`/notes/${link.id}`" class="min-w-0 flex-1 truncate text-sm font-medium hover:text-primary">
                {{ link.title }}
              </NuxtLink>
              <UButton icon="i-lucide-x" color="neutral" variant="ghost" size="xs" square aria-label="연결 해제" @click="removeLink(link.id)" />
            </div>
          </div>
          <p v-else class="text-sm text-stone-500 dark:text-stone-400">아직 연결된 노트가 없습니다.</p>

          <div class="mt-3 flex gap-2">
            <USelectMenu
              v-model="linkTarget"
              :items="candidates"
              value-key="value"
              searchable
              placeholder="노트 선택"
              class="min-w-0 flex-1"
              data-testid="note-link-select"
            />
            <UButton icon="i-lucide-plus" :disabled="!linkTarget" square aria-label="연결 추가" data-testid="note-add-link" @click="addLink" />
          </div>
        </UCard>

        <UCard v-if="note.backlinks.length">
          <template #header>
            <h2 class="text-sm font-extrabold">백링크</h2>
          </template>
          <div class="space-y-2">
            <NuxtLink
              v-for="backlink in note.backlinks"
              :key="backlink.id"
              :to="`/notes/${backlink.id}`"
              class="block rounded-lg border border-stone-200 px-3 py-2 text-sm font-medium transition hover:border-primary/40 dark:border-stone-700"
            >
              {{ backlink.title }}
            </NuxtLink>
          </div>
        </UCard>

        <UCard v-if="note.related.length">
          <template #header>
            <h2 class="text-sm font-extrabold">관련 노트</h2>
          </template>
          <div class="space-y-2">
            <NuxtLink
              v-for="related in note.related"
              :key="related.id"
              :to="`/notes/${related.id}`"
              class="block rounded-lg border border-stone-200 px-3 py-2 text-sm font-medium transition hover:border-primary/40 dark:border-stone-700"
            >
              {{ related.title }}
            </NuxtLink>
          </div>
        </UCard>
      </aside>
    </div>

    <UModal v-model:open="deleteOpen" title="노트 삭제" description="이 노트와 연결된 링크가 함께 삭제됩니다.">
      <template #content>
        <UCard>
          <p class="text-sm text-stone-600 dark:text-stone-300">
            정말 삭제할까요? 이 작업은 되돌릴 수 없습니다.
          </p>
          <div class="mt-4 flex justify-end gap-2">
            <UButton color="neutral" variant="ghost" @click="deleteOpen = false">취소</UButton>
            <UButton color="error" icon="i-lucide-trash-2" data-testid="note-delete-confirm" @click="remove">삭제</UButton>
          </div>
        </UCard>
      </template>
    </UModal>
  </div>
</template>
