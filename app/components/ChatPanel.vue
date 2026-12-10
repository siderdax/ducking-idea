<script setup lang="ts">
import { useStream } from '@langchain/vue'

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

const suggestions = [
  '최근 노트를 요약하고 서로 연결할 만한 아이디어를 찾아줘.',
  '게임 아이디어 중에서 조합해볼 만한 2~3개를 골라줘.',
  '새 제품 컨셉 브리프 초안을 만들어줘.'
]

function onSubmit() {
  const text = input.value.trim()
  if (!text) return

  if (!user.value?.id) {
    toast.add({ title: '로그인이 필요합니다.', color: 'error' })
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
        <span>{{ agentOnline ? '에이전트 연결됨' : '에이전트 오프라인' }}</span>
      </div>
      <UButton icon="i-lucide-rotate-ccw" label="새 대화" color="neutral" variant="ghost" size="xs" @click="newThread" />
    </div>

    <UAlert
      v-if="!agentOnline && !errorText"
      class="mb-2"
      data-testid="chat-offline"
      color="warning"
      variant="subtle"
      icon="i-lucide-plug-zap"
      title="에이전트 서버가 연결되지 않았습니다."
      description="pnpm agent:dev 또는 docker compose up으로 LangGraph 서버를 시작하고, OPENAI_API_KEY를 설정하세요."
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
        <h2 class="mt-4 text-lg font-extrabold">무엇을 조립해볼까요?</h2>
        <p class="mt-1 max-w-md text-sm leading-6 text-stone-500 dark:text-stone-400">
          노트를 검색하고, 아이디어를 연결해 제품 브리프까지 함께 만듭니다.
          로그인한 사용자의 노트만 사용합니다.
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
      :title="errorText"
      description="에이전트 서버와 모델 설정을 확인하세요."
    />

    <UChatPrompt
      v-model="input"
      :status="status"
      placeholder="아이디어를 조합해 달라고 해보세요..."
      class="mt-3"
      data-testid="chat-prompt"
      @submit="onSubmit"
    >
      <UChatPromptSubmit :status="status" @stop="stream.stop()" />
    </UChatPrompt>
  </div>
</template>
