<script setup lang="ts">
defineProps<{ mobile?: boolean }>()
const emit = defineEmits<{ navigate: [] }>()

const route = useRoute()
const { openCapture } = useQuickCapture()
const colorMode = useColorMode()
const { user, clear } = useUserSession()

const items = [
  { to: '/', label: '대시보드', icon: 'i-lucide-layout-dashboard' },
  { to: '/notes', label: '노트', icon: 'i-lucide-sticky-note' },
  { to: '/assemblies', label: '조립실', icon: 'i-lucide-blocks' },
  { to: '/chat', label: '에이전트', icon: 'i-lucide-sparkles' }
]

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
      <img src="/duck.svg" alt="" class="size-9 shrink-0">
      <div class="min-w-0">
        <p class="truncate text-base font-extrabold leading-tight">Ducking Idea</p>
        <p class="truncate text-[11px] text-stone-500 dark:text-stone-400">아이디어를 모아 제품으로</p>
      </div>
    </NuxtLink>

    <UButton
      icon="i-lucide-plus"
      label="새 아이디어"
      block
      :data-testid="mobile ? 'mobile-quick-capture' : 'sidebar-quick-capture'"
      @click="openCapture(); emit('navigate')"
    />

    <nav class="flex flex-col gap-1" aria-label="주 메뉴">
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
    </nav>

    <div class="mt-auto space-y-1 border-t border-stone-200 pt-3 dark:border-stone-800">
      <div v-if="user" class="mb-2 flex items-center gap-2 rounded-lg bg-stone-100 p-2 dark:bg-stone-800" data-testid="sidebar-user">
        <UAvatar
          :src="user.avatar || undefined"
          :alt="user.name || '사용자'"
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
          aria-label="로그아웃"
          data-testid="logout"
          @click="logout"
        />
      </div>
      <UButton
        icon="i-lucide-download"
        label="데이터 내보내기"
        color="neutral"
        variant="ghost"
        block
        @click="exportData"
      />
      <UButton
        :icon="colorMode.value === 'dark' ? 'i-lucide-sun' : 'i-lucide-moon'"
        :label="colorMode.value === 'dark' ? '라이트 모드' : '다크 모드'"
        color="neutral"
        variant="ghost"
        block
        @click="toggleTheme"
      />
      <p class="px-2 pt-1 text-[11px] text-stone-400 dark:text-stone-500">
        로컬 SQLite · LangGraph 에이전트
      </p>
    </div>
  </div>
</template>
