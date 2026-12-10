<script setup lang="ts">
definePageMeta({ ssr: false })

const { t } = useI18n()
</script>

<template>
  <div class="flex h-[calc(100svh-10rem)] min-h-[32rem] flex-col">
    <div class="mb-3">
      <h1 class="text-2xl font-extrabold">{{ t('chat.title') }}</h1>
      <p class="mt-1 text-sm text-stone-500 dark:text-stone-400">{{ t('chat.subtitle') }}</p>
    </div>
    <div class="min-h-0 flex-1">
      <ClientOnly>
        <ChatPanel />
        <template #fallback>
          <div class="flex h-full items-center justify-center rounded-2xl border border-stone-200 dark:border-stone-800">
            <UIcon name="i-lucide-loader-circle" class="size-6 animate-spin text-primary" />
          </div>
        </template>
      </ClientOnly>
    </div>
  </div>
</template>
