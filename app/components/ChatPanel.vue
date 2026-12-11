<script setup lang="ts">
import { useStream } from '@langchain/vue'
import type { ChatMessage } from '../utils/chat'

type RawChatMessage = {
  id?: string
  type?: string
  content?: unknown
  additional_kwargs?: Record<string, unknown>
  response_metadata?: Record<string, unknown>
}

const { t } = useI18n()
const toast = useToast()
const { user } = useUserSession()
const { open, pendingPrompt, promptSeq, resetChat } = useChatPanel()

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
  }
})

watch(stream.error, (error) => {
  if (!error) return
  errorText.value = errorMessage(error)
  agentOnline.value = false
})

const chatMessages = computed(() => {
  const messages = toChatMessages(
    stream.messages.value as unknown as RawChatMessage[],
    { keepEmptyAssistant: stream.isLoading.value }
  )

  if (stream.isLoading.value && !messages.some(message => message.role === 'assistant')) {
    return [...messages, { id: 'chat-thinking', role: 'assistant' as const, parts: [] }]
  }

  return messages
})

const hasError = computed(() => Boolean(stream.error.value || errorText.value))
const errorDescription = computed(() => errorText.value || errorMessage(stream.error.value))

const status = computed<'ready' | 'submitted' | 'streaming' | 'error'>(() => {
  if (hasError.value) return 'error'
  return stream.isLoading.value ? 'streaming' : 'ready'
})

const messagesRef = ref<{
  scrollToBottom: (smooth?: boolean) => void
  isAtBottom?: boolean | { value: boolean }
} | null>(null)

function isAtBottom() {
  const value = messagesRef.value?.isAtBottom
  if (typeof value === 'boolean') return value
  return value?.value ?? true
}

function scrollToLatest(force = false) {
  const element = messagesRef.value
  if (!element) return
  if (force || isAtBottom()) element.scrollToBottom(false)
}

watch(open, async (value) => {
  if (!value) return
  await nextTick()
  requestAnimationFrame(() => scrollToLatest(true))
})

watch(() => stream.isThreadLoading.value, async (loading) => {
  if (loading) return
  await nextTick()
  requestAnimationFrame(() => scrollToLatest(true))
})

watch(() => chatMessages.value.length, async (length, previous) => {
  if (length <= previous) return
  await nextTick()
  requestAnimationFrame(() => scrollToLatest(false))
})

const userProps = { side: 'right' as const, variant: 'soft' as const }
const assistantProps = {
  side: 'left' as const,
  variant: 'outline' as const,
  avatar: { icon: 'i-lucide-sparkles' }
}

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

  submit(text)
  input.value = ''
}

function retryLast() {
  if (input.value.trim()) {
    onSubmit()
    return
  }

  const lastUser = [...chatMessages.value].reverse().find(message => message.role === 'user')
  const text = lastUser?.parts.find(part => part.type === 'text')?.text
  if (!text || !user.value?.id) return
  submit(text)
}

async function copyMessage(message: ChatMessage) {
  const text = message.parts
    .filter(part => part.type === 'text')
    .map(part => part.text)
    .join('\n')
    .trim()
  if (!text) return

  try {
    await navigator.clipboard.writeText(text)
    toast.add({ title: t('chat.copied'), color: 'success' })
  } catch {
    toast.add({ title: t('chat.copyFailed'), color: 'error' })
  }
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

    <UAlert
      v-if="hasError"
      class="mb-2"
      data-testid="chat-error"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="t('chat.error')"
      :description="errorDescription"
    />

    <div class="min-h-0 flex-1 overflow-y-auto">
      <UChatMessages
        v-if="chatMessages.length"
        ref="messagesRef"
        :messages="chatMessages"
        :status="status"
        :user="userProps"
        :assistant="assistantProps"
        should-auto-scroll
        class="min-h-full"
        :ui="{ footer: 'pt-3 pb-3' }"
        data-testid="chat-messages"
      >
        <template #indicator>
          <UChatShimmer :text="t('chat.thinking')" class="text-sm" />
        </template>

        <template #content="{ message, streaming }">
          <template v-for="(part, index) in message.parts" :key="`${message.id}-${index}`">
            <UChatReasoning
              v-if="part.type === 'reasoning'"
              :text="part.text"
              :streaming="streaming"
              chevron="leading"
            >
              <MarkdownPreview :value="part.text" />
            </UChatReasoning>
            <UChatTool
              v-else-if="part.type === 'tool'"
              :text="part.text"
              :streaming="streaming && index === message.parts.length - 1"
              icon="i-lucide-wrench"
              chevron="leading"
            />
            <MarkdownPreview
              v-else-if="message.role === 'assistant' && part.type === 'text'"
              :value="part.text"
            />
            <p v-else-if="part.type === 'text'" class="whitespace-pre-wrap">{{ part.text }}</p>
          </template>
        </template>

        <template #actions="{ message, streaming }">
          <UButton
            v-if="message.role === 'assistant' && !streaming && message.parts.some(part => part.type === 'text')"
            icon="i-lucide-copy"
            color="neutral"
            variant="ghost"
            size="sm"
            :aria-label="t('chat.copy')"
            @click="copyMessage(message)"
          />
        </template>

        <template #footer>
          <ChatComposer
            v-model="input"
            :status="status"
            :placeholder="t('chat.placeholder')"
            @submit="onSubmit"
            @stop="stream.stop()"
            @reload="retryLast"
          />
        </template>
      </UChatMessages>

      <div v-else class="flex min-h-full flex-col">
        <div class="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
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

        <div class="space-y-2 px-2.5 pb-3">
          <ChatComposer
            v-model="input"
            :status="status"
            :placeholder="t('chat.placeholder')"
            @submit="onSubmit"
            @stop="stream.stop()"
            @reload="retryLast"
          />
        </div>
      </div>
    </div>
  </div>
</template>
