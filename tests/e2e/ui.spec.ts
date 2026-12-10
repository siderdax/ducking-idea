import { expect, test } from '@playwright/test'
import { gotoHydrated, loginAs } from './helpers'

test.describe('UI 컨트롤', () => {
  test('테마와 언어를 아이콘으로 전환한다', async ({ page }) => {
    await loginAs(page)
    await gotoHydrated(page, '/')

    await expect(page.locator('html')).toHaveClass(/light/)
    await page.getByTestId('theme-toggle').click()
    await expect(page.locator('html')).toHaveClass(/dark/)

    await page.getByTestId('language-switcher').click()
    await page.getByRole('menuitem', { name: 'English' }).click()
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')

    await page.getByTestId('language-switcher').click()
    await page.getByRole('menuitem', { name: '한국어' }).click()
    await expect(page.getByRole('heading', { name: '대시보드' })).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'ko')
  })
})
