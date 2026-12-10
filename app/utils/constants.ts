import type { AssemblyStatus, NoteStatus } from '~~/shared/types'

export const STATUS_COLORS: Record<NoteStatus, string> = {
  seed: 'neutral',
  incubating: 'amber',
  validating: 'sky',
  building: 'emerald',
  archived: 'neutral'
}

export const ASSEMBLY_STATUS_COLORS: Record<AssemblyStatus, string> = {
  draft: 'neutral',
  active: 'emerald',
  archived: 'neutral'
}
