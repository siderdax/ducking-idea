import { expect, test } from '@playwright/test'
import { gotoHydrated, loginAs } from './helpers'

test.describe('에이전트 플로팅 채팅', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page)
  })

  test('모든 페이지에서 플로팅 버튼으로 채팅을 열고 상태를 유지한다', async ({ page }) => {
    await gotoHydrated(page, '/')
    await page.getByTestId('chat-fab').click()

    await expect(page.getByTestId('chat-dock')).toBeVisible()
    await expect(page.getByText('아이디어 에이전트')).toBeVisible()
    await expect(page.getByTestId('chat-offline')).toBeVisible()
    await expect(page.getByTestId('chat-prompt')).toBeVisible()
    await expect(page.getByText('최근 노트 요약·연결')).toBeVisible()

    await page.getByTestId('chat-prompt').fill('임시 메시지')
    await page.getByTestId('chat-close').click()
    await expect(page.getByTestId('chat-dock')).toBeHidden()

    await page.getByRole('link', { name: '노트', exact: true }).click()
    await expect(page).toHaveURL(/\/notes/)
    await page.getByTestId('chat-fab').click()

    await expect(page.getByTestId('chat-dock')).toBeVisible()
    await expect(page.getByTestId('chat-prompt')).toHaveValue('임시 메시지')
  })
})
