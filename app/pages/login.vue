<script setup lang="ts">
definePageMeta({ layout: 'auth' })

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
      <img src="/duck.svg" alt="" class="mx-auto size-14">
      <h1 class="mt-4 text-2xl font-extrabold">Ducking Idea</h1>
      <p class="mt-1 text-sm text-stone-500 dark:text-stone-400">
        떠오른 아이디어를 모아 제품으로 조립하는 공간
      </p>
    </div>

    <UAlert
      v-if="error"
      class="mt-5"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="`${error} 로그인에 실패했습니다.`"
      description="다시 시도하거나 다른 소셜 계정을 사용해 주세요."
    />

    <div class="mt-6 space-y-2">
      <UButton
        v-if="providers?.github"
        icon="i-simple-icons-github"
        label="GitHub로 계속하기"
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
        label="Google로 계속하기"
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
      title="소셜 로그인 설정이 필요합니다."
      description="서버에 NUXT_OAUTH_GITHUB_CLIENT_ID/SECRET 또는 NUXT_OAUTH_GOOGLE_CLIENT_ID/SECRET을 설정하세요."
    />

    <p class="mt-5 text-center text-xs leading-5 text-stone-400 dark:text-stone-500">
      처음 로그인하면 계정이 자동으로 생성됩니다.<br>
      노트는 로그인한 사용자에게만 보입니다.
    </p>
  </UCard>
</template>
