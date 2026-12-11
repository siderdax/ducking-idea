import { expect, test, devices } from '@playwright/test'
import { gotoHydrated, loginAs, uniqueTitle } from './helpers'

test.use({ ...devices['Pixel 7'] })

test.describe('모바일', () => {
  test('모바일 메뉴, 빠른 캡처, OCR 진입점이 동작한다', async ({ page }) => {
    await loginAs(page)
    await gotoHydrated(page, '/')

    await expect(page.getByTestId('mobile-menu')).toBeVisible()
    await expect(page.getByTestId('quick-capture-fab')).toBeVisible()
    const plusBox = await page.getByTestId('quick-capture-fab').boundingBox()
    const chatBox = await page.getByTestId('chat-fab').boundingBox()
    expect(plusBox!.y).toBeLessThan(chatBox!.y)

    await page.getByTestId('mobile-menu').click()
    await expect(page.getByTestId('mobile-quick-capture')).toBeVisible()
    await page.getByTestId('mobile-quick-capture').click()

    await expect(page.getByTestId('quick-capture-ocr')).toBeVisible()
    const title = uniqueTitle('모바일 노트')
    await page.getByTestId('quick-capture-body').fill(`${title}\n모바일 메모`)
    await page.getByTestId('quick-capture-save').click()
    await expect(page).toHaveURL(/\/notes\//)

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(1)
  })
})
