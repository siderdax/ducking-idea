export const YOUTUBE_ID_PATTERN = /^[\w-]{11}$/

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
  'youtu.be',
  'www.youtu.be'
])

const PATH_VIDEO_PREFIXES = new Set(['embed', 'shorts', 'live', 'v'])

export interface YoutubeMetadata {
  videoId: string
  title: string
  author: string
  heading: string
}

function normalizeCandidateUrl(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  if (trimmed.startsWith('//')) return `https:${trimmed}`
  if (/^[\w-]+(\.[\w-]+)+/.test(trimmed)) return `https://${trimmed}`
  return trimmed
}

function cleanText(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

export function extractYoutubeId(value: string): string | null {
  const normalized = normalizeCandidateUrl(value)
  if (!normalized) return null

  let parsed: URL
  try {
    parsed = new URL(normalized)
  } catch {
    return null
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null

  const host = parsed.hostname.toLowerCase()
  if (!YOUTUBE_HOSTS.has(host)) return null

  const segments = parsed.pathname.split('/').filter(Boolean)

  if (host === 'youtu.be' || host === 'www.youtu.be') {
    const id = segments[0] ?? ''
    return YOUTUBE_ID_PATTERN.test(id) ? id : null
  }

  if (segments[0] === 'watch') {
    const id = parsed.searchParams.get('v') ?? ''
    return YOUTUBE_ID_PATTERN.test(id) ? id : null
  }

  if (segments[0] && PATH_VIDEO_PREFIXES.has(segments[0])) {
    const id = segments[1] ?? ''
    return YOUTUBE_ID_PATTERN.test(id) ? id : null
  }

  return null
}

export function canonicalYoutubeUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`
}

export function formatYoutubeHeading(title: string, author = ''): string {
  const cleanTitle = cleanText(title)
  if (!cleanTitle) return ''

  const cleanAuthor = cleanText(author)
  return cleanAuthor ? `${cleanTitle} - ${cleanAuthor}` : cleanTitle
}

export function prependYoutubeHeading(body: string, heading: string): string {
  const cleanHeading = heading.trim()
  if (!cleanHeading) return body

  const trimmedBody = body.trimStart()
  if (!trimmedBody) return cleanHeading

  const firstLine = trimmedBody.split('\n')[0]?.trim() ?? ''
  if (firstLine === cleanHeading) return body

  return `${cleanHeading}\n\n${trimmedBody}`
}
