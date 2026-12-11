<script setup lang="ts">
const sidebarOpen = useState('sidebar-open', () => false)
const { t } = useI18n()
const { openCapture } = useQuickCapture()
</script>

<template>
  <div class="min-h-svh bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
    <aside class="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-stone-200 bg-white/80 backdrop-blur lg:block dark:border-stone-800 dark:bg-stone-900/80">
      <AppSidebar />
    </aside>

    <USlideover
      v-model:open="sidebarOpen"
      side="left"
      :ui="{ content: 'w-72 max-w-[85vw]' }"
    >
      <template #content>
        <AppSidebar mobile @navigate="sidebarOpen = false" />
      </template>
    </USlideover>

    <div class="lg:pl-64">
      <AppTopbar />
      <main class="mx-auto w-full max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        <slot />
      </main>
    </div>

    <ChatDock />
    <UButton
      icon="i-lucide-plus"
      size="lg"
      square
      color="primary"
      class="fixed bottom-20 right-6 z-40 rounded-full shadow-lg"
      :aria-label="t('common.newIdea')"
      data-testid="quick-capture-fab"
      @click="openCapture"
    />
    <QuickCaptureModal />
  </div>
</template>
