<script setup lang="ts">
import type { Note } from '~~/shared/types'

const { t } = useI18n()
const { open } = useQuickCapture()
const toast = useToast()
const fileInput = ref<HTMLInputElement | null>(null)
const photoInput = ref<HTMLInputElement | null>(null)

const MAX_PHOTOS = 6

type PendingPhoto = {
  id: string
  file: File
  url: string
}

const state = reactive({
  body: '',
  tags: [] as string[],
  url: ''
})

const pendingPhotos = ref<PendingPhoto[]>([])
const saving = ref(false)
const ocrLoading = ref(false)
const ocrMessage = ref('')

const {
  loading: youtubeLoading,
  statusMessage: youtubeStatus,
  onUrlBlur: onYoutubeUrlBlur,
  flush: flushYoutubeTitle,
  reset: resetYoutubeTitle
} = useYoutubeTitleFill({
  url: () => state.url,
  body: () => state.body,
  setBody: (nextBody) => { state.body = nextBody },
  addedMessage: () => t('note.youtubeTitleAdded')
})

const {
  status: locationStatus,
  locate,
  reset: resetLocation,
  resolveForSave: resolveLocation
} = useCurrentLocation()

const locationMessage = computed(() => {
  if (locationStatus.value === 'ready') return t('capture.locationReady')
  if (locationStatus.value === 'unavailable') return t('capture.locationUnavailable')
  return t('capture.locationPending')
})

function clearPendingPhotos() {
  for (const photo of pendingPhotos.value) {
    URL.revokeObjectURL(photo.url)
  }
  pendingPhotos.value = []
}

watch(open, (value) => {
  if (!value) {
    resetYoutubeTitle()
    resetLocation()
    clearPendingPhotos()
    return
  }

  state.body = ''
  state.tags = []
  state.url = ''
  ocrMessage.value = ''
  resetYoutubeTitle()
  clearPendingPhotos()
  locate()
})

onBeforeUnmount(clearPendingPhotos)

function addPhotos(event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? []).filter(file => file.type.startsWith('image/'))
  const room = MAX_PHOTOS - pendingPhotos.value.length

  if (room <= 0) {
    toast.add({ title: t('capture.photoLimit'), color: 'warning', icon: 'i-lucide-image' })
    input.value = ''
    return
  }

  for (const file of files.slice(0, room)) {
    pendingPhotos.value.push({
      id: crypto.randomUUID(),
      file,
      url: URL.createObjectURL(file)
    })
  }

  if (files.length > room) {
    toast.add({ title: t('capture.photoLimit'), color: 'warning', icon: 'i-lucide-image' })
  }

  input.value = ''
}

function removePendingPhoto(id: string) {
  const index = pendingPhotos.value.findIndex(photo => photo.id === id)
  if (index === -1) return
  URL.revokeObjectURL(pendingPhotos.value[index]!.url)
  pendingPhotos.value.splice(index, 1)
}

async function save() {
  saving.value = true
  try {
    await flushYoutubeTitle()

    if (!state.body.trim()) {
      toast.add({ title: t('capture.bodyRequired'), color: 'error', icon: 'i-lucide-circle-alert' })
      return
    }

    const location = await resolveLocation()
    const note = await $fetch<Note>('/api/notes', {
      method: 'POST',
      body: {
        body: state.body,
        tags: state.tags,
        url: normalizeUrl(state.url),
        location
      }
    })

    let uploadFailures = 0
    for (const photo of pendingPhotos.value) {
      try {
        const blob = await fileToResizedBlob(photo.file)
        const formData = new FormData()
        formData.append('file', blob, 'photo.jpg')
        await $fetch(`/api/notes/${note.id}/attachments`, {
          method: 'POST',
          body: formData
        })
      } catch {
        uploadFailures += 1
      }
    }

    clearPendingPhotos()

    if (uploadFailures) {
      toast.add({
        title: t('capture.photoUploadPartial'),
        color: 'warning',
        icon: 'i-lucide-circle-alert'
      })
    } else {
      toast.add({ title: t('toast.saved'), color: 'success', icon: 'i-lucide-check' })
    }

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
      <UCard
        :ui="{ root: 'flex min-h-0 flex-1 flex-col', body: 'min-h-0 flex-1 overflow-y-auto p-4 sm:p-6', footer: 'shrink-0' }"
      >
        <template #header>
          <div>
            <h2 class="text-base font-bold">{{ t('capture.title') }}</h2>
            <p class="mt-0.5 text-xs text-stone-500 dark:text-stone-400">{{ t('capture.description') }}</p>
          </div>
        </template>
        <form id="quick-capture-form" class="space-y-4" @submit.prevent="save">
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
              inputmode="url"
              autocomplete="url"
              autocorrect="off"
              autocapitalize="none"
              spellcheck="false"
              :loading="youtubeLoading"
              :placeholder="t('capture.urlPlaceholder')"
              data-testid="quick-capture-url"
              @blur="onYoutubeUrlBlur"
            />
            <p
              v-if="youtubeStatus"
              role="status"
              aria-live="polite"
              class="mt-1.5 text-xs text-stone-500 dark:text-stone-400"
              data-testid="quick-capture-youtube-status"
            >
              {{ youtubeStatus }}
            </p>
          </UFormField>

          <UFormField :label="t('capture.tags')">
            <TagInput v-model="state.tags" class="w-full" />
          </UFormField>

          <UFormField :label="t('capture.photos')">
            <div class="flex flex-wrap items-center gap-2">
              <UButton
                type="button"
                color="neutral"
                variant="subtle"
                icon="i-lucide-image-plus"
                :label="t('capture.addPhotos')"
                data-testid="quick-capture-photo-add"
                @click="photoInput?.click()"
              />
              <span class="text-xs text-stone-500 dark:text-stone-400">{{ t('capture.photoHint') }}</span>
            </div>
            <input
              ref="photoInput"
              type="file"
              accept="image/*"
              multiple
              class="hidden"
              data-testid="quick-capture-photo-input"
              @change="addPhotos"
            >
            <div v-if="pendingPhotos.length" class="mt-2 grid grid-cols-3 gap-2">
              <div
                v-for="photo in pendingPhotos"
                :key="photo.id"
                class="relative overflow-hidden rounded-lg border border-stone-200 dark:border-stone-700"
                data-testid="quick-capture-photo"
              >
                <img :src="photo.url" alt="" class="aspect-square w-full object-cover">
                <UButton
                  icon="i-lucide-x"
                  color="error"
                  variant="solid"
                  size="xs"
                  square
                  class="absolute right-1 top-1"
                  :aria-label="t('capture.removePhoto')"
                  @click="removePendingPhoto(photo.id)"
                />
              </div>
            </div>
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

          <p
            role="status"
            class="flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400"
            data-testid="quick-capture-location"
            :data-status="locationStatus"
          >
            <UIcon
              :name="locationStatus === 'unavailable' ? 'i-lucide-map-pin-off' : 'i-lucide-map-pin'"
              class="size-3.5 shrink-0"
              :class="{ 'text-primary': locationStatus === 'ready' }"
            />
            {{ locationMessage }}
          </p>
        </form>

        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton
              type="button"
              color="neutral"
              variant="ghost"
              :label="t('common.cancel')"
              @click="open = false"
            />
            <UButton
              type="submit"
              form="quick-capture-form"
              icon="i-lucide-plus"
              :label="t('common.save')"
              :loading="saving"
              data-testid="quick-capture-save"
            />
          </div>
        </template>
      </UCard>
    </template>
  </UModal>
</template>
