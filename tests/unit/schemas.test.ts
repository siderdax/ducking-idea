import { describe, expect, it } from 'vitest'
import { createNoteSchema, updateNoteSchema } from '../../shared/schemas'

describe('note schemas', () => {
  it('allows body-only note creation', () => {
    const parsed = createNoteSchema.parse({ body: '첫 줄 제목\n본문' })
    expect(parsed.body).toContain('본문')
    expect(parsed.title).toBe('')
  })

  it('accepts an optional location and rejects out-of-range coordinates', () => {
    expect(createNoteSchema.parse({ body: 'a' }).location).toBeNull()
    expect(createNoteSchema.parse({ body: 'a', location: { latitude: 37.5, longitude: 127 } }).location)
      .toEqual({ latitude: 37.5, longitude: 127, accuracy: null })
    expect(createNoteSchema.safeParse({ body: 'a', location: { latitude: 91, longitude: 0 } }).success).toBe(false)
  })

  it('does not fill defaults on partial update', () => {
    const parsed = updateNoteSchema.parse({ favorite: true })
    expect(parsed).toEqual({ favorite: true })
  })
})
