import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { execFile } from 'node:child_process'
import { createServer, type Server } from 'node:http'
import { promisify } from 'node:util'
import { gzipSync } from 'node:zlib'
import { isPublicAddress, isUrlFromUser, readWebPage, type ReadWebPageOptions } from '../../agent/web-page'

const paragraph = '작은 아이디어를 모아 두면 나중에 서로 연결해 제품으로 만들 수 있다. '.repeat(8)
const article = `<!doctype html><html><head>
<title>문서 제목</title>
<meta property="og:title" content="공유 제목">
<meta name="description" content="짧은 설명">
<style>.a { color: red }</style>
</head><body>
<nav>메뉴 링크</nav>
<article><h1>공유 제목</h1><p>${paragraph}</p><p>두 번째 문단이다. ${paragraph}</p></article>
<script>window.secret = 1</script>
</body></html>`

let server: Server
let base: string
let local: ReadWebPageOptions

beforeAll(async () => {
  server = createServer((req, res) => {
    const send = (status: number, headers: Record<string, string>, body: string | Buffer = '') => {
      res.writeHead(status, headers)
      res.end(body)
    }
    const html = { 'content-type': 'text/html; charset=utf-8' }

    switch (req.url) {
      case '/article': return send(200, html, article)
      case '/gzip': return send(200, { ...html, 'content-encoding': 'gzip' }, gzipSync(article))
      case '/euc-kr': return send(200, { 'content-type': 'text/plain; charset=euc-kr' }, Buffer.from([0xc7, 0xd1, 0xb1, 0xdb]))
      case '/spa': return send(200, html, '<html><head><title>앱</title></head><body><div id="root"></div></body></html>')
      case '/huge': return send(200, { 'content-type': 'text/plain', 'content-encoding': 'gzip' }, gzipSync('a'.repeat(2_000_000)))
      case '/moved': return send(302, { location: '/article' })
      case '/to-private': return send(302, { location: 'http://10.0.0.1/' })
      case '/image': return send(200, { 'content-type': 'image/png' }, 'png')
      case '/slow': return
      case '/nested': return send(200, html, `<html><body>${'<div>'.repeat(1500)}text${'</div>'.repeat(1500)}</body></html>`)
      default: return send(404, html, 'not found')
    }
  })

  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address() as { port: number }
  base = `http://127.0.0.1:${port}`
  local = { isAllowedAddress: address => address === '127.0.0.1', allowedPorts: [String(port)] }
})

afterAll(() => {
  server.closeAllConnections()
  server.close()
})

describe('isPublicAddress', () => {
  it('rejects loopback, private, link-local and wrapped addresses', () => {
    for (const address of [
      '127.0.0.1', '10.1.2.3', '172.18.0.2', '192.168.50.29', '169.254.169.254', '100.64.0.1', '0.0.0.0', '224.0.0.1',
      '::1', '::', 'fe80::1', 'fd00::1', '::ffff:127.0.0.1', '::ffff:8.8.8.8', '64:ff9b::a00:1', '2002:a00:1::', 'not-an-ip'
    ]) {
      expect(isPublicAddress(address), address).toBe(false)
    }
    for (const address of ['8.8.8.8', '14.36.90.163', '2606:4700::1111']) {
      expect(isPublicAddress(address), address).toBe(true)
    }
  })
})

describe('isUrlFromUser', () => {
  const texts = [
    '이거 분석해줘 https://Example.com/post?id=7를 부탁해',
    '(https://ko.wikipedia.org/wiki/대한민국) 그리고 github.com/nuxt/ui에서.'
  ]

  it('accepts the URL the user wrote, including attached particles and punctuation', () => {
    for (const url of [
      'https://example.com/post?id=7',
      'https://example.com/post?id=7#comments',
      'https://ko.wikipedia.org/wiki/대한민국',
      'https://ko.wikipedia.org/wiki/%EB%8C%80%ED%95%9C%EB%AF%BC%EA%B5%AD',
      'https://github.com/nuxt/ui'
    ]) {
      expect(isUrlFromUser(url, texts), url).toBe(true)
    }
  })

  it('stays quick on very long messages', () => {
    const started = Date.now()
    isUrlFromUser('http://b.example/', [`http://a.example/${'가'.repeat(30_000)}`, 'a'.repeat(60_000)])
    expect(Date.now() - started).toBeLessThan(2000)
  })

  it('rejects any URL the model changed or invented', () => {
    for (const url of [
      'https://example.com/post?id=7&d=secret',
      'https://example.com/post?id=8',
      'https://example.com/',
      'https://example.com/Post?id=7',
      'https://example.com/p%6Fst?id=7',
      'http://example.com/post?id=7',
      'https://attacker.test/?d=secret',
      'https://github.com/nuxt',
      ''
    ]) {
      expect(isUrlFromUser(url, texts), url).toBe(false)
    }
  })
})

