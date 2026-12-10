<script setup lang="ts">
const { t } = useI18n()
const route = useRoute()
const { openCapture } = useQuickCapture()
const sidebarOpen = useState('sidebar-open', () => false)
const search = ref('')

const pageTitle = computed(() => {
  if (route.path === '/') return t('nav.dashboard')
  if (route.path.startsWith('/notes')) return t('nav.notes')
  if (route.path.startsWith('/assemblies')) return t('nav.assemblies')
  if (route.path.startsWith('/chat')) return t('nav.agent')
  return t('app.name')
})

function submitSearch() {
  const q = search.value.trim()
  navigateTo({ path: '/notes', query: q ? { q } : {} })
}

function focusSearch() {
  const element = document.getElementById('global-search') as HTMLInputElement | null
  element?.focus()
  element?.select()
}

function onKeydown(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    focusSearch()
  }
  if (event.key === 'Escape') {
    const element = document.getElementById('global-search') as HTMLInputElement | null
    if (document.activeElement === element) element?.blur()
  }
}

watch(() => route.query.q, (value) => {
  search.value = String(value ?? '')
}, { immediate: true })

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <header class="sticky top-0 z-30 border-b border-stone-200/80 bg-white/80 backdrop-blur dark:border-stone-800/80 dark:bg-stone-950/80">
    <div class="flex h-16 items-center gap-2 px-4 sm:px-6 lg:px-8">
      <UButton
        class="lg:hidden"
        icon="i-lucide-menu"
        color="neutral"
        variant="ghost"
        square
        :aria-label="t('common.open')"
        data-testid="mobile-menu"
        @click="sidebarOpen = true"
      />
      <h2 class="hidden shrink-0 text-sm font-bold sm:block">{{ pageTitle }}</h2>

      <div class="ml-auto flex min-w-0 flex-1 items-center justify-end gap-2">
        <UInput
          id="global-search"
          v-model="search"
          icon="i-lucide-search"
          :placeholder="t('common.search')"
          class="w-full max-w-xs"
          data-testid="global-search"
          @keydown.enter.prevent="submitSearch"
        />
        <UButton
          class="hidden sm:inline-flex"
          icon="i-lucide-plus"
          :label="t('common.newIdea')"
          data-testid="topbar-quick-capture"
          @click="openCapture"
        />
        <UButton
          class="sm:hidden"
          icon="i-lucide-plus"
          square
          :aria-label="t('common.newIdea')"
          @click="openCapture"
        />
        <UButton
          to="/chat"
          icon="i-lucide-sparkles"
          color="neutral"
          variant="subtle"
          square
          :aria-label="t('nav.agent')"
        />
      </div>
    </div>
  </header>
</template>
