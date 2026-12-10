<script setup lang="ts">
import { useStream } from '@langchain/vue'

const { t } = useI18n()
const route = useRoute()
const toast = useToast()
const { user } = useUserSession()

const savedThread = import.meta.client ? localStorage.getItem('ducking-idea-thread') : null
const threadId = ref<string | null>(savedThread)
const input = ref(String(route.query.prompt ?? ''))
const errorText = ref('')
const agentOnline = ref(true)

const stream = useStream({
  apiUrl: '/api/agent',
  assistantId: 'idea_agent',
  threadId,
  onThreadId: (id) => {
    threadId.value = id
    if (import.meta.client) localStorage.setItem('ducking-idea-thread', id)
  },
  onError: (error) => {
    errorText.value = errorMessage(error)
    agentOnline.value = false
  }
})

const chatMessages = computed(() => toChatMessages(
  stream.messages.value as unknown as Array<{ id?: string; type?: string; content?: unknown }>
))

const status = computed<'ready' | 'submitted' | 'streaming' | 'error'>(() => {
  if (stream.error.value || errorText.value) return 'error'
  return stream.isLoading.value ? 'streaming' : 'ready'
})

const suggestions = computed(() => [
  t('chat.suggestion1'),
  t('chat.suggestion2'),
  t('chat.suggestion3')
])

function onSubmit() {
  const text = input.value.trim()
  if (!text) return

  if (!user.value?.id) {
    toast.add({ title: t('toast.loginRequired'), color: 'error' })
    return
  }

  errorText.value = ''
  agentOnline.value = true
  stream.submit(
    { messages: [{ type: 'human', content: text }] },
    { config: { configurable: { userId: user.value.id } } }
  )
  input.value = ''
}

function useSuggestion(text: string) {
  input.value = text
  onSubmit()
}

function newThread() {
  if (import.meta.client) {
    localStorage.removeItem('ducking-idea-thread')
    window.location.href = '/chat'
  }
}

onMounted(async () => {
  try {
    const health = await $fetch<{ agent: boolean }>('/api/health')
    agentOnline.value = health.agent
  } catch {
    agentOnline.value = false
  }
})

watch(() => route.query.prompt, (value) => {
  if (value) input.value = String(value)
})
</script>

<template>
  <div class="flex h-full min-h-0 flex-col">
    <div class="mb-2 flex items-center justify-between gap-2">
      <div class="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
        <span class="size-2 rounded-full" :class="agentOnline ? 'bg-emerald-500' : 'bg-stone-400'" />
        <span>{{ agentOnline ? t('chat.connected') : t('chat.offline') }}</span>
      </div>
      <UButton icon="i-lucide-rotate-ccw" :label="t('chat.newChat')" color="neutral" variant="ghost" size="xs" @click="newThread" />
    </div>

    <UAlert
      v-if="!agentOnline && !errorText"
      class="mb-2"
      data-testid="chat-offline"
      color="warning"
      variant="subtle"
      icon="i-lucide-plug-zap"
      :title="t('chat.offlineTitle')"
      :description="t('chat.offlineDescription')"
    />

    <div class="min-h-0 flex-1 overflow-hidden rounded-2xl border border-stone-200 bg-white/60 dark:border-stone-800 dark:bg-stone-900/40">
      <UChatMessages
        v-if="chatMessages.length"
        :messages="chatMessages"
        :status="status"
        :user="{ side: 'right', variant: 'soft' }"
        class="h-full p-4"
        data-testid="chat-messages"
      >
        <template #part="{ part, message }">
          <MarkdownPreview
            v-if="message.role === 'assistant' && part.type === 'text'"
            :value="part.text"
          />
          <span v-else-if="part.type === 'text'">{{ part.text }}</span>
        </template>
      </UChatMessages>

      <div v-else class="flex h-full flex-col items-center justify-center px-6 py-10 text-center">
        <img src="/duck.svg" alt="" class="size-16 opacity-80">
        <h2 class="mt-4 text-lg font-extrabold">{{ t('chat.emptyTitle') }}</h2>
        <p class="mt-1 max-w-md text-sm leading-6 text-stone-500 dark:text-stone-400">
          {{ t('chat.emptyDescription') }}
        </p>
        <div class="mt-4 flex flex-wrap justify-center gap-2">
          <UButton
            v-for="suggestion in suggestions"
            :key="suggestion"
            :label="suggestion"
            color="neutral"
            variant="subtle"
            size="sm"
            @click="useSuggestion(suggestion)"
          />
        </div>
      </div>
    </div>

    <UAlert
      v-if="errorText"
      class="mt-2"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="t('chat.error')"
      :description="t('chat.errorDescription')"
    />

    <UChatPrompt
      v-model="input"
      :status="status"
      :placeholder="t('chat.placeholder')"
      class="mt-3"
      data-testid="chat-prompt"
      @submit="onSubmit"
    >
      <UChatPromptSubmit :status="status" @stop="stream.stop()" />
    </UChatPrompt>
  </div>
</template>
