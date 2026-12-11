import { describe, expect, it } from 'vitest'
import { domainOf, formatRelative, normalizeUrl, truncate, youtubeId } from '../../app/utils/format'
import { contentToText, toChatMessages } from '../../app/utils/chat'
import { agentApiUrl } from '../../app/utils/agent'
import { tagColor } from '../../app/utils/constants'

describe('format utils', () => {
  const now = new Date('2026-12-11T12:00:00.000Z')

  it('formats relative time in Korean', () => {
    expect(formatRelative('2026-12-11T11:59:40.000Z', now)).toBe('방금 전')
    expect(formatRelative('2026-12-11T11:55:00.000Z', now)).toBe('5분 전')
    expect(formatRelative('2026-12-11T09:00:00.000Z', now)).toBe('3시간 전')
    expect(formatRelative('2026-12-10T12:00:00.000Z', now)).toBe('어제')
  })

  it('normalizes and parses urls', () => {
    expect(normalizeUrl('example.com')).toBe('https://example.com')
    expect(normalizeUrl('https://example.com')).toBe('https://example.com')
    expect(domainOf('https://www.youtube.com/watch?v=abc123')).toBe('youtube.com')
  })

  it('extracts youtube ids', () => {
    expect(youtubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
    expect(youtubeId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
    expect(youtubeId('https://example.com')).toBeNull()
  })

  it('truncates long text', () => {
    expect(truncate('a'.repeat(200), 10)).toBe('aaaaaaaaaa…')
    expect(truncate('  hello   world  ')).toBe('hello world')
  })

  it('builds an absolute agent API URL', () => {
    expect(agentApiUrl('https://note.steelcup.net')).toBe('https://note.steelcup.net/api/agent')
  })
})

describe('tag colors', () => {
  it('returns a stable semantic color for a tag', () => {
    expect(tagColor('게임')).toBe(tagColor('게임'))
    expect(tagColor('게임')).toMatch(/^(primary|success|info|warning|error|neutral)$/)
  })

  it('varies colors across different tags', () => {
    const colors = new Set(['게임', '앱', '소셜', '제품', '콘텐츠'].map(tagColor))
    expect(colors.size).toBeGreaterThan(1)
  })
})

describe('chat utils', () => {
  it('converts string and block content to text', () => {
    expect(contentToText('hello')).toBe('hello')
    expect(contentToText([{ type: 'text', text: 'hello ' }, { type: 'text', text: 'world' }])).toBe('hello world')
    expect(contentToText(null)).toBe('')
  })

  it('maps langchain messages to Nuxt UI chat messages', () => {
    const messages = toChatMessages([
      { id: '1', type: 'human', content: '안녕' },
      { id: '2', type: 'ai', content: [{ type: 'text', text: '반가워요' }] },
      { id: '3', type: 'system', content: '무시' },
      { id: '4', type: 'ai', content: '   ' }
    ])

    expect(messages).toEqual([
      { id: '1', role: 'user', parts: [{ type: 'text', text: '안녕' }] },
      { id: '2', role: 'assistant', parts: [{ type: 'text', text: '반가워요' }] }
    ])
  })

  it('maps reasoning content before the answer', () => {
    const messages = toChatMessages([
      {
        id: '1',
        type: 'ai',
        content: 'answer',
        additional_kwargs: { reasoning_content: 'think' }
      }
    ])

    expect(messages[0]?.parts).toEqual([
      { type: 'reasoning', text: 'think' },
      { type: 'text', text: 'answer' }
    ])
  })

  it('maps reasoning content blocks from the model', () => {
    const messages = toChatMessages([
      {
        id: '1',
        type: 'ai',
        content: [
          { type: 'reasoning', reasoning: 'think' },
          { type: 'text', text: 'answer' }
        ]
      }
    ])

    expect(messages[0]?.parts).toEqual([
      { type: 'reasoning', text: 'think' },
      { type: 'text', text: 'answer' }
    ])
  })

  it('merges tool-call turns into one assistant message', () => {
    const messages = toChatMessages([
      { id: '1', type: 'human', content: '요약해줘' },
      {
        id: '2',
        type: 'ai',
        content: [
          { type: 'reasoning', reasoning: 'search' },
          { type: 'tool_call', id: 'call_1', name: 'search_notes', args: {} }
        ]
      },
      { id: '3', type: 'tool', content: '{"notes":[]}' },
      {
        id: '4',
        type: 'ai',
        content: [
          { type: 'reasoning', reasoning: 'report' },
          { type: 'text', text: '노트가 없습니다.' }
        ]
      }
    ])

    expect(messages).toEqual([
      { id: '1', role: 'user', parts: [{ type: 'text', text: '요약해줘' }] },
      {
        id: '2',
        role: 'assistant',
        parts: [
          { type: 'reasoning', text: 'search' },
          { type: 'tool', text: 'search_notes' },
          { type: 'reasoning', text: 'report' },
          { type: 'text', text: '노트가 없습니다.' }
        ]
      }
    ])
  })

  it('keeps an empty assistant turn while streaming', () => {
    const messages = toChatMessages(
      [{ id: '1', type: 'ai', content: '' }],
      { keepEmptyAssistant: true }
    )

    expect(messages).toEqual([
      { id: '1', role: 'assistant', parts: [] }
    ])
  })
})
