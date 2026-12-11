<script setup lang="ts">
const { t } = useI18n()
const { openCapture } = useQuickCapture()
const { openChat } = useChatPanel()

const open = ref(false)
const root = ref<HTMLElement | null>(null)
const toggleRef = ref<HTMLButtonElement | null>(null)
let closeTimer: ReturnType<typeof setTimeout> | undefined

function clearCloseTimer() {
  if (closeTimer) {
    clearTimeout(closeTimer)
    closeTimer = undefined
  }
}

function openMenu() {
  clearCloseTimer()
  open.value = true
}

function closeMenu() {
  clearCloseTimer()
  open.value = false
}

function scheduleClose() {
  clearCloseTimer()
  closeTimer = setTimeout(() => {
    open.value = false
  }, 220)
}

function toggleMenu() {
  clearCloseTimer()
  open.value = !open.value
}

function onPointerEnter(event: PointerEvent) {
  if (event.pointerType === 'mouse') openMenu()
}

function onPointerLeave(event: PointerEvent) {
  if (event.pointerType === 'mouse') scheduleClose()
}

function onAction(action: 'capture' | 'chat') {
  closeMenu()
  if (action === 'capture') openCapture()
  else openChat()
}

function onDocumentPointerDown(event: PointerEvent) {
  if (!open.value) return
  if (!root.value?.contains(event.target as Node)) closeMenu()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && open.value) {
    closeMenu()
    toggleRef.value?.focus()
  }
}

onMounted(() => {
  document.addEventListener('pointerdown', onDocumentPointerDown)
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocumentPointerDown)
  document.removeEventListener('keydown', onKeydown)
  clearCloseTimer()
})
</script>

<template>
  <div
    ref="root"
    class="fixed bottom-6 right-6 z-40"
    @pointerenter="onPointerEnter"
    @pointerleave="onPointerLeave"
  >
    <button
      ref="toggleRef"
      type="button"
      class="relative flex size-14 items-center justify-center rounded-full bg-white/95 text-stone-900 shadow-xl ring-1 ring-stone-200 backdrop-blur transition duration-200 hover:scale-105 active:scale-95 motion-reduce:transition-none dark:bg-stone-900/95 dark:text-stone-100 dark:ring-stone-700"
      :aria-label="t('common.quickActions')"
      :aria-expanded="open"
      aria-haspopup="menu"
      data-testid="floating-actions-toggle"
      @pointerenter="clearCloseTimer"
      @click.stop="toggleMenu"
    >
      <img v-if="!open" src="/brand/app-icon-dark.png" alt="" class="size-10 rounded-xl">
      <UIcon v-else name="i-lucide-x" class="size-6 text-primary" />
    </button>

    <div
      class="absolute bottom-[4.5rem] right-2 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none"
      :class="open
        ? 'translate-y-0 scale-100 opacity-100'
        : 'pointer-events-none translate-y-2 scale-50 opacity-0'"
      :aria-hidden="!open"
      @pointerenter="clearCloseTimer"
      @pointerleave="scheduleClose"
    >
      <UTooltip :text="t('common.newIdea')">
        <UButton
          icon="i-lucide-plus"
          color="primary"
          size="xl"
          square
          class="size-11 rounded-full shadow-lg"
          :tabindex="open ? 0 : -1"
          :aria-label="t('common.newIdea')"
          data-testid="quick-capture-fab"
          @click.stop="onAction('capture')"
        />
      </UTooltip>
    </div>

    <div
      class="absolute bottom-[8rem] right-4 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none"
      :class="open
        ? 'translate-y-0 scale-100 opacity-100 delay-75'
        : 'pointer-events-none translate-y-2 scale-50 opacity-0 delay-0'"
      :aria-hidden="!open"
      @pointerenter="clearCloseTimer"
      @pointerleave="scheduleClose"
    >
      <UTooltip :text="t('nav.agent')">
        <UButton
          icon="i-lucide-sparkles"
          color="neutral"
          variant="subtle"
          size="xl"
          square
          class="size-11 rounded-full shadow-lg"
          :tabindex="open ? 0 : -1"
          :aria-label="t('nav.agent')"
          data-testid="chat-fab"
          @click.stop="onAction('chat')"
        />
      </UTooltip>
    </div>
  </div>
</template>
