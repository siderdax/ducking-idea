import { z } from 'zod'
import { ASSEMBLY_STATUSES, NOTE_STATUSES, NOTE_TYPES } from './types'

const tagSchema = z.string().trim().min(1).max(30)
const urlSchema = z.string().trim().max(2000)

export const noteTypeSchema = z.enum(NOTE_TYPES)
export const noteStatusSchema = z.enum(NOTE_STATUSES)
export const assemblyStatusSchema = z.enum(ASSEMBLY_STATUSES)

export const createNoteSchema = z.object({
  title: z.string().trim().min(1, '제목을 입력하세요.').max(200),
  body: z.string().max(50000).optional().default(''),
  type: noteTypeSchema.optional().default('idea'),
  status: noteStatusSchema.optional().default('seed'),
  tags: z.array(tagSchema).max(10).optional().default([]),
  url: urlSchema.optional().default(''),
  favorite: z.boolean().optional().default(false)
})

export const updateNoteSchema = createNoteSchema.partial()

export const linkNoteSchema = z.object({
  targetId: z.string().min(1)
})

export const createAssemblySchema = z.object({
  title: z.string().trim().min(1, '조립 이름을 입력하세요.').max(200),
  summary: z.string().max(5000).optional().default(''),
  brief: z.string().max(50000).optional().default(''),
  status: assemblyStatusSchema.optional().default('draft'),
  noteIds: z.array(z.string()).max(50).optional().default([])
})

export const updateAssemblySchema = createAssemblySchema.partial()

export const assemblyNoteSchema = z.object({
  noteId: z.string().min(1)
})

export const ocrSchema = z.object({
  image: z.string().min(20),
  hint: z.string().max(500).optional().default('')
})
