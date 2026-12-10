import { expect, test } from '@playwright/test'
import { gotoHydrated, loginAs } from './helpers'

test.describe('에이전트 채팅', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page)
  })

  test('채팅 화면과 오프라인 상태가 표시된다', async ({ page }) => {
    await gotoHydrated(page, '/chat')

    await expect(page.getByText('아이디어 에이전트')).toBeVisible()
    await expect(page.getByTestId('chat-offline')).toBeVisible()
    await expect(page.getByTestId('chat-prompt')).toBeVisible()
    await expect(page.getByText('최근 노트를 요약하고 서로 연결할 만한 아이디어를 찾아줘.')).toBeVisible()
  })
})
