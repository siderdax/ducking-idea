import { expect, test } from '@playwright/test'
import { createNoteViaApi, gotoHydrated, loginAs, openQuickCapture, uniqueTitle } from './helpers'

test.describe('YouTube 제목 자동 추가', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page)
  })

  test('빠른 캡처에서 YouTube URL 입력 후 포커스를 해제하면 빈 본문에 제목 - 채널명이 추가된다', async ({ page }) => {
    await gotoHydrated(page, '/')
    await openQuickCapture(page)

    const urlInput = page.getByTestId('quick-capture-url')
    const bodyInput = page.getByTestId('quick-capture-body')

    await urlInput.fill('https://youtu.be/dQw4w9WgXcQ?si=share')
    await urlInput.blur()

    await expect(bodyInput).toHaveValue('Never Gonna Give You Up - Rick Astley')
    await expect(page.getByTestId('quick-capture-youtube-status')).toBeVisible()

    await page.getByTestId('quick-capture-save').click()
    await expect(page).toHaveURL(/\/notes\/[0-9a-f-]+/)
    await expect(page.getByTestId('note-title-display')).toHaveText('Never Gonna Give You Up - Rick Astley')
    await expect(page.getByTestId('note-body')).toHaveValue('Never Gonna Give You Up - Rick Astley')
  })

  test('빠른 캡처에 기존 본문이 있으면 YouTube 제목을 맨 위에 추가하고 중복 삽입하지 않는다', async ({ page }) => {
    await gotoHydrated(page, '/')
    await openQuickCapture(page)

    const bodyInput = page.getByTestId('quick-capture-body')
    const urlInput = page.getByTestId('quick-capture-url')

    await bodyInput.fill('기존 아이디어 메모')
    await urlInput.fill('https://www.youtube.com/watch?list=PL123&v=M7lc1UVf-VE')
    await urlInput.blur()

    const expected = 'YouTube Developers Live - Google for Developers\n\n기존 아이디어 메모'
    await expect(bodyInput).toHaveValue(expected)

    await urlInput.focus()
    await urlInput.blur()
    await expect(bodyInput).toHaveValue(expected)
  })

  test('노트 상세에서 YouTube URL을 추가해 blur하면 본문 맨 위에 추가되고 기존 URL 재blur 시 중복되지 않는다', async ({ page }) => {
    const originalBody = `${uniqueTitle('상세 메모')}\n기존 본문`
    const note = await createNoteViaApi(page, { body: originalBody })
    await gotoHydrated(page, `/notes/${note.id}`)

    const urlInput = page.getByTestId('note-url')
    const bodyInput = page.getByTestId('note-body')

    await urlInput.fill('https://www.youtube.com/shorts/dQw4w9WgXcQ')
    await urlInput.blur()

    const expected = `Never Gonna Give You Up - Rick Astley\n\n${originalBody}`
    await expect(bodyInput).toHaveValue(expected)
    await expect(page.getByTestId('note-youtube-status')).toBeVisible()

    await page.getByTestId('note-save').click()
    await expect(page.getByTestId('note-save-state')).toHaveText('저장됨')
    await expect(page.getByTestId('note-title-display')).toHaveText('Never Gonna Give You Up - Rick Astley')

    await urlInput.focus()
    await urlInput.blur()
    await expect(bodyInput).toHaveValue(expected)
    await expect(page.getByTestId('note-save-state')).toHaveText('저장됨')
  })

  test('제목을 가져올 수 없는 YouTube URL이어도 오류 없이 저장할 수 있다', async ({ page }) => {
    const memo = uniqueTitle('비공개 영상 메모')
    await gotoHydrated(page, '/')
    await openQuickCapture(page)

    const bodyInput = page.getByTestId('quick-capture-body')
    const urlInput = page.getByTestId('quick-capture-url')

    await bodyInput.fill(memo)
    await urlInput.fill('https://youtu.be/404notfound')
    await urlInput.blur()

    await page.getByTestId('quick-capture-save').click()
    await expect(page).toHaveURL(/\/notes\/[0-9a-f-]+/)
    await expect(page.getByTestId('note-body')).toHaveValue(memo)
  })
})
