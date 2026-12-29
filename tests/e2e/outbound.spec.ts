import { expect, test } from '@playwright/test'
import { createNoteViaApi, gotoHydrated, loginAs, uniqueTitle } from './helpers'

// The agent reads web pages and writes markdown, so neither the browser nor the server
// may call whatever address happens to be written in it.
test.describe('바깥으로 나가는 요청', () => {
  test('마크다운에 적힌 외부 주소는 저절로 호출되지 않는다', async ({ page }) => {
    const hits: string[] = []
    await page.route('https://leak.example/**', (route) => {
      hits.push(new URL(route.request().url()).pathname)
      return route.fulfill({ status: 204, body: '' })
    })

    await loginAs(page)
    const note = await createNoteViaApi(page, {
      title: uniqueTitle('외부 주소'),
      body: [
        '![a](https://leak.example/markdown.png?secret=1)',
        '<img src="https://leak.example/html.png">',
        '<img srcset="https://leak.example/srcset.png 1x">',
        '<div style="background-image:url(https://leak.example/inline.png);height:20px">x</div>',
        '<style>@import url(https://leak.example/import.css);</style>',
        '<video src="https://leak.example/video.mp4" autoplay muted></video>',
        '<form action="https://leak.example/form"><button>보내기</button></form>'
      ].join('\n\n')
    }) as { id: string }

    await gotoHydrated(page, `/notes/${note.id}`)
    await page.getByRole('button', { name: '미리보기' }).click()
    await expect(page.locator('.markdown-body')).toContainText('x')
    await page.waitForTimeout(1500)

    expect(hits).toEqual([])
    await expect(page.locator('.markdown-body form, .markdown-body style')).toHaveCount(0)
  })

  test('OCR은 직접 올린 이미지만 받고 주소는 거절한다', async ({ page }) => {
    await loginAs(page)
    for (const image of [
      'http://127.0.0.1:4010/anything.png',
      'https://leak.example/a.png',
      'file:///etc/hostname',
      'data:text/html;base64,PHA+aGVsbG88L3A+'
    ]) {
      const response = await page.request.post('/api/ocr', { data: { image } })
      expect(response.status(), image).toBe(400)
    }
  })
})
