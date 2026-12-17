<script setup lang="ts">
const { t } = useI18n()
const { photos, index, open, step } = usePhotoViewer()

const current = computed(() => photos.value[index.value] ?? null)
const many = computed(() => photos.value.length > 1)

function onKeydown(event: KeyboardEvent) {
  if (!open.value) return
  if (event.key === 'ArrowLeft') step(-1)
  if (event.key === 'ArrowRight') step(1)
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <UModal
    v-model:open="open"
    :title="t('note.photos')"
    :ui="{ content: 'w-[calc(100vw-1rem)] max-w-4xl bg-black/90 ring-0 divide-y-0', overlay: 'bg-black/60' }"
  >
    <template #content>
      <div
        v-if="current"
        class="relative flex items-center justify-center p-2"
        data-testid="photo-viewer"
      >
        <img
          :src="current.url"
          alt=""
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
          data-testid="photo-viewer-close"
          @click="open = false"
        />
        <template v-if="many">
          <UButton
            icon="i-lucide-chevron-left"
            color="neutral"
            variant="solid"
            square
            class="absolute left-3 top-1/2 -translate-y-1/2"
            :aria-label="t('note.photoPrev')"
            @click="step(-1)"
          />
          <UButton
            icon="i-lucide-chevron-right"
            color="neutral"
            variant="solid"
            square
            class="absolute right-3 top-1/2 -translate-y-1/2"
            :aria-label="t('note.photoNext')"
            @click="step(1)"
          />
        </template>
      </div>
    </template>
  </UModal>
</template>
