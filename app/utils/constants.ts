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

export const TAG_COLORS = [
  'primary',
  'success',
  'info',
  'warning',
  'error',
  'neutral'
] as const

export type TagColor = (typeof TAG_COLORS)[number]

export function tagColor(tag: string): TagColor {
  let hash = 0
  for (let index = 0; index < tag.length; index += 1) {
    hash = (hash * 31 + tag.charCodeAt(index)) >>> 0
  }
  return TAG_COLORS[hash % TAG_COLORS.length]!
}
