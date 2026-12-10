<script setup lang="ts">
import type { Note } from '~~/shared/types'

const { t } = useI18n()
const { open } = useQuickCapture()
const toast = useToast()
const fileInput = ref<HTMLInputElement | null>(null)

const state = reactive({
  body: '',
  tags: [] as string[],
  url: ''
})

const saving = ref(false)
const ocrLoading = ref(false)
const ocrMessage = ref('')

watch(open, (value) => {
  if (!value) return
  state.body = ''
  state.tags = []
  state.url = ''
  ocrMessage.value = ''
})

async function save() {
  if (!state.body.trim()) {
    toast.add({ title: t('capture.bodyRequired'), color: 'error', icon: 'i-lucide-circle-alert' })
    return
  }

  saving.value = true
  try {
    const note = await $fetch<Note>('/api/notes', {
      method: 'POST',
      body: {
        body: state.body,
        tags: state.tags,
        url: normalizeUrl(state.url)
      }
    })
    toast.add({ title: t('toast.saved'), color: 'success', icon: 'i-lucide-check' })
    open.value = false
    await navigateTo(`/notes/${note.id}`)
  } catch (error) {
    toast.add({
      title: t('toast.saveFailed'),
      description: errorMessage(error),
      color: 'error',
      icon: 'i-lucide-circle-alert'
    })
  } finally {
    saving.value = false
  }
}

async function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  ocrLoading.value = true
  ocrMessage.value = ''
  try {
    const image = await fileToResizedDataUrl(file)
    const result = await $fetch<{ text: string }>('/api/ocr', {
      method: 'POST',
      body: { image }
    })
    state.body = state.body.trim() ? `${state.body.trim()}\n\n${result.text}` : result.text
    ocrMessage.value = t('capture.ocrDone')
  } catch (error) {
    ocrMessage.value = errorMessage(error)
  } finally {
    ocrLoading.value = false
    input.value = ''
  }
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="t('capture.title')"
    :description="t('capture.description')"
    :ui="{ content: 'w-[calc(100vw-2rem)] sm:max-w-2xl' }"
  >
    <template #content>
      <UCard :ui="{ body: 'p-4 sm:p-6' }">
        <template #header>
          <div>
            <h2 class="text-base font-bold">{{ t('capture.title') }}</h2>
            <p class="mt-0.5 text-xs text-stone-500 dark:text-stone-400">{{ t('capture.description') }}</p>
          </div>
        </template>
        <form class="space-y-4" @submit.prevent="save">
          <UFormField :label="t('capture.body')" required>
            <UTextarea
              v-model="state.body"
              :rows="7"
              class="w-full"
              :placeholder="t('capture.bodyPlaceholder')"
              autofocus
              data-testid="quick-capture-body"
            />
          </UFormField>

          <UFormField :label="t('capture.url')">
            <UInput
              v-model="state.url"
              icon="i-lucide-link"
              class="w-full"
              :placeholder="t('capture.urlPlaceholder')"
              data-testid="quick-capture-url"
            />
          </UFormField>

          <UFormField :label="t('capture.tags')">
            <TagInput v-model="state.tags" class="w-full" />
          </UFormField>

          <div class="flex flex-wrap items-center gap-2">
            <UButton
              type="button"
              color="neutral"
              variant="subtle"
              icon="i-lucide-camera"
              :label="t('capture.ocr')"
              :loading="ocrLoading"
              data-testid="quick-capture-ocr"
              @click="fileInput?.click()"
            />
            <input
              ref="fileInput"
              type="file"
              accept="image/*"
              capture="environment"
              class="hidden"
              @change="onFileChange"
            >
            <span class="text-xs text-stone-500 dark:text-stone-400">{{ t('capture.ocrHint') }}</span>
          </div>

          <UAlert
            v-if="ocrMessage"
            color="info"
            variant="subtle"
            :title="ocrMessage"
          />

          <div class="flex justify-end gap-2 pt-1">
            <UButton
              type="button"
              color="neutral"
              variant="ghost"
              :label="t('common.cancel')"
              @click="open = false"
            />
            <UButton
              type="submit"
              icon="i-lucide-plus"
              :label="t('common.save')"
              :loading="saving"
              data-testid="quick-capture-save"
            />
          </div>
        </form>
      </UCard>
    </template>
  </UModal>
</template>
