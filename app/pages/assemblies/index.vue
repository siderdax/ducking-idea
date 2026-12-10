<script setup lang="ts">
import type { Assembly, AssemblySummary } from '~~/shared/types'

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
    toast.add({ title: '조립 이름을 입력하세요.', color: 'error', icon: 'i-lucide-circle-alert' })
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
    toast.add({ title: '조립을 만들지 못했습니다.', description: errorMessage(error), color: 'error' })
  } finally {
    creating.value = false
  }
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-extrabold">조립실</h1>
        <p class="mt-1 text-sm text-stone-500 dark:text-stone-400">
          여러 아이디어를 하나의 제품 브리프로 묶어보세요.
        </p>
      </div>
      <UButton icon="i-lucide-plus" data-testid="assembly-new" @click="openCreate">
        새 조립
      </UButton>
    </div>

    <div v-if="assemblies?.length" class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <AssemblyCard v-for="assembly in assemblies" :key="assembly.id" :assembly="assembly" />
    </div>

    <EmptyState
      v-else
      icon="i-lucide-blocks"
      title="아직 조립이 없습니다."
      description="노트를 모아 제품 컨셉과 브리프를 만들어보세요."
    >
      <template #action>
        <UButton icon="i-lucide-plus" @click="openCreate">첫 조립 만들기</UButton>
      </template>
    </EmptyState>

    <UModal v-model:open="createOpen" title="새 조립" description="아이디어를 묶을 이름을 정하세요." :ui="{ content: 'sm:max-w-lg' }">
      <template #content>
        <UCard>
          <form class="space-y-4" @submit.prevent="create">
            <UFormField label="이름" required>
              <UInput v-model="title" placeholder="예: 던전 + 소셜 앱" data-testid="assembly-title-input" />
            </UFormField>
            <UFormField label="요약">
              <UTextarea v-model="summary" :rows="3" placeholder="어떤 제품을 만들려는지 짧게 적어보세요." />
            </UFormField>
            <div class="flex justify-end gap-2">
              <UButton type="button" color="neutral" variant="ghost" @click="createOpen = false">취소</UButton>
              <UButton type="submit" icon="i-lucide-plus" :loading="creating" data-testid="assembly-create">만들기</UButton>
            </div>
          </form>
        </UCard>
      </template>
    </UModal>
  </div>
</template>
