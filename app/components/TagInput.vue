<script setup lang="ts">
const { t } = useI18n()
const tags = defineModel<string[]>({ default: () => [] })
const draft = ref('')

function add() {
  const value = draft.value.trim()
  if (!value || tags.value.length >= 10) return
  if (tags.value.some(tag => tag.toLocaleLowerCase('ko') === value.toLocaleLowerCase('ko'))) {
    draft.value = ''
    return
  }
  tags.value = [...tags.value, value]
  draft.value = ''
}

function remove(tag: string) {
  tags.value = tags.value.filter(item => item !== tag)
}
</script>

<template>
  <div class="w-full">
    <div v-if="tags.length" class="mb-2 flex flex-wrap gap-1.5">
      <UBadge
        v-for="tag in tags"
        :key="tag"
        color="neutral"
        variant="subtle"
        size="sm"
      >
        #{{ tag }}
        <button
          type="button"
          class="ml-1.5 inline-flex size-4 items-center justify-center rounded-full text-stone-500 hover:bg-stone-200 hover:text-stone-800 dark:hover:bg-stone-700 dark:hover:text-stone-100"
          :aria-label="`${tag} ${t('common.delete')}`"
          @click="remove(tag)"
        >
          ×
        </button>
      </UBadge>
    </div>

    <UInput
      v-model="draft"
      icon="i-lucide-tag"
      class="w-full"
      :placeholder="t('capture.tagPlaceholder')"
      data-testid="tag-input"
      @keydown.enter.prevent="add"
    />
  </div>
</template>
