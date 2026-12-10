<script setup lang="ts">
import type { Assembly, AssemblyStatus, Note } from '~~/shared/types'

const route = useRoute()
const toast = useToast()
const id = computed(() => String(route.params.id))

const { data: assembly, refresh, error } = await useFetch<Assembly>(
  () => `/api/assemblies/${id.value}`,
  { key: 'assembly-detail' }
)

const form = reactive({
  title: '',
  summary: '',
  brief: '',
  status: 'draft' as AssemblyStatus
})

const savedSnapshot = ref('')
const saving = ref(false)
const preview = ref(false)
const deleteOpen = ref(false)
const noteTarget = ref('')

function snapshot() {
  return JSON.stringify({
    title: form.title,
    summary: form.summary,
    brief: form.brief,
    status: form.status
  })
}

function syncForm(value: Assembly) {
  form.title = value.title
  form.summary = value.summary
  form.brief = value.brief
  form.status = value.status
  savedSnapshot.value = snapshot()
}

watch(assembly, (value) => {
  if (value) syncForm(value)
}, { immediate: true })

const dirty = computed(() => snapshot() !== savedSnapshot.value)

const { data: allNotes } = await useFetch<{ notes: Note[] }>('/api/notes', {
  key: 'assembly-note-candidates',
  query: { limit: 200 }
})

const candidates = computed(() => {
  const included = new Set((assembly.value?.notes ?? []).map(item => item.id))
  return (allNotes.value?.notes ?? [])
    .filter(item => !included.has(item.id))
    .map(item => ({ label: item.title, value: item.id }))
})

const agentPrompt = computed(() => {
  if (!assembly.value) return ''
  const notes = assembly.value.notes
    .map(note => `- ${note.title} (${note.id})`)
    .join('\n')

  return [
    '다음 조립을 검토하고 제품 계획을 더 구체화해줘.',
    '',
    `조립: ${assembly.value.title}`,
    `요약: ${assembly.value.summary}`,
    '',
    '현재 브리프:',
    assembly.value.brief || '(아직 비어 있음)',
    '',
    '포함된 노트:',
    notes || '(없음)',
    '',
    '먼저 노트를 검색해 근거를 확인하고, 문제 → 대상 사용자 → 핵심 루프 → 차별점 → 리스크 → 다음 단계 순서로 정리해줘.',
    '필요하면 create_assembly나 update_note 도구로 저장도 도와줘.'
  ].join('\n')
})

async function save() {
  if (!form.title.trim()) {
    toast.add({ title: '조립 이름을 입력하세요.', color: 'error' })
    return
  }

  saving.value = true
  try {
    await $fetch(`/api/assemblies/${id.value}`, {
      method: 'PATCH',
      body: form
    })
    await refresh()
    toast.add({ title: '조립을 저장했습니다.', color: 'success', icon: 'i-lucide-check' })
  } catch (err) {
    toast.add({ title: '저장하지 못했습니다.', description: errorMessage(err), color: 'error' })
  } finally {
    saving.value = false
  }
}

async function addNote() {
  if (!noteTarget.value) return
  try {
    await $fetch(`/api/assemblies/${id.value}/notes`, {
      method: 'POST',
      body: { noteId: noteTarget.value }
    })
    noteTarget.value = ''
    await refresh()
  } catch (err) {
    toast.add({ title: '노트를 추가하지 못했습니다.', description: errorMessage(err), color: 'error' })
  }
}

async function removeNote(noteId: string) {
  try {
    await $fetch(`/api/assemblies/${id.value}/notes/${noteId}`, { method: 'DELETE' })
    await refresh()
  } catch (err) {
    toast.add({ title: '노트를 제거하지 못했습니다.', description: errorMessage(err), color: 'error' })
  }
}

function applyTemplate() {
  if (form.brief.trim()) {
    toast.add({ title: '이미 브리프가 있습니다.', description: '비어 있을 때만 템플릿을 넣을 수 있습니다.', color: 'warning' })
    return
  }
  form.brief = BRIEF_TEMPLATE
}

function askAgent() {
  navigateTo({ path: '/chat', query: { prompt: agentPrompt.value } })
}

