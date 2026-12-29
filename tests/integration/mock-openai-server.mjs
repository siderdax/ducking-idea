import { createServer } from 'node:http'
import { pathToFileURL } from 'node:url'

let counter = 0

function sendJson(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json' })
  res.end(JSON.stringify(body))
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = ''
    req.on('data', chunk => { data += chunk })
    req.on('end', () => {
      try {
        resolve(JSON.parse(data || '{}'))
      } catch (error) {
        reject(error)
      }
    })
    req.on('error', reject)
  })
}

function hasImageContent(messages) {
  return messages.some(message =>
    Array.isArray(message.content)
      && message.content.some(part => part?.type === 'image_url')
  )
}

function toolNameFor(messages, toolCallId) {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index]
    if (message.role === 'assistant' && Array.isArray(message.tool_calls)) {
      const call = message.tool_calls.find(item => item.id === toolCallId)
      if (call) return call.function?.name ?? null
    }
  }
  return null
}

function completion(message, finishReason = 'stop', model = 'mock-model') {
  return {
    id: `chatcmpl-mock-${++counter}`,
    object: 'chat.completion',
    created: Math.floor(Date.now() / 1000),
    model,
    choices: [
      {
        index: 0,
        message,
        finish_reason: finishReason
      }
    ],
    usage: {
      prompt_tokens: 10,
      completion_tokens: 10,
      total_tokens: 20
    }
  }
}

// 에이전트 서버는 토큰 스트리밍(SSE)으로 요청한다.
function sendCompletion(res, request, message, finishReason = 'stop') {
  const full = completion(message, finishReason, request.model ?? 'mock-model')
  if (!request.stream) {
    sendJson(res, 200, full)
    return
  }

  const chunk = (delta, reason = null) => res.write(`data: ${JSON.stringify({
    id: full.id,
    object: 'chat.completion.chunk',
    created: full.created,
    model: full.model,
    choices: [{ index: 0, delta, finish_reason: reason }]
  })}\n\n`)

  res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' })
  chunk({
    role: 'assistant',
    content: message.content ?? '',
    ...message.tool_calls && { tool_calls: message.tool_calls.map((call, index) => ({ index, ...call })) }
  })
  chunk({}, finishReason)
  res.end('data: [DONE]\n\n')
}

function toolCall(name, args) {
  return {
    role: 'assistant',
    content: null,
    tool_calls: [
      {
        id: `call_mock_${++counter}`,
        type: 'function',
        function: {
          name,
          arguments: JSON.stringify(args)
        }
      }
    ]
  }
}

async function handle(req, res) {
  const parsedUrl = new URL(req.url ?? '/', 'http://127.0.0.1')

  if (req.method === 'GET' && (parsedUrl.pathname === '/ok' || parsedUrl.pathname === '/v1/ok')) {
    sendJson(res, 200, { ok: true })
    return
  }

  if (req.method === 'GET' && parsedUrl.pathname === '/oembed') {
    const targetUrl = parsedUrl.searchParams.get('url') ?? ''
    const match = targetUrl.match(/[?&]v=([\w-]{11})/)
    const videoId = match?.[1] ?? ''

    if (!videoId || videoId === '404notfound') {
      sendJson(res, 404, { error: 'not found' })
      return
    }

    const fixtures = {
      dQw4w9WgXcQ: { title: 'Never Gonna Give You Up', author_name: 'Rick Astley' },
      'M7lc1UVf-VE': { title: 'YouTube Developers Live', author_name: 'Google for Developers' }
    }

    const item = fixtures[videoId] ?? { title: '테스트 유튜브 영상', author_name: '테스트 채널' }
    sendJson(res, 200, {
      type: 'video',
      version: '1.0',
      provider_name: 'YouTube',
      ...item
    })
    return
  }

  if (req.method === 'POST' && (parsedUrl.pathname === '/v1/chat/completions' || parsedUrl.pathname === '/chat/completions')) {
    const body = await readBody(req)
    const messages = body.messages ?? []

    if (hasImageContent(messages)) {
      sendCompletion(res, body, { role: 'assistant', content: '테스트 OCR 텍스트' })
      return
    }

    const lastTool = [...messages].reverse().find(message => message.role === 'tool')

    if (!lastTool) {
      sendCompletion(res, body, toolCall('search_notes', { query: '아이디어', limit: 10 }), 'tool_calls')
      return
    }

    const toolName = toolNameFor(messages, lastTool.tool_call_id)

    if (toolName === 'search_notes') {
      let notes = []
      try {
        const parsed = JSON.parse(lastTool.content)
        notes = parsed.notes ?? []
      } catch {
        notes = []
      }

      const noteIds = notes.map(note => note.id).filter(Boolean)
      sendCompletion(res, body, toolCall('create_assembly', {
        title: 'Mock Assembly',
        summary: 'Mock summary',
        brief: '## 문제\nMock brief',
        status: 'draft',
        noteIds
      }), 'tool_calls')
      return
    }

    sendCompletion(res, body, { role: 'assistant', content: '어셈블을 만들었습니다. Mock Assembly' })
    return
  }

  sendJson(res, 404, { error: 'not found' })
}

export function createMockOpenAIServer() {
  const server = createServer((req, res) => {
    handle(req, res).catch((error) => {
      sendJson(res, 500, { error: String(error) })
    })
  })

  return {
    server,
    listen(port = 0) {
      return new Promise((resolve, reject) => {
        server.once('error', reject)
        server.listen(port, '127.0.0.1', () => {
          const address = server.address()
          resolve(typeof address === 'object' && address ? address.port : port)
        })
      })
    },
    close() {
      return new Promise(resolve => server.close(resolve))
    }
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const mock = createMockOpenAIServer()
  mock.listen(4010).then((port) => {
    console.log(`mock-openai listening on http://127.0.0.1:${port}`)
  })
}
