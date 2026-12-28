import type { NoteLocation } from '../../shared/types'

/** 이보다 오래된 좌표는 저장 시점의 위치로 보지 않고 다시 확인한다. */
const FRESH_MS = 2 * 60_000
const LOCATE_TIMEOUT_MS = 10_000
/** 권한 창을 무시하거나 GPS가 늦어도 저장이 막히지 않게 하는 상한 */
const SAVE_WAIT_MS = 5_000

export type LocationStatus = 'idle' | 'locating' | 'ready' | 'unavailable'

function requestPosition(): Promise<NoteLocation | null> {
  // 비보안 컨텍스트에서는 navigator.geolocation이 없거나 즉시 거부된다.
  if (!import.meta.client || !navigator.geolocation) return Promise.resolve(null)

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({
        latitude: coords.latitude,
        longitude: coords.longitude,
        accuracy: Number.isFinite(coords.accuracy) ? coords.accuracy : null
      }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: LOCATE_TIMEOUT_MS, maximumAge: 60_000 }
    )
  })
}

export function useCurrentLocation() {
  const status = ref<LocationStatus>('idle')

  let current: NoteLocation | null = null
  let locatedAt = 0
  let pending: Promise<NoteLocation | null> | null = null

  function locate() {
    current = null
    status.value = 'locating'

    const request = requestPosition().then((location) => {
      // 그사이 reset되거나 새 요청이 시작됐으면 이 결과는 버린다.
      if (pending !== request) return location
      pending = null
      current = location
      locatedAt = Date.now()
      status.value = location ? 'ready' : 'unavailable'
      return location
    })
    pending = request
    return request
  }

  function reset() {
    current = null
    pending = null
    status.value = 'idle'
  }

  /** 저장에 쓸 위치. 거부·실패·시간 초과면 null */
  async function resolveForSave(): Promise<NoteLocation | null> {
    if (status.value === 'unavailable') return null
    if (current && Date.now() - locatedAt < FRESH_MS) return current

    let timer: ReturnType<typeof setTimeout> | undefined
    const timeout = new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), SAVE_WAIT_MS)
    })
    try {
      return await Promise.race([pending ?? locate(), timeout])
    } finally {
      clearTimeout(timer)
    }
  }

  return { status: readonly(status), locate, reset, resolveForSave }
}
