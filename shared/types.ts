export const NOTE_TYPES = ['idea', 'app', 'game', 'mechanic', 'content', 'link', 'other'] as const
export type NoteType = (typeof NOTE_TYPES)[number]

export const NOTE_STATUSES = ['seed', 'incubating', 'validating', 'building', 'archived'] as const
export type NoteStatus = (typeof NOTE_STATUSES)[number]

export const ASSEMBLY_STATUSES = ['draft', 'active', 'archived'] as const
export type AssemblyStatus = (typeof ASSEMBLY_STATUSES)[number]

export interface AuthUser {
  id: string
  provider: string
  providerId: string
  email: string
  name: string
  avatar: string
}

export interface UpsertUserInput {
  provider: string
  providerId: string
  email?: string
  name?: string
  avatar?: string
}

export interface NoteSummary {
  id: string
  title: string
  type: NoteType
  status: NoteStatus
  favorite: boolean
  tags: string[]
  url: string
  updatedAt: string
}

export interface NotePhoto {
  id: string
  url: string
}

export interface NoteLocation {
  latitude: number
  longitude: number
  /** 오차 반경(m). 기기가 알려주지 않으면 null */
  accuracy: number | null
}

export interface Note extends NoteSummary {
  photos: NotePhoto[]
  body: string
  createdAt: string
  linkCount: number
  backlinkCount: number
}

export interface NoteAttachment {
  id: string
  noteId: string
  filename: string
  mimeType: string
  size: number
  createdAt: string
  url: string
}

export interface NoteDetail extends Note {
  /** 등록 당시 위치. 권한 거부·확인 실패·기능 도입 전 노트는 null */
  location: NoteLocation | null
  attachments: NoteAttachment[]
  links: NoteSummary[]
  backlinks: NoteSummary[]
  related: NoteSummary[]
}

export interface TagCount {
  name: string
  count: number
}

export interface Stats {
  totalNotes: number
  byStatus: Record<NoteStatus, number>
  favorites: number
  assemblies: number
  tags: number
  links: number
}

export interface AssemblySummary {
  id: string
  title: string
  summary: string
  status: AssemblyStatus
  noteCount: number
  createdAt: string
  updatedAt: string
}

export interface Assembly extends AssemblySummary {
  brief: string
  notes: NoteSummary[]
}

export interface CreateNoteInput {
  title?: string
  body?: string
  type?: NoteType
  status?: NoteStatus
  tags?: string[]
  url?: string
  favorite?: boolean
  location?: NoteLocation | null
}

export interface UpdateNoteInput {
  title?: string
  body?: string
  type?: NoteType
  status?: NoteStatus
  tags?: string[]
  url?: string
  favorite?: boolean
}

export interface NoteFilters {
  q?: string
  type?: NoteType | ''
  status?: NoteStatus | ''
  tag?: string
  favorite?: boolean
  sort?: 'updated_desc' | 'created_desc' | 'title_asc'
  limit?: number
  offset?: number
  userId?: string
}

export interface CreateAssemblyInput {
  title: string
  summary?: string
  brief?: string
  status?: AssemblyStatus
  noteIds?: string[]
}

export interface UpdateAssemblyInput {
  title?: string
  summary?: string
  brief?: string
  status?: AssemblyStatus
}

export interface ExportPayload {
  exportedAt: string
  notes: unknown[]
  tags: unknown[]
  links: unknown[]
  assemblies: unknown[]
  noteTags: unknown[]
  assemblyNotes: unknown[]
  attachments: unknown[]
}
