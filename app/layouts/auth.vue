<template>
  <div class="relative flex min-h-svh items-center justify-center overflow-hidden bg-stone-50 px-4 py-10 dark:bg-stone-950">
    <div class="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-amber-200/50 blur-3xl dark:bg-amber-900/20" />
    <div class="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-emerald-200/40 blur-3xl dark:bg-emerald-900/20" />
    <div class="absolute right-4 top-4">
      <LanguageSwitcher />
    </div>
    <div class="relative w-full max-w-md">
      <slot />
    </div>
  </div>
</template>
