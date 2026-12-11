<script setup lang="ts">
import type { Assembly, AssemblyStatus, Note } from '~~/shared/types'

const { t, locale } = useI18n()
const { assemblyStatusOptions } = useLabels()
const route = useRoute()
const toast = useToast()
const id = computed(() => String(route.params.id))

const { data: assembly, refresh, error } = await useFetch<Assembly>(
  () => `/api/assemblies/${id.value}`
)

watch(id, () => {
  refresh()
})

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

  if (locale.value === 'en') {
    return [
      'Review this assembly and refine the product plan.',
      '',
      `Assembly: ${assembly.value.title}`,
      `Summary: ${assembly.value.summary}`,
      '',
      'Current brief:',
      assembly.value.brief || '(empty)',
      '',
      'Included notes:',
      notes || '(none)',
      '',
      'First search the notes for evidence, then structure: problem → user → core loop → edge → risks → next steps.',
      'Use create_assembly or update_note tools to save if needed.'
    ].join('\n')
  }

  return [
    '다음 조립을 검토하고 제품 계획을 더 구체화해줘.',
    '',
    `조립: ${assembly.value.title}`,
    `요약: ${assembly.value.summary}`,
    '',
    '현재 브리프:',
    assembly.value.brief || '(비어 있음)',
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
    toast.add({ title: t('assemblies.nameRequired'), color: 'error' })
    return
  }

  saving.value = true
  try {
    await $fetch(`/api/assemblies/${id.value}`, {
      method: 'PATCH',
      body: form
    })
    await refresh()
    toast.add({ title: t('toast.saved'), color: 'success', icon: 'i-lucide-check' })
  } catch (err) {
    toast.add({ title: t('toast.saveFailed'), description: errorMessage(err), color: 'error' })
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
    toast.add({ title: t('toast.addFailed'), description: errorMessage(err), color: 'error' })
  }
}

async function removeNote(noteId: string) {
  try {
    await $fetch(`/api/assemblies/${id.value}/notes/${noteId}`, { method: 'DELETE' })
    await refresh()
  } catch (err) {
    toast.add({ title: t('toast.removeFailed'), description: errorMessage(err), color: 'error' })
  }
}

function applyTemplate() {
  if (form.brief.trim()) {
    toast.add({ title: t('assembly.templateExists'), color: 'warning' })
    return
  }
  form.brief = t('brief.template')
}

function askAgent() {
  navigateTo({ path: '/chat', query: { prompt: agentPrompt.value } })
}

async function remove() {
  try {
    await $fetch(`/api/assemblies/${id.value}`, { method: 'DELETE' })
    toast.add({ title: t('toast.deleted'), color: 'success' })
    await navigateTo('/assemblies')
  } catch (err) {
    toast.add({ title: t('toast.deleteFailed'), description: errorMessage(err), color: 'error' })
  }
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <UButton to="/assemblies" icon="i-lucide-arrow-left" :label="t('assembly.back')" color="neutral" variant="ghost" data-testid="assembly-back" />
      <div v-if="assembly" class="flex flex-wrap items-center gap-2">
        <UButton icon="i-lucide-sparkles" :label="t('assembly.agent')" color="neutral" variant="subtle" data-testid="assembly-agent" @click="askAgent" />
        <UButton icon="i-lucide-trash-2" color="error" variant="ghost" square :aria-label="t('common.delete')" @click="deleteOpen = true" />
        <UButton icon="i-lucide-check" :label="t('common.save')" :loading="saving" :disabled="!dirty" data-testid="assembly-save" @click="save" />
      </div>
    </div>

    <UAlert
      v-if="error"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="t('assembly.error')"
      :description="errorMessage(error)"
    />

    <div v-else-if="assembly" class="grid gap-5 lg:grid-cols-3">
      <div class="space-y-4 lg:col-span-2">
        <UCard>
          <UInput v-model="form.title" size="lg" class="w-full text-lg font-bold" :placeholder="t('assemblies.name')" data-testid="assembly-title" />

          <div class="mt-3 grid gap-3 sm:grid-cols-2">
            <USelect v-model="form.status" :items="assemblyStatusOptions" />
            <div class="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
              <span>{{ t('assembly.createdAt', { date: formatDate(assembly.createdAt, locale) }) }}</span>
              <span>·</span>
              <span>{{ t('assembly.noteCount', { count: assembly.notes.length }) }}</span>
            </div>
          </div>

          <UFormField :label="t('assemblies.summary')" class="mt-4">
            <UTextarea v-model="form.summary" :rows="3" class="w-full" :placeholder="t('assemblies.summaryPlaceholder')" data-testid="assembly-summary" />
          </UFormField>
        </UCard>

        <UCard>
          <template #header>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 class="text-sm font-extrabold">{{ t('assembly.brief') }}</h2>
              <div class="flex items-center gap-1">
                <UButton icon="i-lucide-layout-template" :label="t('assembly.template')" color="neutral" variant="ghost" size="xs" @click="applyTemplate" />
                <UButton
                  :icon="preview ? 'i-lucide-pencil' : 'i-lucide-eye'"
                  :label="preview ? t('common.edit') : t('common.preview')"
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
            class="w-full font-mono text-sm"
            :placeholder="t('assembly.briefPlaceholder')"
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
              <h2 class="text-sm font-extrabold">{{ t('assembly.includedNotes') }}</h2>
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
              <UButton icon="i-lucide-x" color="neutral" variant="ghost" size="xs" square :aria-label="t('assembly.remove')" @click="removeNote(note.id)" />
            </div>
          </div>
          <p v-else class="text-sm text-stone-500 dark:text-stone-400">{{ t('assembly.noNotes') }}</p>

          <div class="mt-3 flex gap-2">
            <USelectMenu
              v-model="noteTarget"
              :items="candidates"
              value-key="value"
              searchable
              :placeholder="t('assembly.selectNote')"
              class="min-w-0 flex-1"
              data-testid="assembly-note-select"
            />
            <UButton icon="i-lucide-plus" :disabled="!noteTarget" square :aria-label="t('assembly.add')" data-testid="assembly-add-note" @click="addNote" />
          </div>
        </UCard>

        <UCard>
          <template #header>
            <h2 class="text-sm font-extrabold">{{ t('assembly.tipTitle') }}</h2>
          </template>
          <p class="text-sm leading-6 text-stone-600 dark:text-stone-400">{{ t('assembly.tip') }}</p>
          <UButton class="mt-3" icon="i-lucide-sparkles" :label="t('assembly.askAgent')" block color="neutral" variant="subtle" @click="askAgent" />
        </UCard>
      </aside>
    </div>

    <UModal v-model:open="deleteOpen" :title="t('assembly.deleteTitle')" :description="t('assembly.deleteDescription')">
      <template #content>
        <UCard>
          <p class="text-sm text-stone-600 dark:text-stone-300">{{ t('assembly.deleteConfirm') }}</p>
          <div class="mt-4 flex justify-end gap-2">
            <UButton color="neutral" variant="ghost" :label="t('common.cancel')" @click="deleteOpen = false" />
            <UButton color="error" icon="i-lucide-trash-2" :label="t('common.delete')" @click="remove" />
          </div>
        </UCard>
      </template>
    </UModal>
  </div>
</template>
