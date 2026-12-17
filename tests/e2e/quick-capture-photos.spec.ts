import { expect, test, devices } from '@playwright/test'
import { gotoHydrated, loginAs, openQuickCapture } from './helpers'

// 1x1 PNG
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
)

const viewports = [
  { name: '모바일 (작은 화면)', viewport: { width: 375, height: 667 }, mobile: true },
  { name: '모바일 (Pixel 7)', viewport: devices['Pixel 7'].viewport, mobile: true },
  { name: '데스크톱', viewport: { width: 1280, height: 720 }, mobile: false },
  { name: '데스크톱 (낮은 창)', viewport: { width: 1280, height: 500 }, mobile: false }
]

for (const { name, viewport, mobile } of viewports) {
  test(`빠른 캡처: 사진 6장을 추가해도 저장 버튼에 접근할 수 있다 - ${name}`, async ({ browser }) => {
    const context = await browser.newContext({
      ...(mobile ? devices['Pixel 7'] : {}),
      viewport,
      locale: 'ko-KR'
    })
    const page = await context.newPage()
    await loginAs(page)
    await gotoHydrated(page, '/')

    if (mobile) {
      await page.getByTestId('mobile-menu').click()
      await page.getByTestId('mobile-quick-capture').click()
    } else {
      await openQuickCapture(page)
    }

    await page.getByTestId('quick-capture-body').fill('사진 레이아웃 테스트')
    await page.getByTestId('quick-capture-photo-input').setInputFiles(
      Array.from({ length: 6 }, (_, i) => ({ name: `p${i}.png`, mimeType: 'image/png', buffer: PNG }))
    )
    await expect(page.getByTestId('quick-capture-photo')).toHaveCount(6)

    const save = page.getByTestId('quick-capture-save')
    // scrollIntoView는 overflow:hidden 영역도 강제로 스크롤하므로 쓰지 않는다 — 사용자가 스크롤 없이 바로 눌러야 한다
    const box = (await save.boundingBox())!
    const vh = page.viewportSize()!.height
    expect(box.y).toBeGreaterThanOrEqual(0)
    expect(box.y + box.height).toBeLessThanOrEqual(vh)
    await expect(save).toBeInViewport({ ratio: 1 })

    // 모달 자체가 화면 밖으로 넘치지 않아야 한다
    const dialog = page.getByRole('dialog')
    const dBox = (await dialog.boundingBox())!
    expect(dBox.y).toBeGreaterThanOrEqual(-1)
    expect(dBox.y + dBox.height).toBeLessThanOrEqual(vh + 1)

    // 본문은 사용자가 실제로 스크롤할 수 있어야 한다 (마지막 사진까지 도달)
    const body = page.getByTestId('quick-capture-body')
    await body.scrollIntoViewIfNeeded()
    const scroller = page.getByRole('dialog').locator('xpath=.//*[contains(@class,"overflow-y-auto")]').first()
    const { sh, ch } = await scroller.evaluate(el => ({ sh: el.scrollHeight, ch: el.clientHeight }))
    if (sh > ch) {
      await scroller.hover()
      await page.mouse.wheel(0, 5000)
      await expect.poll(() => scroller.evaluate(el => el.scrollTop)).toBeGreaterThan(0)
    }
    await expect(save).toBeInViewport({ ratio: 1 })

    await page.screenshot({ path: `/tmp/claude-1000/s/326980918207/scratchpad/qc-${name.replace(/[^a-zA-Z0-9가-힣]/g, '_')}.png` })
    await context.close()
  })
}
