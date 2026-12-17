import type { NotePhoto } from '~~/shared/types'

export function usePhotoViewer() {
  const photos = useState<NotePhoto[]>('photo-viewer-photos', () => [])
  const index = useState<number>('photo-viewer-index', () => 0)
  const open = useState('photo-viewer-open', () => false)

  return {
    photos,
    index,
    open,
    openViewer(list: NotePhoto[], start = 0) {
      if (!list.length) return
      photos.value = list
      index.value = Math.min(Math.max(start, 0), list.length - 1)
      open.value = true
    },
    step(delta: number) {
      const total = photos.value.length
      if (total < 2) return
      index.value = (index.value + delta + total) % total
    }
  }
}
