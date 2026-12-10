import { describe, expect, it } from 'vitest'
import { createNoteSchema, updateNoteSchema } from '../../shared/schemas'

describe('note schemas', () => {
  it('allows body-only note creation', () => {
    const parsed = createNoteSchema.parse({ body: '첫 줄 제목\n본문' })
    expect(parsed.body).toContain('본문')
    expect(parsed.title).toBe('')
  })

  it('does not fill defaults on partial update', () => {
    const parsed = updateNoteSchema.parse({ favorite: true })
    expect(parsed).toEqual({ favorite: true })
  })
})
