import { expect, test } from '@playwright/test'
import { createNoteViaApi, gotoHydrated, loginAs, uniqueTitle } from './helpers'

test.describe('어셈블실', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page)
  })

  test('어셈블을 만들고 노트를 추가하고 브리프를 저장한다', async ({ page }) => {
    const noteTitle = uniqueTitle('어셈블 노트')
    const note = await createNoteViaApi(page, { title: noteTitle, body: '어셈블에 들어갈 아이디어' })
    const assemblyTitle = uniqueTitle('E2E 어셈블')

    await gotoHydrated(page, '/assemblies')
    await page.getByTestId('assembly-new').click()
    await page.getByTestId('assembly-title-input').fill(assemblyTitle)
    await page.getByTestId('assembly-create').click()

    await expect(page).toHaveURL(/\/assemblies\/[0-9a-f-]+/)
    await expect(page.getByTestId('assembly-title')).toHaveValue(assemblyTitle)

    await page.getByTestId('assembly-note-select').click()
    await page.getByRole('option', { name: noteTitle }).click()
    await page.getByTestId('assembly-add-note').click()
    await expect(page.getByRole('link', { name: noteTitle })).toBeVisible()

    await page.getByTestId('assembly-brief').fill('## 문제\n테스트 브리프')
    await page.getByTestId('assembly-save').click()
    await expect(page.getByText('저장됨', { exact: true })).toBeVisible()

    await page.getByTestId('assembly-agent').click()
    await expect(page.getByTestId('chat-dock')).toBeVisible()
    await expect(page.getByTestId('chat-prompt')).toHaveValue(/E2E 어셈블/)
  })
})
