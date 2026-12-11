<script setup lang="ts">
import { useStream } from '@langchain/vue'

const { t } = useI18n()
const toast = useToast()
const { user } = useUserSession()
const { pendingPrompt, promptSeq, resetChat } = useChatPanel()

const savedThread = import.meta.client ? localStorage.getItem('ducking-idea-thread') : null
const threadId = ref<string | null>(savedThread)
const input = ref('')
const errorText = ref('')
const agentOnline = ref(true)

const apiUrl = import.meta.client
  ? agentApiUrl(window.location.origin)
  : '/api/agent'

const stream = useStream({
  apiUrl,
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
  stream.messages.value as unknown as Array<{
    id?: string
    type?: string
    content?: unknown
    additional_kwargs?: Record<string, unknown>
    response_metadata?: Record<string, unknown>
  }>
))

const toolCalls = computed(() => stream.toolCalls.value)

const hasError = computed(() => Boolean(stream.error.value || errorText.value))
const errorDescription = computed(() => errorText.value || errorMessage(stream.error.value))

const status = computed<'ready' | 'submitted' | 'streaming' | 'error'>(() => {
  if (hasError.value) return 'error'
  return stream.isLoading.value ? 'streaming' : 'ready'
})

const suggestions = computed(() => [
  t('chat.suggestion1'),
  t('chat.suggestion2'),
  t('chat.suggestion3')
])

function submit(text: string) {
  if (!text || !user.value?.id) return
  errorText.value = ''
  agentOnline.value = true
  stream.submit(
    { messages: [{ type: 'human', content: text }] },
    { config: { configurable: { userId: user.value.id } } }
  )
}

function onSubmit() {
  const text = input.value.trim()
  if (!text) return
  if (status.value === 'submitted' || status.value === 'streaming') return

  if (!user.value?.id) {
    toast.add({ title: t('toast.loginRequired'), color: 'error' })
    return
  }

  if (!agentOnline.value) {
    errorText.value = t('chat.offlineTitle')
    input.value = ''
    return
  }

  submit(text)
  input.value = ''
}

function retryLast() {
  const lastUser = [...chatMessages.value].reverse().find(message => message.role === 'user')
  const text = lastUser?.parts.find(part => part.type === 'text')?.text
  if (!text || !user.value?.id) return
  submit(text)
}

function useSuggestion(text: string) {
  input.value = text
  onSubmit()
}

function newThread() {
  resetChat()
}

onMounted(async () => {
  try {
    const health = await $fetch<{ agent: boolean }>('/api/health')
    agentOnline.value = health.agent
  } catch {
    agentOnline.value = false
  }
})

watch(promptSeq, () => {
  if (pendingPrompt.value) {
    input.value = pendingPrompt.value
    pendingPrompt.value = ''
  }
}, { immediate: true })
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
        :assistant="{ icon: 'i-lucide-sparkles' }"
        auto-scroll
        class="h-full p-4"
        data-testid="chat-messages"
      >
        <template #part="{ part, message }">
          <UChatReasoning
            v-if="part.type === 'reasoning'"
            :text="part.text"
            :streaming="status === 'streaming'"
          >
            <MarkdownPreview :value="part.text" />
          </UChatReasoning>
          <MarkdownPreview
            v-else-if="message.role === 'assistant' && part.type === 'text'"
            :value="part.text"
          />
          <span v-else-if="part.type === 'text'">{{ part.text }}</span>
        </template>
      </UChatMessages>

      <div v-else class="flex h-full flex-col items-center justify-center px-6 py-10 text-center">
        <img src="/brand/app-icon-dark.png" alt="" class="size-16 rounded-2xl shadow-sm">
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

    <div v-if="toolCalls.length" class="mt-2 space-y-1">
      <UChatTool
        v-for="tool in toolCalls"
        :key="tool.id"
        :text="tool.name"
        :streaming="status === 'streaming'"
      />
    </div>

    <UAlert
      v-if="hasError"
      class="mt-2"
      data-testid="chat-error"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="t('chat.error')"
      :description="errorDescription"
    />

    <UChatPrompt
      v-model="input"
      :status="status"
      :placeholder="t('chat.placeholder')"
      icon="i-lucide-sparkles"
      class="mt-3"
      :ui="{ body: 'ps-9' }"
      data-testid="chat-prompt"
      @submit="onSubmit"
    >
      <UChatPromptSubmit
        :status="status"
        :disabled="!input.trim() && status !== 'error'"
        data-testid="chat-submit"
        @stop="stream.stop()"
        @reload="retryLast"
      />
    </UChatPrompt>
  </div>
</template>
