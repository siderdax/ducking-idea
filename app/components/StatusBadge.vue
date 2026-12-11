<script setup lang="ts">
import type { NoteStatus } from '~~/shared/types'

defineProps<{ status: NoteStatus }>()
const { statusLabels } = useLabels()
</script>

<template>
  <UBadge
    color="neutral"
    variant="soft"
    size="sm"
    :label="statusLabels[status]"
    :class="STATUS_BADGE_CLASSES[status]"
  />
</template>
