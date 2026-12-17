<script setup lang="ts">
import type { Assembly, Note, NoteDetail, NoteStatus } from '~~/shared/types'

const { t, locale } = useI18n()
const { statusOptions } = useLabels()
const route = useRoute()
const toast = useToast()
const id = computed(() => String(route.params.id))

const { data: note, refresh, error } = await useFetch<NoteDetail>(
  () => `/api/notes/${id.value}`
)

watch(id, () => {
  refresh()
})

const form = reactive({
  body: '',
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
const photoInput = ref<HTMLInputElement | null>(null)
const uploadingPhoto = ref(false)
const viewerIndex = ref<number | null>(null)
const viewerOpen = computed({
  get: () => viewerIndex.value !== null,
  set: (value) => { if (!value) viewerIndex.value = null }
})
const viewerPhoto = computed(() =>
  viewerIndex.value === null ? null : note.value?.attachments[viewerIndex.value] ?? null
)

function stepViewer(delta: number) {
  const total = note.value?.attachments.length ?? 0
  if (viewerIndex.value === null || total < 2) return
  viewerIndex.value = (viewerIndex.value + delta + total) % total
}

function snapshot() {
  return JSON.stringify({
    body: form.body,
    status: form.status,
    tags: [...form.tags].sort(),
    url: form.url,
    favorite: form.favorite
  })
}

function syncForm(value: NoteDetail) {
  form.body = value.body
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
  if (!form.body.trim()) {
    toast.add({ title: t('capture.bodyRequired'), color: 'error', icon: 'i-lucide-circle-alert' })
    return
  }

  saving.value = true
  try {
    await $fetch(`/api/notes/${id.value}`, {
      method: 'PATCH',
      body: {
        body: form.body,
        status: form.status,
        tags: form.tags,
        url: normalizeUrl(form.url)
      }
    })
    await refresh()
    toast.add({ title: t('toast.saved'), color: 'success', icon: 'i-lucide-check' })
  } catch (err) {
    toast.add({ title: t('toast.saveFailed'), description: errorMessage(err), color: 'error', icon: 'i-lucide-circle-alert' })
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
    toast.add({ title: t('toast.favoriteFailed'), description: errorMessage(err), color: 'error' })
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
    toast.add({ title: t('toast.linked'), color: 'success', icon: 'i-lucide-link' })
  } catch (err) {
    toast.add({ title: t('toast.linkFailed'), description: errorMessage(err), color: 'error' })
  }
}

async function removeLink(targetId: string) {
  try {
    await $fetch(`/api/notes/${id.value}/links/${targetId}`, { method: 'DELETE' })
    await refresh()
  } catch (err) {
    toast.add({ title: t('toast.unlinkFailed'), description: errorMessage(err), color: 'error' })
  }
}

async function onPhotoSelected(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  uploadingPhoto.value = true
  try {
    const blob = await fileToResizedBlob(file)
    const body = new FormData()
    body.append('file', blob, 'photo.jpg')
    await $fetch(`/api/notes/${id.value}/attachments`, { method: 'POST', body })
    await refresh()
    toast.add({ title: t('note.photoAdded'), color: 'success', icon: 'i-lucide-image' })
  } catch (err) {
    toast.add({ title: t('note.photoFailed'), description: errorMessage(err), color: 'error', icon: 'i-lucide-circle-alert' })
  } finally {
    uploadingPhoto.value = false
    target.value = ''
  }
}

async function removeAttachment(attachmentId: string) {
  try {
    await $fetch(`/api/notes/${id.value}/attachments/${attachmentId}`, { method: 'DELETE' })
    await refresh()
    toast.add({ title: t('note.photoDeleted'), color: 'success', icon: 'i-lucide-trash-2' })
  } catch (err) {
    toast.add({ title: t('note.photoDeleteFailed'), description: errorMessage(err), color: 'error' })
  }
}

async function createAssembly() {
  try {
    const assembly = await $fetch<Assembly>('/api/assemblies', {
      method: 'POST',
      body: {
        title: note.value?.title ?? 'Idea',
        summary: '',
        noteIds: [id.value]
      }
    })
    await navigateTo(`/assemblies/${assembly.id}`)
  } catch (err) {
    toast.add({ title: t('toast.createFailed'), description: errorMessage(err), color: 'error' })
  }
}

async function remove() {
  try {
    await $fetch(`/api/notes/${id.value}`, { method: 'DELETE' })
    toast.add({ title: t('toast.deleted'), color: 'success', icon: 'i-lucide-trash-2' })
    await navigateTo('/notes')
  } catch (err) {
    toast.add({ title: t('toast.deleteFailed'), description: errorMessage(err), color: 'error' })
  }
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <UButton to="/notes" icon="i-lucide-arrow-left" :label="t('note.back')" color="neutral" variant="ghost" data-testid="note-back" />
      <div v-if="note" class="flex flex-wrap items-center gap-2">
        <UButton
          :icon="form.favorite ? 'i-lucide-star' : 'i-lucide-star-off'"
          :color="form.favorite ? 'warning' : 'neutral'"
          :variant="form.favorite ? 'soft' : 'ghost'"
          square
          :aria-label="t('common.favorite')"
          @click="toggleFavorite"
        />
        <UButton icon="i-lucide-blocks" :label="t('note.assemble')" color="neutral" variant="subtle" @click="createAssembly" />
        <UButton icon="i-lucide-trash-2" color="error" variant="ghost" square :aria-label="t('common.delete')" data-testid="note-delete" @click="deleteOpen = true" />
        <UButton icon="i-lucide-check" :label="t('common.save')" :loading="saving" :disabled="!dirty" data-testid="note-save" @click="save" />
      </div>
    </div>

    <UAlert
      v-if="error"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="t('note.error')"
      :description="errorMessage(error)"
    />

    <div v-else-if="note" class="grid gap-5 lg:grid-cols-3">
      <div class="space-y-4 lg:col-span-2">
        <UCard>
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div class="min-w-0">
              <h1 class="text-xl font-extrabold sm:text-2xl" data-testid="note-title-display">{{ note.title }}</h1>
              <p class="mt-1 text-xs text-stone-400">{{ t('note.titleHint') }}</p>
            </div>
            <USelect v-model="form.status" :items="statusOptions" class="w-32 shrink-0" />
          </div>

          <div class="mt-3 flex flex-wrap items-center gap-2">
            <UButton
              :icon="preview ? 'i-lucide-pencil' : 'i-lucide-eye'"
              :label="preview ? t('common.edit') : t('common.preview')"
              color="neutral"
              variant="ghost"
              size="sm"
              @click="preview = !preview"
            />
            <span class="text-xs text-stone-500 dark:text-stone-400" data-testid="note-save-state">
              {{ dirty ? t('note.dirty') : t('note.saved') }}
            </span>
            <span class="ml-auto text-xs text-stone-400">{{ t('note.createdAt', { date: formatDate(note.createdAt, locale) }) }}</span>
          </div>

          <UTextarea
            v-if="!preview"
            v-model="form.body"
            :rows="18"
            class="mt-2 w-full font-mono text-sm"
            :placeholder="t('note.bodyPlaceholder')"
            data-testid="note-body"
          />
          <div v-else class="mt-2 min-h-72 rounded-lg border border-stone-200 p-4 dark:border-stone-700">
            <MarkdownPreview :value="form.body" />
          </div>
        </UCard>

        <UCard>
          <template #header>
            <h2 class="text-sm font-extrabold">{{ t('note.tags') }}</h2>
          </template>
          <TagInput v-model="form.tags" class="w-full" />
        </UCard>

        <UCard>
          <template #header>
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-sm font-extrabold">{{ t('note.photos') }}</h2>
              <UButton
                icon="i-lucide-image-plus"
                :label="t('note.addPhoto')"
                size="sm"
                variant="subtle"
                :loading="uploadingPhoto"
                data-testid="note-photo-add"
                @click="photoInput?.click()"
              />
            </div>
          </template>

          <input
            ref="photoInput"
            type="file"
            accept="image/*"
            class="hidden"
            data-testid="note-photo-input"
            @change="onPhotoSelected"
          >

          <div v-if="note.attachments.length" class="flex flex-wrap gap-2">
            <div
              v-for="attachment in note.attachments"
              :key="attachment.id"
              class="group relative size-20 overflow-hidden rounded-lg border border-stone-200 sm:size-24 dark:border-stone-700"
              data-testid="note-attachment"
            >
              <button
                type="button"
                class="block size-full cursor-zoom-in"
                :aria-label="t('note.photoEnlarge')"
                data-testid="note-photo-open"
                @click="viewerIndex = note.attachments.indexOf(attachment)"
              >
                <img
                  :src="attachment.url"
                  :alt="`${note.title} photo`"
                  class="size-full object-cover"
                  loading="lazy"
                  decoding="async"
                >
              </button>
              <UButton
                icon="i-lucide-x"
                color="error"
                variant="solid"
                size="xs"
                square
                class="absolute right-1 top-1"
                :aria-label="t('note.photoDelete')"
                data-testid="note-photo-delete"
                @click="removeAttachment(attachment.id)"
              />
            </div>
          </div>
          <p v-else class="text-sm text-stone-500 dark:text-stone-400">{{ t('note.noPhotos') }}</p>
          <p class="mt-2 text-xs text-stone-400">{{ t('note.photoLimit') }}</p>
        </UCard>
      </div>

      <aside class="space-y-4">
        <UCard>
          <template #header>
            <h2 class="text-sm font-extrabold">{{ t('note.url') }}</h2>
          </template>
          <UInput v-model="form.url" icon="i-lucide-link" class="w-full" :placeholder="t('note.urlPlaceholder')" />

          <div v-if="ytId" class="mt-3 overflow-hidden rounded-lg border border-stone-200 dark:border-stone-700">
            <iframe
              :src="`https://www.youtube.com/embed/${ytId}`"
              title="YouTube"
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
              <h2 class="text-sm font-extrabold">{{ t('note.links') }}</h2>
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
              <UButton icon="i-lucide-x" color="neutral" variant="ghost" size="xs" square :aria-label="t('note.removeLink')" @click="removeLink(link.id)" />
            </div>
          </div>
          <p v-else class="text-sm text-stone-500 dark:text-stone-400">{{ t('note.noLinks') }}</p>

          <div class="mt-3 flex gap-2">
            <USelectMenu
              v-model="linkTarget"
              :items="candidates"
              value-key="value"
              searchable
              :placeholder="t('note.selectNote')"
              class="min-w-0 flex-1"
              data-testid="note-link-select"
            />
            <UButton icon="i-lucide-plus" :disabled="!linkTarget" square :aria-label="t('note.addLink')" data-testid="note-add-link" @click="addLink" />
          </div>
        </UCard>

        <UCard v-if="note.backlinks.length">
          <template #header>
            <h2 class="text-sm font-extrabold">{{ t('note.backlinks') }}</h2>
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
            <h2 class="text-sm font-extrabold">{{ t('note.related') }}</h2>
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

    <UModal v-model:open="deleteOpen" :title="t('note.deleteTitle')" :description="t('note.deleteDescription')">
      <template #content>
        <UCard>
          <p class="text-sm text-stone-600 dark:text-stone-300">{{ t('note.deleteConfirm') }}</p>
          <div class="mt-4 flex justify-end gap-2">
            <UButton color="neutral" variant="ghost" :label="t('common.cancel')" @click="deleteOpen = false" />
            <UButton color="error" icon="i-lucide-trash-2" :label="t('common.delete')" data-testid="note-delete-confirm" @click="remove" />
          </div>
        </UCard>
      </template>
    </UModal>

    <UModal
      v-model:open="viewerOpen"
      :title="t('note.photos')"
      :ui="{ content: 'w-[calc(100vw-1rem)] max-w-4xl bg-black/90 ring-0 divide-y-0', overlay: 'bg-black/60' }"
    >
      <template #content>
        <div
          v-if="viewerPhoto"
          class="relative flex items-center justify-center p-2"
          data-testid="note-photo-viewer"
          @keydown.left.prevent="stepViewer(-1)"
          @keydown.right.prevent="stepViewer(1)"
        >
          <img
            :src="viewerPhoto.url"
            :alt="`${note?.title ?? ''} photo`"
            class="max-h-[85dvh] max-w-full rounded-md object-contain"
          >
          <UButton
            icon="i-lucide-x"
            color="neutral"
            variant="solid"
            size="sm"
            square
            class="absolute right-3 top-3"
            :aria-label="t('common.close')"
            data-testid="note-photo-viewer-close"
            @click="viewerOpen = false"
          />
          <template v-if="(note?.attachments.length ?? 0) > 1">
            <UButton
              icon="i-lucide-chevron-left"
              color="neutral"
              variant="solid"
              square
              class="absolute left-3 top-1/2 -translate-y-1/2"
              :aria-label="t('note.photoPrev')"
              @click="stepViewer(-1)"
            />
            <UButton
              icon="i-lucide-chevron-right"
              color="neutral"
              variant="solid"
              square
              class="absolute right-3 top-1/2 -translate-y-1/2"
              :aria-label="t('note.photoNext')"
              @click="stepViewer(1)"
            />
          </template>
        </div>
      </template>
    </UModal>
  </div>
</template>
