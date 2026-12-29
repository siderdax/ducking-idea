import { z } from 'zod'
import { ASSEMBLY_STATUSES, NOTE_STATUSES, NOTE_TYPES } from './types'

const tagSchema = z.string().trim().min(1).max(30)
const urlSchema = z.string().trim().max(2000)

export const noteTypeSchema = z.enum(NOTE_TYPES)
export const noteStatusSchema = z.enum(NOTE_STATUSES)
export const assemblyStatusSchema = z.enum(ASSEMBLY_STATUSES)

const noteFields = {
  title: z.string().trim().max(200),
  body: z.string().max(50000),
  type: noteTypeSchema,
  status: noteStatusSchema,
  tags: z.array(tagSchema).max(10),
  url: urlSchema,
  favorite: z.boolean()
}

export const noteLocationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracy: z.number().nonnegative().nullable().optional().default(null)
})

export const createNoteSchema = z.object({
  title: noteFields.title.optional().default(''),
  body: noteFields.body.optional().default(''),
  type: noteFields.type.optional().default('idea'),
  status: noteFields.status.optional().default('seed'),
  tags: noteFields.tags.optional().default([]),
  url: noteFields.url.optional().default(''),
  favorite: noteFields.favorite.optional().default(false),
  location: noteLocationSchema.nullable().optional().default(null)
}).refine(
  data => Boolean(data.title.trim() || data.body.trim()),
  { message: '메모를 입력하세요.', path: ['body'] }
)

export const updateNoteSchema = z.object(noteFields).partial()

export const linkNoteSchema = z.object({
  targetId: z.string().min(1)
})

export const createAssemblySchema = z.object({
  title: z.string().trim().min(1, '어셈블 이름을 입력하세요.').max(200),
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
  // Uploaded bytes only: the model server would fetch any other address, including internal ones.
  image: z.string().regex(/^data:image\/(jpeg|png|webp|gif);base64,[a-z0-9+/]+=*$/i),
  hint: z.string().max(500).optional().default('')
})
