import { expect, test } from '@playwright/test'
import { loginAs } from './helpers'

test.describe('OCR', () => {
  test('mock vision 응답으로 텍스트를 추출한다', async ({ page }) => {
    await loginAs(page)

    const response = await page.request.post('/api/ocr', {
      data: {
        image: `data:image/jpeg;base64,${'A'.repeat(100)}`,
        hint: '테스트 메모'
      }
    })

    expect(response.status()).toBe(200)
    const body = await response.json() as { text: string }
    expect(body.text).toBe('테스트 OCR 텍스트')
  })
})
