import { expect, test, type Page } from '@playwright/test'
import { createNoteViaApi, gotoHydrated, loginAs, openQuickCapture, uniqueTitle } from './helpers'

const seoul = { latitude: 37.5665, longitude: 126.978, accuracy: 15 }

async function capture(page: Page, title: string) {
  await page.getByTestId('quick-capture-body').fill(title)
  await page.getByTestId('quick-capture-save').click()
  await expect(page).toHaveURL(/\/notes\/[0-9a-f-]+/)
  const id = page.url().split('/').pop()
  return (await page.request.get(`/api/notes/${id}`)).json()
}

test.describe('노트 위치', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page)
  })

  test('위치를 허용하면 현재 위치가 함께 저장되고 상세에 보인다', async ({ page, context }) => {
    await context.grantPermissions(['geolocation'])
    await context.setGeolocation(seoul)
    await gotoHydrated(page, '/')
    await openQuickCapture(page)
    await expect(page.getByTestId('quick-capture-location')).toHaveAttribute('data-status', 'ready')

    const note = await capture(page, uniqueTitle('위치 노트'))
    expect(note.location).toEqual(seoul)

    const card = page.getByTestId('note-location')
    await expect(card).toContainText('37.56650, 126.97800 (±15m)')
    await expect(card.getByRole('link')).toHaveAttribute('href', /query=37\.5665,126\.978$/)
  })

  test('위치를 거부하면 위치 없이 저장된다', async ({ page, context }) => {
    await context.clearPermissions()
    await gotoHydrated(page, '/')
    await openQuickCapture(page)
    await expect(page.getByTestId('quick-capture-location')).toHaveAttribute('data-status', 'unavailable')

    const note = await capture(page, uniqueTitle('거부 노트'))
    expect(note.location).toBeNull()
    await expect(page.getByTestId('note-title-display')).toBeVisible()
    await expect(page.getByTestId('note-location')).toHaveCount(0)
  })

  test('권한 창에 답하지 않아도 위치 없이 저장된다', async ({ page }) => {
    await page.addInitScript(() => {
      navigator.geolocation.getCurrentPosition = () => {}
    })
    await gotoHydrated(page, '/')
    await openQuickCapture(page)
    await expect(page.getByTestId('quick-capture-location')).toHaveAttribute('data-status', 'locating')

    const note = await capture(page, uniqueTitle('무응답 노트'))
    expect(note.location).toBeNull()
  })

  test('위치 없이 등록된 기존 노트에는 위치 카드가 없다', async ({ page }) => {
    const note = await createNoteViaApi(page, { body: uniqueTitle('기존 노트') })
    await gotoHydrated(page, `/notes/${note.id}`)
    await expect(page.getByTestId('note-title-display')).toBeVisible()
    await expect(page.getByTestId('note-location')).toHaveCount(0)
  })
})
