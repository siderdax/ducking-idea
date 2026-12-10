import { expect, test } from '@playwright/test'
import { createNoteViaApi, gotoHydrated, loginAs, uniqueTitle } from './helpers'

test.describe('인증', () => {
  test('비로그인 사용자는 로그인 페이지로 이동한다', async ({ page, context }) => {
    await context.clearCookies()
    await gotoHydrated(page, '/')

    await expect(page).toHaveURL(/\/login/)
    await expect(page.getByText('Ducking Idea').first()).toBeVisible()

    const providers = await page.request.get('/api/auth/providers').then(response => response.json()) as {
      github: boolean
      google: boolean
    }
    if (providers.github || providers.google) {
      await expect(page.getByTestId('login-github')).toBeVisible()
    } else {
      await expect(page.getByText('소셜 로그인 설정')).toBeVisible()
    }
  })

  test('테스트 세션으로 로그인하고 로그아웃할 수 있다', async ({ page }) => {
    await loginAs(page)
    await gotoHydrated(page, '/')

    await expect(page).toHaveURL('http://127.0.0.1:3100/')
    await expect(page.getByText('떠오른 생각, 지금 적어두세요.')).toBeVisible()

    await page.getByTestId('logout').click()
    await expect(page).toHaveURL(/\/login/)
  })

  test('노트는 사용자별로 분리된다', async ({ page }) => {
    await loginAs(page, 'User A')
    const title = uniqueTitle('A 전용 노트')
    await createNoteViaApi(page, { title, body: 'User A only' })

    await gotoHydrated(page, '/notes')
    await expect(page.getByText(title)).toBeVisible()

    await loginAs(page, 'User B')
    await gotoHydrated(page, '/notes')
    await expect(page.getByText(title)).not.toBeVisible()
  })
})
