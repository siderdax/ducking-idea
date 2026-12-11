import type { Page } from '@playwright/test'

export async function waitForHydration(page: Page) {
  await page.waitForFunction(
    () => document.documentElement.dataset.hydrated === 'true',
    undefined,
    { timeout: 20_000 }
  )
}

export async function gotoHydrated(page: Page, path: string) {
  await page.goto(path)
  await waitForHydration(page)
}

export async function loginAs(page: Page, name = 'E2E User') {
  const response = await page.request.post('/api/auth/test', { data: { name } })
  if (!response.ok()) {
    throw new Error(`테스트 로그인 실패: ${response.status()} ${await response.text()}`)
  }
}

export function uniqueTitle(prefix: string) {
  return `${prefix} ${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
}

export async function openFloatingMenu(page: Page) {
  await page.getByTestId('floating-actions-toggle').hover()
}

export async function openQuickCapture(page: Page) {
  await openFloatingMenu(page)
  await page.getByTestId('quick-capture-fab').click()
}

export async function openChat(page: Page) {
  await openFloatingMenu(page)
  await page.getByTestId('chat-fab').click()
}

export async function createNoteViaApi(page: Page, data: Record<string, unknown>) {
  const response = await page.request.post('/api/notes', { data })
  if (!response.ok()) {
    throw new Error(`노트 생성 실패: ${response.status()} ${await response.text()}`)
  }
  return response.json() as Promise<{ id: string; title: string }>
}
