<script setup lang="ts">
import type { Assembly, AssemblySummary } from '~~/shared/types'

const { t } = useI18n()
const { data: assemblies, refresh } = await useFetch<AssemblySummary[]>('/api/assemblies')
const createOpen = ref(false)
const creating = ref(false)
const title = ref('')
const summary = ref('')
const toast = useToast()

function openCreate() {
  title.value = ''
  summary.value = ''
  createOpen.value = true
}

async function create() {
  if (!title.value.trim()) {
    toast.add({ title: t('assemblies.nameRequired'), color: 'error', icon: 'i-lucide-circle-alert' })
    return
  }

  creating.value = true
  try {
    const assembly = await $fetch<Assembly>('/api/assemblies', {
      method: 'POST',
      body: { title: title.value, summary: summary.value }
    })
    createOpen.value = false
    await navigateTo(`/assemblies/${assembly.id}`)
  } catch (error) {
    toast.add({ title: t('toast.createFailed'), description: errorMessage(error), color: 'error' })
  } finally {
    creating.value = false
  }
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-extrabold">{{ t('assemblies.title') }}</h1>
        <p class="mt-1 text-sm text-stone-500 dark:text-stone-400">{{ t('assemblies.subtitle') }}</p>
      </div>
      <UButton icon="i-lucide-plus" :label="t('assemblies.new')" data-testid="assembly-new" @click="openCreate" />
    </div>

    <div v-if="assemblies?.length" class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <AssemblyCard v-for="assembly in assemblies" :key="assembly.id" :assembly="assembly" />
    </div>

    <EmptyState
      v-else
      icon="i-lucide-blocks"
      :title="t('assemblies.emptyTitle')"
      :description="t('assemblies.emptyDescription')"
    >
      <template #action>
        <UButton icon="i-lucide-plus" :label="t('assemblies.first')" @click="openCreate" />
      </template>
    </EmptyState>

    <UModal v-model:open="createOpen" :title="t('assemblies.createTitle')" :description="t('assemblies.createDescription')" :ui="{ content: 'w-[calc(100vw-2rem)] sm:max-w-lg' }">
      <template #content>
        <UCard>
          <form class="space-y-4" @submit.prevent="create">
            <UFormField :label="t('assemblies.name')" required>
              <UInput v-model="title" class="w-full" :placeholder="t('assemblies.namePlaceholder')" data-testid="assembly-title-input" />
            </UFormField>
            <UFormField :label="t('assemblies.summary')">
              <UTextarea v-model="summary" :rows="3" class="w-full" :placeholder="t('assemblies.summaryPlaceholder')" />
            </UFormField>
            <div class="flex justify-end gap-2">
              <UButton type="button" color="neutral" variant="ghost" :label="t('common.cancel')" @click="createOpen = false" />
              <UButton type="submit" icon="i-lucide-plus" :label="t('assemblies.create')" :loading="creating" data-testid="assembly-create" />
            </div>
          </form>
        </UCard>
      </template>
    </UModal>
  </div>
</template>
