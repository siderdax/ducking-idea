<script setup lang="ts">
import type { NoteStatus } from '~~/shared/types'

defineProps<{ status: NoteStatus }>()
const { statusLabels } = useLabels()
</script>

<template>
  <UBadge
    :color="STATUS_COLORS[status]"
    variant="soft"
    size="sm"
    :label="statusLabels[status]"
  />
</template>
