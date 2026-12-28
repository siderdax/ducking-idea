import {
  extractYoutubeId,
  prependYoutubeHeading,
  type YoutubeMetadata
} from '../../shared/youtube'

interface UseYoutubeTitleFillOptions {
  url: () => string
  body: () => string
  setBody: (nextBody: string) => void
  addedMessage: () => string
}

export function useYoutubeTitleFill(options: UseYoutubeTitleFillOptions) {
  const loading = ref(false)
  const statusMessage = ref('')

  let processedVideoId: string | null = extractYoutubeId(options.url())
  let inFlight: {
    videoId: string
    controller: AbortController
    promise: Promise<boolean>
  } | null = null

  function abortInFlight() {
    if (!inFlight) return
    inFlight.controller.abort()
    inFlight = null
    loading.value = false
  }

  function reset(initialUrl = '') {
    abortInFlight()
    statusMessage.value = ''
    processedVideoId = extractYoutubeId(initialUrl)
  }

  watch(
    () => extractYoutubeId(options.url()),
    (nextId, prevId) => {
      if (nextId === prevId) return
      statusMessage.value = ''
      if (inFlight && inFlight.videoId !== nextId) {
        abortInFlight()
      }
      if (!nextId) {
        processedVideoId = null
      }
    }
  )

  async function fetchIfNeeded(): Promise<boolean> {
    const rawUrl = options.url().trim()
    const videoId = extractYoutubeId(rawUrl)

    if (!videoId) {
      abortInFlight()
      return false
    }

    if (videoId === processedVideoId) {
      return false
    }

    if (inFlight?.videoId === videoId) {
      return inFlight.promise
    }

    abortInFlight()

    const controller = new AbortController()
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(6000)])
    loading.value = true

    const promise = (async () => {
      try {
        const metadata = await $fetch<YoutubeMetadata>('/api/youtube/metadata', {
          query: { url: rawUrl },
          signal
        })

        if (controller.signal.aborted) return false
        if (extractYoutubeId(options.url()) !== videoId) return false

        processedVideoId = videoId

        const currentBody = options.body()
        const nextBody = prependYoutubeHeading(currentBody, metadata.heading)
        if (nextBody !== currentBody) {
          options.setBody(nextBody)
          statusMessage.value = options.addedMessage()
          return true
        }
        return false
      } catch {
        if (!controller.signal.aborted && extractYoutubeId(options.url()) === videoId) {
          processedVideoId = videoId
        }
        return false
      } finally {
        if (inFlight?.controller === controller) {
          inFlight = null
          loading.value = false
        }
      }
    })()

    inFlight = { videoId, controller, promise }
    return promise
  }

  function onUrlBlur() {
    void fetchIfNeeded()
  }

  async function flush() {
    if (inFlight) {
      await inFlight.promise
      return
    }
    await fetchIfNeeded()
  }

  onBeforeUnmount(abortInFlight)

  return {
    loading,
    statusMessage,
    onUrlBlur,
    flush,
    reset
  }
}