describe('readWebPage', () => {
  it('blocks internal, non-web and credentialed addresses', async () => {
    for (const url of [
      'http://127.0.0.1/', 'http://localhost/', 'http://[::1]/', 'http://2130706433/', 'http://192.168.50.29/',
      'http://169.254.169.254/latest/meta-data/', 'http://example.com:8000/', 'http://user:pass@example.com/',
      'file:///etc/passwd'
    ]) {
      await expect(readWebPage(url), url).rejects.toThrow()
    }
    await expect(readWebPage('http://localhost/')).rejects.toThrow('내부망')
  })

  it('extracts the article text, title and description', async () => {
    const page = await readWebPage(`${base}/article`, local)

    expect(page.title).toBe('공유 제목')
    expect(page.description).toBe('짧은 설명')
    expect(page.content).toContain('두 번째 문단이다.')
    expect(page.content).not.toContain('window.secret')
    expect(page.content).not.toContain('color: red')
    expect(page.content).not.toContain('메뉴 링크')
    expect(page.truncated).toBe(false)
    expect(page.warning).toBeUndefined()
  })

  it('handles compression, redirects and Korean legacy encoding', async () => {
    expect((await readWebPage(`${base}/gzip`, local)).content).toContain('두 번째 문단이다.')
    expect((await readWebPage(`${base}/moved`, local)).title).toBe('공유 제목')
    expect((await readWebPage(`${base}/euc-kr`, local)).content).toBe('한글')
  })

  it('gives up on a page that is too costly to parse, without freezing the process', async () => {
    let longestPause = 0
    let last = Date.now()
    const ticker = setInterval(() => {
      longestPause = Math.max(longestPause, Date.now() - last)
      last = Date.now()
    }, 20)

    try {
      await expect(readWebPage(`${base}/nested`, { ...local, parseTimeoutMs: 1000 })).rejects.toThrow('너무 복잡')
    } finally {
      clearInterval(ticker)
    }
    expect(longestPause).toBeLessThan(500)
    // The next page is read as usual.
    expect((await readWebPage(`${base}/article`, local)).content).toContain('두 번째 문단이다.')
  }, 60_000)

  it('parses in a server whose start-up hooks break inside threads', async () => {
    // `langgraphjs dev` starts Node with a preload that throws in a worker thread.
    const hooks = `
      import { registerHooks } from 'node:module'
      import { isMainThread } from 'node:worker_threads'
      if (!isMainThread) throw new Error('inherited start-up hook')
      registerHooks({ resolve(specifier, context, next) {
        try { return next(specifier, context) }
        catch (error) { if (specifier.startsWith('.')) return next(specifier + '.ts', context); throw error }
      } })
    `
    const script = `
      const { readWebPage } = await import('./agent/web-page.ts')
      const page = await readWebPage('${base}/article', {
        isAllowedAddress: address => address === '127.0.0.1', allowedPorts: ['${new URL(base).port}']
      })
      console.log(page.title)
    `
    const { stdout } = await promisify(execFile)(process.execPath, [
      '--import', `data:text/javascript,${encodeURIComponent(hooks)}`, '--input-type=module', '--eval', script
    ])
    expect(stdout.trim()).toBe('공유 제목')
  }, 30_000)

  it('limits the size and warns when there is no readable text', async () => {
    const huge = await readWebPage(`${base}/huge`, { ...local, maxBytes: 100_000, maxChars: 1000 })
    expect(huge.content).toHaveLength(1000)
    expect(huge.truncated).toBe(true)

    expect((await readWebPage(`${base}/spa`, local)).warning).toContain('거의 읽지 못했습니다')
  })

  it('reports redirects to private hosts, bad status, binary and slow responses', async () => {
    await expect(readWebPage(`${base}/to-private`, { ...local, allowedPorts: [...local.allowedPorts!, ''] })).rejects.toThrow('내부망')
    await expect(readWebPage(`${base}/missing`, local)).rejects.toThrow('HTTP 404')
    await expect(readWebPage(`${base}/image`, local)).rejects.toThrow('image/png')
    await expect(readWebPage(`${base}/slow`, { ...local, timeoutMs: 200 })).rejects.toThrow('너무 늦습니다')
  })
})
