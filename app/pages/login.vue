<script setup lang="ts">
definePageMeta({ layout: 'auth' })

const { t } = useI18n()
const { loggedIn, fetch } = useUserSession()
await fetch()
if (loggedIn.value) {
  await navigateTo('/')
}

const route = useRoute()
const { data: providers } = await useFetch<{ github: boolean; google: boolean }>('/api/auth/providers')
const error = computed(() => String(route.query.error ?? ''))

function login(provider: 'github' | 'google') {
  if (import.meta.client) window.location.href = `/auth/${provider}`
}
</script>

<template>
  <UCard :ui="{ body: 'p-6 sm:p-8' }">
    <div class="text-center">
      <div class="mx-auto flex size-28 items-center justify-center rounded-3xl bg-amber-100/80 ring-1 ring-amber-200/70 dark:bg-amber-900/20 dark:ring-amber-800/40">
        <img src="/brand/duck-illustration.png" alt="" class="size-24 object-contain">
      </div>
      <h1 class="mt-4 text-2xl font-extrabold">{{ t('app.name') }}</h1>
      <p class="mt-1 text-sm text-stone-500 dark:text-stone-400">{{ t('app.tagline') }}</p>
    </div>

    <UAlert
      v-if="error"
      class="mt-5"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="t('auth.error')"
      :description="t('auth.retry')"
    />

    <div class="mt-6 space-y-2">
      <UButton
        v-if="providers?.github"
        icon="i-simple-icons-github"
        :label="t('auth.continueGithub')"
        size="lg"
        block
        color="neutral"
        variant="outline"
        data-testid="login-github"
        @click="login('github')"
      />
      <UButton
        v-if="providers?.google"
        icon="i-simple-icons-google"
        :label="t('auth.continueGoogle')"
        size="lg"
        block
        color="neutral"
        variant="outline"
        data-testid="login-google"
        @click="login('google')"
      />
    </div>

    <UAlert
      v-if="providers && !providers.github && !providers.google"
      class="mt-5"
      color="warning"
      variant="subtle"
      icon="i-lucide-key-round"
      :title="t('auth.setupTitle')"
      :description="t('auth.setupDescription')"
    />

    <p class="mt-5 text-center text-xs leading-5 text-stone-400 dark:text-stone-500">
      {{ t('auth.autoAccount') }}<br>
      {{ t('auth.privateNotes') }}
    </p>
  </UCard>
</template>
