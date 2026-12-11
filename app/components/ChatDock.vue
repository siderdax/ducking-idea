<script setup lang="ts">
const { t } = useI18n()
const { open, sessionKey, openChat, closeChat } = useChatPanel()
const dialogRef = ref<HTMLDialogElement | null>(null)

watch(open, async (value) => {
  if (!import.meta.client) return
  const dialog = dialogRef.value
  if (!dialog) return

  if (value && !dialog.open) {
    dialog.showModal()
    await nextTick()
    document.querySelector<HTMLElement>('[data-testid="chat-prompt"]')?.focus()
  } else if (!value && dialog.open) {
    dialog.close()
  }
})

function onBackdropClick(event: MouseEvent) {
  if (event.target === dialogRef.value) closeChat()
}
</script>

<template>
  <UButton
    icon="i-lucide-sparkles"
    size="lg"
    square
    color="primary"
    class="fixed bottom-6 right-6 z-40 rounded-full shadow-lg"
    :aria-label="t('chat.title')"
    aria-haspopup="dialog"
    data-testid="chat-fab"
    @click="openChat()"
  />

  <dialog
    ref="dialogRef"
    class="chat-dock m-0 h-dvh max-h-dvh w-full max-w-4xl overflow-hidden border-l border-stone-200 bg-white p-0 text-stone-900 shadow-2xl open:flex open:flex-col dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100"
    aria-labelledby="chat-dock-title"
    closedby="any"
    data-testid="chat-dock"
    @close="open = false"
    @cancel="open = false"
    @click="onBackdropClick"
  >
    <div class="flex h-full min-h-0 flex-col">
      <div class="flex items-center justify-between border-b border-stone-200 px-4 py-3 dark:border-stone-800">
        <h2 id="chat-dock-title" class="text-sm font-extrabold">{{ t('chat.title') }}</h2>
        <UButton
          icon="i-lucide-x"
          color="neutral"
          variant="ghost"
          square
          :aria-label="t('common.close')"
          autofocus
          data-testid="chat-close"
          @click="closeChat"
        />
      </div>

      <div class="min-h-0 flex-1 p-4">
        <ClientOnly>
          <ChatPanel :key="sessionKey" />
          <template #fallback>
            <div class="flex h-full items-center justify-center">
              <UIcon name="i-lucide-loader-circle" class="size-5 animate-spin text-primary" />
            </div>
          </template>
        </ClientOnly>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.chat-dock {
  position: fixed;
  inset: 0 0 0 auto;
  overscroll-behavior: contain;
}

.chat-dock::backdrop {
  overflow: hidden;
  overscroll-behavior: contain;
  background: rgb(0 0 0 / 0.4);
}
</style>