async function remove() {
  try {
    await $fetch(`/api/assemblies/${id.value}`, { method: 'DELETE' })
    toast.add({ title: '조립을 삭제했습니다.', color: 'success' })
    await navigateTo('/assemblies')
  } catch (err) {
    toast.add({ title: '삭제하지 못했습니다.', description: errorMessage(err), color: 'error' })
  }
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <UButton to="/assemblies" icon="i-lucide-arrow-left" label="조립실" color="neutral" variant="ghost" />
      <div v-if="assembly" class="flex flex-wrap items-center gap-2">
        <UButton icon="i-lucide-sparkles" label="에이전트에게 검토 요청" color="neutral" variant="subtle" data-testid="assembly-agent" @click="askAgent" />
        <UButton icon="i-lucide-trash-2" color="error" variant="ghost" square aria-label="삭제" @click="deleteOpen = true" />
        <UButton icon="i-lucide-check" label="저장" :loading="saving" :disabled="!dirty" data-testid="assembly-save" @click="save" />
      </div>
    </div>

    <UAlert
      v-if="error"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      title="조립을 불러오지 못했습니다."
      :description="errorMessage(error)"
    />

    <div v-else-if="assembly" class="grid gap-5 lg:grid-cols-3">
      <div class="space-y-4 lg:col-span-2">
        <UCard>
          <UInput
            v-model="form.title"
            size="lg"
            class="text-lg font-bold"
            placeholder="조립 이름"
            data-testid="assembly-title"
          />

          <div class="mt-3 grid gap-3 sm:grid-cols-2">
            <USelect v-model="form.status" :items="ASSEMBLY_STATUS_OPTIONS" />
            <div class="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
              <span>{{ formatDate(assembly.createdAt) }} 생성</span>
              <span>·</span>
              <span>노트 {{ assembly.notes.length }}개</span>
            </div>
          </div>

          <UFormField label="요약" class="mt-4">
            <UTextarea v-model="form.summary" :rows="3" placeholder="이 조립이 만들려는 제품을 한두 문장으로." data-testid="assembly-summary" />
          </UFormField>
        </UCard>

        <UCard>
          <template #header>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 class="text-sm font-extrabold">제품 브리프</h2>
              <div class="flex items-center gap-1">
                <UButton icon="i-lucide-layout-template" label="템플릿" color="neutral" variant="ghost" size="xs" @click="applyTemplate" />
                <UButton
                  :icon="preview ? 'i-lucide-pencil' : 'i-lucide-eye'"
                  :label="preview ? '편집' : '미리보기'"
                  color="neutral"
                  variant="ghost"
                  size="xs"
                  @click="preview = !preview"
                />
              </div>
            </div>
          </template>

          <UTextarea
            v-if="!preview"
            v-model="form.brief"
            :rows="20"
            class="font-mono text-sm"
            placeholder="문제, 대상 사용자, 핵심 루프, 차별점, 리스크, 다음 단계를 적어보세요."
            data-testid="assembly-brief"
          />
          <div v-else class="min-h-80 rounded-lg border border-stone-200 p-4 dark:border-stone-700">
            <MarkdownPreview :value="form.brief" />
          </div>
        </UCard>
      </div>

      <aside class="space-y-4">
        <UCard>
          <template #header>
            <div class="flex items-center justify-between">
              <h2 class="text-sm font-extrabold">포함된 노트</h2>
              <span class="text-xs text-stone-500">{{ assembly.notes.length }}</span>
            </div>
          </template>

          <div v-if="assembly.notes.length" class="space-y-2">
            <div
              v-for="note in assembly.notes"
              :key="note.id"
              class="flex items-center gap-2 rounded-lg border border-stone-200 px-3 py-2 dark:border-stone-700"
            >
              <NuxtLink :to="`/notes/${note.id}`" class="min-w-0 flex-1 truncate text-sm font-medium hover:text-primary">
                {{ note.title }}
              </NuxtLink>
              <UButton icon="i-lucide-x" color="neutral" variant="ghost" size="xs" square aria-label="조립에서 제거" @click="removeNote(note.id)" />
            </div>
          </div>
          <p v-else class="text-sm text-stone-500 dark:text-stone-400">아직 포함된 노트가 없습니다.</p>

          <div class="mt-3 flex gap-2">
            <USelectMenu
              v-model="noteTarget"
              :items="candidates"
              value-key="value"
              searchable
              placeholder="노트 선택"
              class="min-w-0 flex-1"
              data-testid="assembly-note-select"
            />
            <UButton icon="i-lucide-plus" :disabled="!noteTarget" square aria-label="노트 추가" data-testid="assembly-add-note" @click="addNote" />
          </div>
        </UCard>

        <UCard>
          <template #header>
            <h2 class="text-sm font-extrabold">에이전트 팁</h2>
          </template>
          <p class="text-sm leading-6 text-stone-600 dark:text-stone-400">
            브리프가 비어 있어도 괜찮습니다. 에이전트가 노트를 검색해 문제·대상·핵심 루프·리스크를 초안으로 잡아줍니다.
          </p>
          <UButton class="mt-3" icon="i-lucide-sparkles" label="조립 검토 요청" block color="neutral" variant="subtle" @click="askAgent" />
        </UCard>
      </aside>
    </div>

    <UModal v-model:open="deleteOpen" title="조립 삭제" description="브리프와 노트 연결이 함께 삭제됩니다.">
      <template #content>
        <UCard>
          <p class="text-sm text-stone-600 dark:text-stone-300">
            정말 삭제할까요? 노트 자체는 삭제되지 않습니다.
          </p>
          <div class="mt-4 flex justify-end gap-2">
            <UButton color="neutral" variant="ghost" @click="deleteOpen = false">취소</UButton>
            <UButton color="error" icon="i-lucide-trash-2" @click="remove">삭제</UButton>
          </div>
        </UCard>
      </template>
    </UModal>
  </div>
</template>
