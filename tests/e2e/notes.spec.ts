import { expect, test } from '@playwright/test'
import { gotoHydrated, loginAs, uniqueTitle, waitForHydration } from './helpers'

test.describe('노트', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page)
  })

  test('빠른 캡처로 노트를 만들고, 수정하고, 검색하고, 삭제한다', async ({ page }) => {
    const title = uniqueTitle('E2E 노트')
    await gotoHydrated(page, '/')

    await page.getByTestId('topbar-quick-capture').click()
    await expect(page.getByTestId('quick-capture-title')).toBeVisible()
    await page.getByTestId('quick-capture-title').fill(title)
    await page.getByTestId('quick-capture-body').fill('빠른 캡처로 만든 본문')
    await page.getByTestId('quick-capture-url').fill('https://example.com/idea')
    await page.getByTestId('quick-capture-save').click()

    await expect(page).toHaveURL(/\/notes\/[0-9a-f-]+/)
    await expect(page.getByTestId('note-title')).toHaveValue(title)
    await expect(page.getByRole('link', { name: 'example.com' })).toBeVisible()

    await page.getByTestId('note-body').fill('수정된 본문입니다.')
    await page.getByTestId('note-save').click()
    await expect(page.getByText('저장했습니다.', { exact: true })).toBeVisible()

    await page.getByRole('link', { name: '노트 목록' }).click()
    await page.getByTestId('notes-search').fill(title)
    await expect(page.getByText(title)).toBeVisible()

    await page.getByText(title).first().click()
    await expect(page.getByTestId('note-body')).toHaveValue('수정된 본문입니다.')

    await page.getByTestId('note-delete').click()
    await page.getByTestId('note-delete-confirm').click()
    await expect(page).toHaveURL(/\/notes$/)
    await expect(page.getByText(title)).not.toBeVisible()
  })

  test('즐겨찾기 필터가 동작한다', async ({ page }) => {
    const title = uniqueTitle('즐겨찾기 노트')
    await gotoHydrated(page, '/')
    await page.getByTestId('topbar-quick-capture').click()
    await page.getByTestId('quick-capture-title').fill(title)
    await page.getByTestId('quick-capture-save').click()
    await expect(page).toHaveURL(/\/notes\//)

    await page.locator('[aria-label="즐겨찾기"]').click()
    await page.getByRole('link', { name: '노트 목록' }).click()
    await page.getByTestId('notes-favorite-filter').click()
    await expect(page.getByText(title)).toBeVisible()
  })

  test('링크를 추가하면 연결된 노트와 백링크가 보인다', async ({ page }) => {
    const sourceTitle = uniqueTitle('연결 원본')
    const targetTitle = uniqueTitle('연결 대상')

    const source = await page.request.post('/api/notes', {
      data: { title: sourceTitle, body: '원본' }
    }).then(response => response.json()) as { id: string }
    await page.request.post('/api/notes', {
      data: { title: targetTitle, body: '대상' }
    })

    await gotoHydrated(page, `/notes/${source.id}`)
    await page.getByTestId('note-link-select').click()
    await page.getByRole('option', { name: targetTitle }).click()
    await page.getByTestId('note-add-link').click()

    await expect(page.getByText('노트를 연결했습니다.', { exact: true })).toBeVisible()
    await expect(page.getByText(targetTitle)).toBeVisible()

    await page.reload()
    await waitForHydration(page)
    await expect(page.getByText(targetTitle)).toBeVisible()
  })
})
