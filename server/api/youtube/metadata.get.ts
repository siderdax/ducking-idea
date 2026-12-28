import { extractYoutubeId, type YoutubeMetadata } from '~~/shared/youtube'
import { DEFAULT_YOUTUBE_OEMBED_URL, fetchYoutubeMetadata, YoutubeMetadataError } from '../../utils/youtube'

const CACHE_TTL_MS = 10 * 60 * 1000
const MAX_CACHE_SIZE = 200

const cache = new Map<string, { data: YoutubeMetadata; expiresAt: number }>()

function getCached(key: string): YoutubeMetadata | null {
  const entry = cache.get(key)
  if (!entry) return null
  if (entry.expiresAt <= Date.now()) {
    cache.delete(key)
    return null
  }
  return entry.data
}

function setCached(key: string, data: YoutubeMetadata) {
  if (cache.size >= MAX_CACHE_SIZE) {
    const oldestKey = cache.keys().next().value
    if (oldestKey) cache.delete(oldestKey)
  }
  cache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS })
}

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const rawUrl = typeof query.url === 'string' ? query.url.trim() : ''
  const videoId = extractYoutubeId(rawUrl)

  if (!videoId) {
    throw createError({
      statusCode: 400,
      statusMessage: '유효한 YouTube URL이 아닙니다.'
    })
  }

  const config = useRuntimeConfig(event)
  const oembedUrl = String(config.youtubeOembedUrl || DEFAULT_YOUTUBE_OEMBED_URL)
  const cacheKey = `${oembedUrl}:${videoId}`

  const cached = getCached(cacheKey)
  if (cached) return cached

  try {
    const metadata = await fetchYoutubeMetadata(rawUrl, { oembedUrl })
    setCached(cacheKey, metadata)
    return metadata
  } catch (error) {
    if (error instanceof YoutubeMetadataError) {
      throw createError({
        statusCode: error.statusCode,
        statusMessage: error.message
      })
    }
    throw createError({
      statusCode: 502,
      statusMessage: 'YouTube 정보를 불러오지 못했습니다.'
    })
  }
})
