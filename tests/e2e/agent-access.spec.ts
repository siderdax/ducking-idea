import { spawn, type ChildProcess } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { expect, test, type Page } from '@playwright/test'
import { createNoteViaApi, gotoHydrated, loginAs, openChat, uniqueTitle } from './helpers'

// 앱이 기본으로 바라보는 2024 포트에 실제 에이전트 서버를 띄운다. 모델만 모의다.
const AGENT = 'http://127.0.0.1:2024'
const REPLY = '어셈블을 만들었습니다'

let server: ChildProcess

test.beforeAll(async () => {
  server = spawn(
    'node_modules/.bin/langgraphjs',
    ['dev', '--port', '2024', '--no-browser', '--no-reload', '--config', 'langgraph.test.json'],
    { detached: true, stdio: 'ignore' }
  )

  await expect.poll(
    async () => fetch(`${AGENT}/ok`).then(response => response.ok).catch(() => false),
    { timeout: 40_000 }
  ).toBe(true)
})

test.afterAll(async () => {
  // CLI가 띄운 하위 프로세스까지 함께 끝낸다.
  if (server.pid) process.kill(-server.pid, 'SIGTERM')
  await expect.poll(async () => fetch(`${AGENT}/ok`).then(() => true).catch(() => false)).toBe(false)
})

async function sendChat(page: Page, text: string) {
  await page.getByTestId('chat-prompt').fill(text)
  await page.getByTestId('chat-submit').click()
}

async function chatAsNewUser(page: Page, message: string) {
  await loginAs(page, uniqueTitle('owner'))
  await gotoHydrated(page, '/')
  await openChat(page)
  await sendChat(page, message)
  await expect(page.getByTestId('chat-messages')).toContainText(REPLY, { timeout: 30_000 })

  const threadId = await page.evaluate(() => localStorage.getItem('ducking-idea-thread'))
  const { user } = await (await page.request.get('/api/_auth/session')).json() as { user: { id: string } }
  return { threadId: threadId!, userId: user.id }
}

function runStart(input: string, userId?: string) {
  return {
    id: 1,
    method: 'run.start',
    params: {
      assistant_id: 'idea_agent',
      input: { messages: [{ type: 'human', content: input }] },
      ...userId && { config: { configurable: { userId } } }
    }
  }
}

test.describe('에이전트 대화 접근 제어', () => {
  test('대화가 동작하고 새로고침 뒤에도 이어진다', async ({ page }) => {
    await chatAsNewUser(page, '아이디어를 조합해줘')

    await page.reload()
    await gotoHydrated(page, '/')
    await openChat(page)
    await expect(page.getByTestId('chat-messages')).toContainText('아이디어를 조합해줘')

    await sendChat(page, '한 번 더 부탁해')
    await expect(page.getByTestId('chat-messages')).toContainText('한 번 더 부탁해')
    await expect(page.getByTestId('chat-messages').getByText(REPLY)).toHaveCount(2, { timeout: 30_000 })
    await expect(page.getByTestId('chat-error')).toBeHidden()
  })

  test('다른 사용자의 대화는 보거나 이어 쓸 수 없다', async ({ page, browser }) => {
    const owner = await chatAsNewUser(page, '나만 아는 대화')

    const context = await browser.newContext()
    const other = await context.newPage()
    await loginAs(other, uniqueTitle('intruder'))
    const thread = `/api/agent/threads/${owner.threadId}`
    const attempts = [
      other.request.post('/api/agent/threads/search', { data: {} }),
      other.request.get(`${thread}`),
      other.request.get(`${thread}/state`),
      other.request.get(`${thread}/history`),
      other.request.get(`${thread}/runs`),
      other.request.post(`${thread}/history`, { data: {} }),
      other.request.post(`${thread}/commands`, { data: runStart('훔쳐 쓰기') }),
      other.request.post(`${thread}/commands`, { data: { id: 1, method: 'state.get', params: {} } }),
      other.request.post(`${thread}/stream/events`, { data: { channels: ['values'] }, timeout: 3000 }),
      other.request.patch(thread, { data: { metadata: {} } }),
      other.request.delete(thread)
    ]
    for (const response of await Promise.all(attempts)) {
      expect(response.status(), response.url()).toBe(404)
    }
    await context.close()
  })

  test('브라우저가 보낸 userId와 허용하지 않은 실행 경로는 무시한다', async ({ page, browser }) => {
    const secret = uniqueTitle('남의 비밀 아이디어')
    await loginAs(page, uniqueTitle('victim'))
    await createNoteViaApi(page, { body: secret })
    const { user: victim } = await (await page.request.get('/api/_auth/session')).json() as { user: { id: string } }

    const context = await browser.newContext()
    const other = await context.newPage()
    await loginAs(other, uniqueTitle('spoofer'))
    const run = { assistant_id: 'idea_agent', input: { messages: [] }, config: { configurable: { userId: victim.id } } }
    for (const path of ['runs/batch', 'runs/wait', 'runs/stream', 'runs/crons', 'store/items/search', 'assistants/search']) {
      const data = path === 'runs/batch' ? [run] : run
      expect((await other.request.post(`/api/agent/${path}`, { data })).status(), path).toBe(404)
    }

    const threadId = randomUUID()
    const thread = `/api/agent/threads/${threadId}`
    for (const method of ['input.respond', 'input.inject', 'state.fork']) {
      const response = await other.request.post(`${thread}/commands`, { data: { id: 1, method, params: {} } })
      expect(response.status(), method).toBe(404)
    }

    // userId를 남의 것으로 바꿔 보내도 도구는 로그인한 사용자의 노트만 읽는다.
    const started = await other.request.post(`${thread}/commands`, { data: runStart('아이디어를 조합해줘', victim.id) })
    expect(await started.json()).toMatchObject({ type: 'success' })

    const state = async () => (await other.request.get(`${thread}/state`)).text()
    await expect.poll(state, { timeout: 30_000 }).toContain(REPLY)
    expect(await state()).not.toContain(secret)
    await context.close()
  })
})
