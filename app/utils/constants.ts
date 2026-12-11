import type { AssemblyStatus, NoteStatus } from '~~/shared/types'

export const STATUS_BADGE_CLASSES: Record<NoteStatus, string> = {
  seed: 'bg-stone-100 text-stone-600 ring-1 ring-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:ring-stone-700',
  incubating: 'bg-amber-100 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:ring-amber-900/50',
  validating: 'bg-sky-100 text-sky-700 ring-1 ring-sky-200 dark:bg-sky-900/30 dark:text-sky-300 dark:ring-sky-900/50',
  building: 'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:ring-emerald-900/50',
  archived: 'bg-violet-100 text-violet-700 ring-1 ring-violet-200 dark:bg-violet-900/30 dark:text-violet-300 dark:ring-violet-900/50'
}

export const ASSEMBLY_STATUS_COLORS: Record<AssemblyStatus, string> = {
  draft: 'neutral',
  active: 'emerald',
  archived: 'neutral'
}
