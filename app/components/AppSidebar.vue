<script setup lang="ts">
defineProps<{ mobile?: boolean }>()
const emit = defineEmits<{ navigate: [] }>()

const { t } = useI18n()
const route = useRoute()
const { openCapture } = useQuickCapture()
const { openChat } = useChatPanel()
const colorMode = useColorMode()
const { user, clear } = useUserSession()

const items = computed(() => [
  { to: '/', label: t('nav.dashboard'), icon: 'i-lucide-layout-dashboard' },
  { to: '/notes', label: t('nav.notes'), icon: 'i-lucide-sticky-note' },
  { to: '/assemblies', label: t('nav.assemblies'), icon: 'i-lucide-blocks' }
])

function isActive(to: string) {
  return to === '/' ? route.path === '/' : route.path.startsWith(to)
}

function toggleTheme() {
  colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
}

function exportData() {
  if (import.meta.client) window.location.href = '/api/export'
}

async function logout() {
  await clear()
  await navigateTo('/login')
}
</script>

<template>
  <div class="flex h-full flex-col gap-4 overflow-y-auto p-4">
    <NuxtLink to="/" class="flex items-center gap-2.5 px-1" @click="emit('navigate')">
      <img src="/brand/app-icon-dark.png" alt="" class="size-9 shrink-0 rounded-lg shadow-sm">
      <div class="min-w-0">
        <p class="truncate text-base font-extrabold leading-tight">{{ t('app.name') }}</p>
        <p class="truncate text-[11px] text-stone-500 dark:text-stone-400">{{ t('app.tagline') }}</p>
      </div>
    </NuxtLink>

    <UButton
      icon="i-lucide-plus"
      :label="t('common.newIdea')"
      block
      :data-testid="mobile ? 'mobile-quick-capture' : 'sidebar-quick-capture'"
      @click="openCapture(); emit('navigate')"
    />

    <nav class="flex flex-col gap-1" aria-label="main">
      <NuxtLink
        v-for="item in items"
        :key="item.to"
        :to="item.to"
        class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition"
        :class="isActive(item.to)
          ? 'bg-primary/10 text-primary'
          : 'text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800'"
        @click="emit('navigate')"
      >
        <UIcon :name="item.icon" class="size-4" />
        {{ item.label }}
      </NuxtLink>
      <UButton
        icon="i-lucide-sparkles"
        :label="t('nav.agent')"
        color="neutral"
        variant="ghost"
        block
        class="justify-start"
        @click="openChat(); emit('navigate')"
      />
    </nav>

    <div class="mt-auto space-y-2 border-t border-stone-200 pt-3 dark:border-stone-800">
      <div v-if="user" class="flex items-center gap-2 rounded-lg bg-stone-100 p-2 dark:bg-stone-800" data-testid="sidebar-user">
        <UAvatar
          :src="user.avatar || undefined"
          :alt="user.name || 'User'"
          :text="(user.name || 'U').slice(0, 1)"
          size="sm"
        />
        <div class="min-w-0 flex-1">
          <p class="truncate text-xs font-bold">{{ user.name }}</p>
          <p class="truncate text-[10px] text-stone-500 dark:text-stone-400">{{ user.email }}</p>
        </div>
        <UButton
          icon="i-lucide-log-out"
          color="neutral"
          variant="ghost"
          size="xs"
          square
          :aria-label="t('common.logout')"
          data-testid="logout"
          @click="logout"
        />
      </div>

      <div class="flex items-center gap-1">
        <UTooltip :text="colorMode.value === 'dark' ? t('common.light') : t('common.dark')">
          <UButton
            :icon="colorMode.value === 'dark' ? 'i-lucide-sun' : 'i-lucide-moon'"
            color="neutral"
            variant="ghost"
            square
            :aria-label="colorMode.value === 'dark' ? t('common.light') : t('common.dark')"
            data-testid="theme-toggle"
            @click="toggleTheme"
          />
        </UTooltip>
        <LanguageSwitcher />
        <UButton
          icon="i-lucide-download"
          color="neutral"
          variant="ghost"
          square
          :aria-label="t('common.export')"
          @click="exportData"
        />
      </div>

      <p class="px-1 text-[11px] text-stone-400 dark:text-stone-500">SQLite · LangGraph</p>
    </div>
  </div>
</template>
