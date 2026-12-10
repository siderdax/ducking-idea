<script setup lang="ts">
import type { NoteType } from '~~/shared/types'

defineProps<{ type: NoteType }>()
</script>

<template>
  <UBadge
    :color="TYPE_COLORS[type]"
    variant="subtle"
    size="sm"
    :label="TYPE_LABELS[type]"
  />
</template>
