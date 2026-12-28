import {
  canonicalYoutubeUrl,
  extractYoutubeId,
  formatYoutubeHeading,
  type YoutubeMetadata
} from '../../shared/youtube'

export const DEFAULT_YOUTUBE_OEMBED_URL = 'https://www.youtube.com/oembed'

export interface FetchYoutubeMetadataOptions {
  oembedUrl?: string
  fetchFn?: typeof fetch
  timeoutMs?: number
}

export class YoutubeMetadataError extends Error {
  readonly statusCode: number

  constructor(message: string, statusCode: number, options?: ErrorOptions) {
    super(message, options)
    this.name = 'YoutubeMetadataError'
    this.statusCode = statusCode
  }
}

function cleanText(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

export async function fetchYoutubeMetadata(
  rawUrl: string,
  options: FetchYoutubeMetadataOptions = {}
): Promise<YoutubeMetadata> {
  const videoId = extractYoutubeId(rawUrl)
  if (!videoId) {
    throw new YoutubeMetadataError('유효한 YouTube URL이 아닙니다.', 400)
  }

  const endpoint = new URL(options.oembedUrl || DEFAULT_YOUTUBE_OEMBED_URL)
  endpoint.searchParams.set('url', canonicalYoutubeUrl(videoId))
  endpoint.searchParams.set('format', 'json')

  const fetchFn = options.fetchFn ?? fetch
  const timeoutMs = options.timeoutMs ?? 5000

  let response: Response
  try {
    response = await fetchFn(endpoint, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(timeoutMs)
    })
  } catch (error) {
    throw new YoutubeMetadataError('YouTube 정보를 불러오지 못했습니다.', 502, { cause: error })
  }

  if (response.status === 401 || response.status === 403 || response.status === 404) {
    throw new YoutubeMetadataError('YouTube 영상 제목을 찾을 수 없습니다.', 404)
  }

  if (!response.ok) {
    throw new YoutubeMetadataError('YouTube 정보를 불러오지 못했습니다.', 502)
  }

  let payload: { title?: unknown; author_name?: unknown }
  try {
    payload = await response.json() as { title?: unknown; author_name?: unknown }
  } catch (error) {
    throw new YoutubeMetadataError('YouTube 응답을 해석하지 못했습니다.', 502, { cause: error })
  }

  const title = typeof payload.title === 'string' ? cleanText(payload.title) : ''
  const author = typeof payload.author_name === 'string' ? cleanText(payload.author_name) : ''
  const heading = formatYoutubeHeading(title, author)

  if (!heading) {
    throw new YoutubeMetadataError('YouTube 영상 제목을 찾을 수 없습니다.', 404)
  }

  return {
    videoId,
    title,
    author,
    heading
  }
}
