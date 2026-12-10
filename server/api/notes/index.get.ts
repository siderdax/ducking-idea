import { z } from 'zod'
import { NOTE_STATUSES, NOTE_TYPES } from '~~/shared/types'

const querySchema = z.object({
  q: z.string().optional().default(''),
  type: z.enum([...NOTE_TYPES, '']).optional().default(''),
  status: z.enum([...NOTE_STATUSES, '']).optional().default(''),
  tag: z.string().optional().default(''),
  favorite: z.enum(['true', 'false', '']).optional().default(''),
  sort: z.enum(['updated_desc', 'created_desc', 'title_asc']).optional().default('updated_desc'),
  limit: z.coerce.number().int().min(1).max(200).optional().default(50),
  offset: z.coerce.number().int().min(0).optional().default(0)
})

export default defineEventHandler((event) => {
  const parsed = querySchema.safeParse(getQuery(event))
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: '잘못된 검색 조건입니다.', data: parsed.error.flatten() })
  }

  const { favorite, ...filters } = parsed.data
  return useRepository().listNotes({
    ...filters,
    userId: getUserId(event),
    favorite: favorite === '' ? undefined : favorite === 'true'
  })
})
