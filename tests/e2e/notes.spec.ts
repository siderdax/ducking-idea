import { expect, test } from '@playwright/test'
import { createNoteViaApi, gotoHydrated, loginAs, openQuickCapture, uniqueTitle, waitForHydration } from './helpers'

test.describe('노트', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page)
  })

  test('빠른 캡처로 노트를 만들고, 수정하고, 검색하고, 삭제한다', async ({ page }) => {
    const title = uniqueTitle('E2E 노트')
    await gotoHydrated(page, '/')

    await openQuickCapture(page)
    await expect(page.getByTestId('quick-capture-body')).toBeVisible()
    await page.getByTestId('quick-capture-body').fill(`${title}\n빠른 캡처로 만든 본문`)
    await page.getByTestId('quick-capture-url').fill('https://example.com/idea')
    await page.getByTestId('quick-capture-save').click()

    await expect(page).toHaveURL(/\/notes\/[0-9a-f-]+/)
    await expect(page.getByTestId('note-title-display')).toHaveText(title)
    await expect(page.getByRole('link', { name: 'example.com' })).toBeVisible()

    const updatedBody = `${title} updated`
    await page.getByTestId('note-body').fill(updatedBody)
    await page.getByTestId('note-save').click()
    await expect(page.getByTestId('note-save-state')).toHaveText('저장됨')

    await page.getByTestId('note-back').click()
    await page.getByTestId('notes-search').fill(updatedBody)
    await expect(page.getByRole('heading', { name: updatedBody })).toBeVisible()

    await page.getByRole('heading', { name: updatedBody }).click()
    await expect(page.getByTestId('note-body')).toHaveValue(updatedBody)

    await page.getByTestId('note-delete').click()
    await page.getByTestId('note-delete-confirm').click()
    await expect(page).toHaveURL(/\/notes$/)
    await expect(page.getByRole('heading', { name: updatedBody })).not.toBeVisible()
  })

  test('즐겨찾기 필터가 동작한다', async ({ page }) => {
    const title = uniqueTitle('즐겨찾기 노트')
    await gotoHydrated(page, '/')
    await openQuickCapture(page)
    await page.getByTestId('quick-capture-body').fill(`${title}\n즐겨찾기`)
    await page.getByTestId('quick-capture-save').click()
    await expect(page).toHaveURL(/\/notes\//)

    await page.locator('[aria-label="즐겨찾기"]').click()
    await page.getByTestId('note-back').click()
    await page.getByTestId('notes-favorite-filter').click()
    await expect(page.getByRole('heading', { name: title })).toBeVisible()
  })

  test('상세 페이지에서 새 아이디어를 추가하면 새 상세로 이동한다', async ({ page }) => {
    const first = await createNoteViaApi(page, { body: '첫 번째 노트\n첫 본문' })
    await gotoHydrated(page, `/notes/${first.id}`)

    const secondTitle = uniqueTitle('두 번째 노트')
    const secondBody = `${secondTitle}\n두 번째 본문`

    await openQuickCapture(page)
    await page.getByTestId('quick-capture-body').fill(secondBody)
    await page.getByTestId('quick-capture-save').click()

    await expect(page).toHaveURL(/\/notes\/[0-9a-f-]+/)
    await expect(page.getByTestId('note-title-display')).toHaveText(secondTitle)
    await expect(page.getByTestId('note-body')).toHaveValue(secondBody)
  })

  test('빠른 캡처에서 사진을 첨부한다', async ({ page }) => {
    const title = uniqueTitle('빠른 사진 노트')
    await gotoHydrated(page, '/')
    await openQuickCapture(page)
    await page.getByTestId('quick-capture-body').fill(`${title}\n빠른 캡처 사진`)

    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAFElEQVR4nGP8n2LEAANMDEgANwcAUOsBnYZdQR0AAAAASUVORK5CYII=',
      'base64'
    )
    await page.getByTestId('quick-capture-photo-input').setInputFiles({
      name: 'photo.png',
      mimeType: 'image/png',
      buffer: png
    })
    await expect(page.getByTestId('quick-capture-photo')).toHaveCount(1)

    await page.getByTestId('quick-capture-save').click()
    await expect(page).toHaveURL(/\/notes\//)
    await expect(page.getByTestId('note-attachment')).toHaveCount(1)
  })

  test('대시보드 파이프라인에서 상태를 클릭하면 노트가 필터링된다', async ({ page }) => {
    const seedTitle = uniqueTitle('파이프라인 씨앗')
    const buildingTitle = uniqueTitle('파이프라인 제작')
    await createNoteViaApi(page, { title: seedTitle, body: '씨앗', status: 'seed' })
    await createNoteViaApi(page, { title: buildingTitle, body: '제작', status: 'building' })

    await gotoHydrated(page, '/')
    await page.getByTestId('pipeline-status-building').click()

    await expect(page).toHaveURL(/\/notes\?status=building/)
    await expect(page.getByRole('heading', { name: buildingTitle })).toBeVisible()
    await expect(page.getByRole('heading', { name: seedTitle })).not.toBeVisible()
  })

  test('노트에 사진을 첨부하고 삭제한다', async ({ page }) => {
    const title = uniqueTitle('사진 노트')
    const note = await createNoteViaApi(page, { title, body: '사진 첨부 테스트' })
    await gotoHydrated(page, `/notes/${note.id}`)

    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAFElEQVR4nGP8n2LEAANMDEgANwcAUOsBnYZdQR0AAAAASUVORK5CYII=',
      'base64'
    )

    await page.getByTestId('note-photo-input').setInputFiles({
      name: 'photo.png',
      mimeType: 'image/png',
      buffer: png
    })

    await expect(page.getByTestId('note-attachment')).toHaveCount(1)
    const image = page.getByTestId('note-attachment').locator('img')
    await expect(image).toBeVisible()
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0)

    await page.getByTestId('note-photo-delete').click()
    await expect(page.getByTestId('note-attachment')).toHaveCount(0)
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

    await expect(page.getByText('연결됨', { exact: true })).toBeVisible()
    await expect(page.getByText(targetTitle)).toBeVisible()

    await page.reload()
    await waitForHydration(page)
    await expect(page.getByText(targetTitle)).toBeVisible()
  })

  test('노트 카드 하단에 사진 미리보기가 나오고 누르면 확대된다', async ({ page }) => {
    const title = uniqueTitle('카드 사진')
    const note = await createNoteViaApi(page, { title, body: '카드 사진 테스트' })
    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAFElEQVR4nGP8n2LEAANMDEgANwcAUOsBnYZdQR0AAAAASUVORK5CYII=',
      'base64'
    )
    for (let i = 0; i < 3; i++) {
      const response = await page.request.post(`/api/notes/${note.id}/attachments`, {
        multipart: { file: { name: `p${i}.png`, mimeType: 'image/png', buffer: png } }
      })
      expect(response.ok()).toBeTruthy()
    }

    await gotoHydrated(page, `/notes?q=${encodeURIComponent(title)}`)
    const card = page.locator('[data-slot="root"]', { hasText: title }).first()
    const thumbs = card.getByTestId('note-card-photo')
    await expect(thumbs).toHaveCount(3)
    const box = (await thumbs.first().boundingBox())!
    expect(box.width).toBeLessThanOrEqual(64)

    // 사진을 누르면 상세로 이동하지 않고 확대 화면이 열린다
    await thumbs.nth(1).click()
    await expect(page.getByTestId('photo-viewer')).toBeVisible()
    await expect(page).toHaveURL(/\/notes\?q=/)
    await page.getByTestId('photo-viewer-close').click()
    await expect(page.getByTestId('photo-viewer')).toHaveCount(0)

    // 제목을 누르면 상세로 이동한다
    // stretched link라 실제 좌표를 눌러서 확인한다
    const heading = (await page.getByRole('heading', { name: title }).boundingBox())!
    await page.mouse.click(heading.x + 10, heading.y + heading.height / 2)
    await expect(page).toHaveURL(new RegExp(`/notes/${note.id}`))

    // 카드의 빈 영역(하단 메타 줄)을 눌러도 상세로 이동한다
    await gotoHydrated(page, `/notes?q=${encodeURIComponent(title)}`)
    await expect(card.getByTestId('note-card-photo').first()).toBeVisible()
    const meta = (await card.getByText('방금 전').boundingBox())!
    await page.mouse.click(meta.x + meta.width + 40, meta.y + meta.height / 2)
    await expect(page).toHaveURL(new RegExp(`/notes/${note.id}`))
  })
})
