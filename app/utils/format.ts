import type { NoteLocation } from '../../shared/types'
import { extractYoutubeId } from '../../shared/youtube'

export function formatRelative(value: string, nowDate = new Date(), locale = 'ko'): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const diff = Math.max(nowDate.getTime() - date.getTime(), 0)
  const minutes = Math.floor(diff / 60000)

  if (minutes < 1) return locale === 'en' ? 'just now' : '방금 전'

  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  if (minutes < 60) return formatter.format(-minutes, 'minute')

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return formatter.format(-hours, 'hour')

  const days = Math.floor(hours / 24)
  if (days < 7) return formatter.format(-days, 'day')

  return new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(date)
}

export function formatDate(value: string, locale = 'ko'): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(date)
}

export function normalizeUrl(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  if (/^[\w-]+(\.[\w-]+)+/.test(trimmed)) return `https://${trimmed}`
  return trimmed
}

export function domainOf(value: string): string {
  try {
    return new URL(normalizeUrl(value)).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

export function youtubeId(value: string): string | null {
  return extractYoutubeId(value)
}

export function truncate(value: string, max = 140): string {
  const text = value.replace(/\s+/g, ' ').trim()
  return text.length > max ? `${text.slice(0, max)}…` : text
}

export function mapUrl({ latitude, longitude }: NoteLocation): string {
  return `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
}

export function formatLocation({ latitude, longitude, accuracy }: NoteLocation): string {
  const coordinates = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`
  return accuracy === null ? coordinates : `${coordinates} (±${Math.round(accuracy)}m)`
}
