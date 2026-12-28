import { describe, expect, it, vi } from 'vitest'
import {
  canonicalYoutubeUrl,
  extractYoutubeId,
  formatYoutubeHeading,
  prependYoutubeHeading
} from '../../shared/youtube'
import { fetchYoutubeMetadata, YoutubeMetadataError } from '../../server/utils/youtube'

describe('youtube shared helpers', () => {
  it('extracts video ids from supported youtube URL formats', () => {
    expect(extractYoutubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
    expect(extractYoutubeId('https://www.youtube.com/watch?list=PL123&v=dQw4w9WgXcQ&t=42s')).toBe('dQw4w9WgXcQ')
    expect(extractYoutubeId('https://m.youtube.com/watch?si=abc&v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
    expect(extractYoutubeId('https://music.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
    expect(extractYoutubeId('https://youtu.be/dQw4w9WgXcQ?si=share')).toBe('dQw4w9WgXcQ')
    expect(extractYoutubeId('https://youtube.com/shorts/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
    expect(extractYoutubeId('https://www.youtube.com/embed/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
    expect(extractYoutubeId('https://www.youtube.com/live/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
    expect(extractYoutubeId('youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
    expect(extractYoutubeId('youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
  })

  it('rejects non-youtube hosts and invalid video ids', () => {
    expect(extractYoutubeId('')).toBeNull()
    expect(extractYoutubeId('https://example.com/watch?v=dQw4w9WgXcQ')).toBeNull()
    expect(extractYoutubeId('https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ')).toBeNull()
    expect(extractYoutubeId('https://www.youtube.com/watch?v=short')).toBeNull()
    expect(extractYoutubeId('https://www.youtube.com/playlist?list=PL1234567890')).toBeNull()
    expect(extractYoutubeId('javascript:alert(1)')).toBeNull()
  })

  it('formats heading as title - author and collapses whitespace', () => {
    expect(formatYoutubeHeading('  영상   제목  ', '  채널명 ')).toBe('영상 제목 - 채널명')
    expect(formatYoutubeHeading('영상 제목', '')).toBe('영상 제목')
    expect(formatYoutubeHeading('   ', '채널명')).toBe('')
  })

  it('prepends heading at top of body and avoids duplicate insertion', () => {
    expect(prependYoutubeHeading('', '영상 제목 - 채널명')).toBe('영상 제목 - 채널명')
    expect(prependYoutubeHeading('   \n  ', '영상 제목 - 채널명')).toBe('영상 제목 - 채널명')
    expect(prependYoutubeHeading('기존 메모', '영상 제목 - 채널명')).toBe('영상 제목 - 채널명\n\n기존 메모')
    expect(prependYoutubeHeading('\n\n기존 메모', '영상 제목 - 채널명')).toBe('영상 제목 - 채널명\n\n기존 메모')
    expect(prependYoutubeHeading('영상 제목 - 채널명\n\n기존 메모', '영상 제목 - 채널명')).toBe(
      '영상 제목 - 채널명\n\n기존 메모'
    )
    expect(prependYoutubeHeading('기존 메모', '')).toBe('기존 메모')
  })

  it('builds canonical watch URL from video id', () => {
    expect(canonicalYoutubeUrl('dQw4w9WgXcQ')).toBe('https://www.youtube.com/watch?v=dQw4w9WgXcQ')
  })
})

describe('fetchYoutubeMetadata', () => {
  it('fetches oEmbed metadata using canonical youtube URL', async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          title: 'Never Gonna Give You Up',
          author_name: 'Rick Astley'
        }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      )
    )

    const result = await fetchYoutubeMetadata('https://youtu.be/dQw4w9WgXcQ?si=tracking', {
      oembedUrl: 'https://oembed.example/oembed',
      fetchFn
    })

    expect(result).toEqual({
      videoId: 'dQw4w9WgXcQ',
      title: 'Never Gonna Give You Up',
      author: 'Rick Astley',
      heading: 'Never Gonna Give You Up - Rick Astley'
    })

    const requestedUrl = new URL(String(fetchFn.mock.calls[0]?.[0]))
    expect(requestedUrl.origin + requestedUrl.pathname).toBe('https://oembed.example/oembed')
    expect(requestedUrl.searchParams.get('url')).toBe('https://www.youtube.com/watch?v=dQw4w9WgXcQ')
    expect(requestedUrl.searchParams.get('format')).toBe('json')
  })

  it('rejects non-youtube URLs before making network calls', async () => {
    const fetchFn = vi.fn<typeof fetch>()

    await expect(
      fetchYoutubeMetadata('https://example.com/video', { fetchFn })
    ).rejects.toMatchObject({
      name: 'YoutubeMetadataError',
      statusCode: 400
    })

    expect(fetchFn).not.toHaveBeenCalled()
  })

  it('maps 401/403/404 oEmbed responses to 404 YoutubeMetadataError', async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(new Response('Unauthorized', { status: 401 }))

    await expect(
      fetchYoutubeMetadata('https://youtu.be/dQw4w9WgXcQ', { fetchFn })
    ).rejects.toMatchObject({
      name: 'YoutubeMetadataError',
      statusCode: 404
    })
  })

  it('wraps network errors as 502 YoutubeMetadataError with cause', async () => {
    const cause = new Error('connect ECONNREFUSED')
    const fetchFn = vi.fn<typeof fetch>().mockRejectedValue(cause)

    let thrown: unknown
    try {
      await fetchYoutubeMetadata('https://youtu.be/dQw4w9WgXcQ', { fetchFn })
    } catch (error) {
      thrown = error
    }

    expect(thrown).toBeInstanceOf(YoutubeMetadataError)
    expect((thrown as YoutubeMetadataError).statusCode).toBe(502)
    expect((thrown as YoutubeMetadataError).cause).toBe(cause)
  })
})
