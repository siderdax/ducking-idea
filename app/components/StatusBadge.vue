<script setup lang="ts">
import type { NoteStatus } from '~~/shared/types'

defineProps<{ status: NoteStatus }>()
</script>

<template>
  <UBadge
    :color="STATUS_COLORS[status]"
    variant="soft"
    size="sm"
    :label="STATUS_LABELS[status]"
  />
</template>
