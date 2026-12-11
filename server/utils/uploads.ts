import { mkdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import type { H3Event } from 'h3'

export function uploadsDir(event?: H3Event): string {
  const config = useRuntimeConfig(event)
  return join(dirname(String(config.databasePath)), 'uploads')
}

export function ensureUploadsDir(event?: H3Event): string {
  const dir = uploadsDir(event)
  mkdirSync(dir, { recursive: true })
  return dir
}

export function uploadFilePath(event: H3Event, filename: string): string {
  return join(uploadsDir(event), filename)
}

export function removeUploadFile(event: H3Event, filename: string): void {
  try {
    rmSync(uploadFilePath(event, filename), { force: true })
  } catch {
    // The file may already be gone; the DB row is the source of truth.
  }
}
