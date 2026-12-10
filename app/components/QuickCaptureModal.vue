<script setup lang="ts">
import type { Note } from '~~/shared/types'

const { open } = useQuickCapture()
const toast = useToast()
const fileInput = ref<HTMLInputElement | null>(null)

const state = reactive({
  title: '',
  body: '',
  type: 'idea' as Note['type'],
  tags: [] as string[],
  url: ''
})

const saving = ref(false)
const ocrLoading = ref(false)
const ocrMessage = ref('')

watch(open, (value) => {
  if (!value) return
  state.title = ''
  state.body = ''
  state.type = 'idea'
  state.tags = []
  state.url = ''
  ocrMessage.value = ''
})

async function save() {
  if (!state.title.trim()) {
    toast.add({ title: '제목을 입력하세요.', color: 'error', icon: 'i-lucide-circle-alert' })
    return
  }

  saving.value = true
  try {
    const note = await $fetch<Note>('/api/notes', {
      method: 'POST',
      body: {
        ...state,
        url: normalizeUrl(state.url)
      }
    })
    toast.add({ title: '아이디어를 저장했습니다.', color: 'success', icon: 'i-lucide-check' })
    open.value = false
    await navigateTo(`/notes/${note.id}`)
  } catch (error) {
    toast.add({
      title: '저장하지 못했습니다.',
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
    ocrMessage.value = 'OCR로 텍스트를 채웠습니다. 내용을 확인한 뒤 저장하세요.'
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
    title="새 아이디어"
    description="지금 떠오른 생각을 짧게 남겨두세요. 나중에 다듬어도 됩니다."
    :ui="{ content: 'sm:max-w-xl' }"
  >
    <template #content>
      <UCard>
        <form class="space-y-4" @submit.prevent="save">
          <UFormField label="제목" required>
            <UInput
              v-model="state.title"
              placeholder="한 줄로 요약"
              autofocus
              data-testid="quick-capture-title"
            />
          </UFormField>

          <UFormField label="메모">
            <UTextarea
              v-model="state.body"
              :rows="6"
              placeholder="떠오른 대로 적어보세요."
              data-testid="quick-capture-body"
            />
          </UFormField>

          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField label="유형">
              <USelect v-model="state.type" :items="TYPE_OPTIONS" />
            </UFormField>
            <UFormField label="링크">
              <UInput
                v-model="state.url"
                icon="i-lucide-link"
                placeholder="YouTube 또는 사이트 URL"
                data-testid="quick-capture-url"
              />
            </UFormField>
          </div>

          <UFormField label="태그">
            <TagInput v-model="state.tags" />
          </UFormField>

          <div class="flex flex-wrap items-center gap-2">
            <UButton
              type="button"
              color="neutral"
              variant="subtle"
              icon="i-lucide-camera"
              :loading="ocrLoading"
              data-testid="quick-capture-ocr"
              @click="fileInput?.click()"
            >
              종이 메모 촬영
            </UButton>
            <input
              ref="fileInput"
              type="file"
              accept="image/*"
              capture="environment"
              class="hidden"
              @change="onFileChange"
            >
            <span class="text-xs text-stone-500 dark:text-stone-400">
              사진에서 텍스트를 추출합니다. 저장 전에 확인하세요.
            </span>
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
              @click="open = false"
            >
              취소
            </UButton>
            <UButton
              type="submit"
              icon="i-lucide-plus"
              :loading="saving"
              data-testid="quick-capture-save"
            >
              저장
            </UButton>
          </div>
        </form>
      </UCard>
    </template>
  </UModal>
</template>
