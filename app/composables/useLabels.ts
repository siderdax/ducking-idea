import type { AssemblyStatus, NoteStatus } from '~~/shared/types'

export function useLabels() {
  const { t } = useI18n()

  const statusLabels = computed<Record<NoteStatus, string>>(() => ({
    seed: t('status.seed'),
    incubating: t('status.incubating'),
    validating: t('status.validating'),
    building: t('status.building'),
    archived: t('status.archived')
  }))

  const statusOptions = computed(() => Object.entries(statusLabels.value).map(([value, label]) => ({ value, label })))

  const assemblyStatusLabels = computed<Record<AssemblyStatus, string>>(() => ({
    draft: t('assemblyStatus.draft'),
    active: t('assemblyStatus.active'),
    archived: t('assemblyStatus.archived')
  }))

  const assemblyStatusOptions = computed(() => Object.entries(assemblyStatusLabels.value).map(([value, label]) => ({ value, label })))

  const sortOptions = computed(() => [
    { value: 'updated_desc', label: t('notes.sortUpdated') },
    { value: 'created_desc', label: t('notes.sortCreated') },
    { value: 'title_asc', label: t('notes.sortTitle') }
  ])

  return {
    statusLabels,
    statusOptions,
    assemblyStatusLabels,
    assemblyStatusOptions,
    sortOptions
  }
}
