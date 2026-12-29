import { lookup as dnsLookup } from 'node:dns'
import { request as httpRequest, type IncomingMessage } from 'node:http'
import { request as httpsRequest } from 'node:https'
import { BlockList, isIP, type LookupFunction } from 'node:net'
import type { Readable } from 'node:stream'
import { createBrotliDecompress, createGunzip, createInflate } from 'node:zlib'
import { Readability } from '@mozilla/readability'
import { parseHTML } from 'linkedom'
import { fetchYoutubeMetadata } from '../server/utils/youtube'
import { extractYoutubeId } from '../shared/youtube'

const TIMEOUT_MS = 15_000
const MAX_BYTES = 3 * 1024 * 1024
const MAX_CHARS = 20_000
const MAX_REDIRECTS = 5
const THIN_CONTENT_CHARS = 200

export class WebPageError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options)
    this.name = 'WebPageError'
  }
}

export interface WebPage {
  url: string
  title: string
  siteName: string
  description: string
  content: string
  truncated: boolean
  warning?: string
}

export interface ReadWebPageOptions {
  signal?: AbortSignal
  timeoutMs?: number
  maxBytes?: number
  maxChars?: number
  /** 테스트에서 로컬 서버를 읽을 때만 바꾼다. */
  isAllowedAddress?: (address: string) => boolean
  allowedPorts?: string[]
}

// 서버는 내부망에 있으므로 공인 주소만 연결한다.
const privateV4 = new BlockList()
for (const [network, prefix] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16],
  ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16],
  ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4]
] as const) {
  privateV4.addSubnet(network, prefix, 'ipv4')
}

const globalV6 = new BlockList()
globalV6.addSubnet('2000::', 3, 'ipv6')

// 2000::/3 안에서도 IPv4를 감싸거나 문서용인 대역은 막는다.
const specialV6 = new BlockList()
specialV6.addSubnet('2001::', 32, 'ipv6')
specialV6.addSubnet('2001:db8::', 32, 'ipv6')
specialV6.addSubnet('2002::', 16, 'ipv6')
specialV6.addSubnet('3fff::', 20, 'ipv6')

export function isPublicAddress(address: string): boolean {
  const family = isIP(address)
  if (family === 4) return !privateV4.check(address, 'ipv4')
  if (family === 6) return globalV6.check(address, 'ipv6') && !specialV6.check(address, 'ipv6')
  return false
}

function hrefOf(value: string): string | null {
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`)
    url.hash = ''
    return url.href
  } catch {
    return null
  }
}

/**
 * 사용자가 직접 적은 URL인지 확인한다. 모델이 쿼리나 경로를 덧붙여
 * 노트 내용을 밖으로 보내지 못하도록 전체 주소가 같아야 한다.
 */
export function isUrlFromUser(url: string, userTexts: string[]): boolean {
  const target = hrefOf(url.trim())
  if (!target) return false

  return userTexts.some(text =>
    (text.match(/https?:\/\/[^\s<>"'`]+|(?:[a-z0-9-]+\.)+[a-z]{2,}[^\s<>"'`]*/gi) ?? []).some((token) => {
      // "…/post를", "(…/post)." 처럼 붙어 온 조사와 문장부호를 한 글자씩 떼며 비교한다.
      for (let candidate = token; candidate; candidate = candidate.slice(0, -1)) {
        if (hrefOf(candidate) === target) return true
        if (!/[^\x21-\x7E]|[.,!?;:)\]}>]$/.test(candidate)) return false
      }
      return false
    })
  )
}

interface Target {
  isAllowedAddress: (address: string) => boolean
  allowedPorts: string[]
  signal: AbortSignal
}

const BLOCKED = '내부망이나 로컬 주소는 읽을 수 없습니다.'

function assertAllowedUrl(url: URL, target: Target) {
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new WebPageError('http 또는 https 주소만 읽을 수 있습니다.')
  }
  if (url.username || url.password) throw new WebPageError('계정 정보가 포함된 주소는 읽을 수 없습니다.')
  if (!target.allowedPorts.includes(url.port)) throw new WebPageError('80, 443 외의 포트는 읽을 수 없습니다.')

  // IP를 직접 적은 주소는 DNS 조회를 거치지 않으므로 여기서 검사한다.
  const host = url.hostname.replace(/^\[|\]$/g, '')
  if (isIP(host) && !target.isAllowedAddress(host)) throw new WebPageError(BLOCKED)
}

function send(url: URL, target: Target): Promise<IncomingMessage> {
  // 검사한 IP로 그대로 연결하도록 소켓의 DNS 조회에서 거른다.
  const lookup: LookupFunction = (hostname, options, callback) => {
    dnsLookup(hostname, { ...options, all: true }, (error, addresses) => {
      if (error) return callback(error, [])
      if (!addresses.length || addresses.some(entry => !target.isAllowedAddress(entry.address))) {
        return callback(new WebPageError(BLOCKED), [])
      }
      if (options.all) callback(null, addresses)
      else callback(null, addresses[0]!.address, addresses[0]!.family)
    })
  }

  return new Promise((resolve, reject) => {
    const request = (url.protocol === 'https:' ? httpsRequest : httpRequest)(url, {
      agent: false,
      lookup,
      signal: target.signal,
      headers: {
        'accept': 'text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.5',
        'accept-encoding': 'gzip, br, deflate',
        'accept-language': 'ko,en;q=0.8',
        'user-agent': 'Mozilla/5.0 (compatible; DuckingIdea/0.1)'
      }
    }, resolve)
    request.on('error', reject)
    request.end()
  })
}

async function readBody(response: IncomingMessage, maxBytes: number) {
  const encoding = String(response.headers['content-encoding'] ?? '').trim().toLowerCase()
  const decompress = encoding === 'gzip' || encoding === 'x-gzip'
    ? createGunzip()
    : encoding === 'br'
      ? createBrotliDecompress()
      : encoding === 'deflate' ? createInflate() : null

  let stream: Readable = response
  if (decompress) {
    response.on('error', error => decompress.destroy(error))
    stream = response.pipe(decompress)
  }

  const chunks: Buffer[] = []
  let size = 0
  let truncated = false

  // 압축 해제 후 크기를 기준으로 자른다.
  for await (const chunk of stream as AsyncIterable<Buffer>) {
    chunks.push(chunk)
    size += chunk.length
    if (size >= maxBytes) {
      truncated = true
      break
    }
  }
  response.destroy()

  return { bytes: Buffer.concat(chunks).subarray(0, maxBytes), truncated }
}

async function download(start: URL, target: Target, maxBytes: number) {
  let url = start

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    // 네이버 블로그 PC 주소는 본문이 iframe 안에 있어 모바일 주소로 읽는다. 단축 링크도 여기를 거친다.
    if (url.hostname === 'blog.naver.com') url.hostname = 'm.blog.naver.com'
    assertAllowedUrl(url, target)
    const response = await send(url, target)
    const status = response.statusCode ?? 0

    if ([301, 302, 303, 307, 308].includes(status) && response.headers.location) {
      response.destroy()
      url = new URL(response.headers.location, url)
      continue
    }
    if (status < 200 || status >= 300) {
      response.destroy()
      throw new WebPageError(`페이지를 가져오지 못했습니다. (HTTP ${status})`)
    }

    const contentType = String(response.headers['content-type'] ?? 'text/html').toLowerCase()
    if (!/^(text\/|application\/(xhtml\+xml|xml|json|ld\+json|rss\+xml|atom\+xml))/.test(contentType)) {
      response.destroy()
      throw new WebPageError(`글로 읽을 수 없는 형식입니다. (${contentType.split(';')[0]})`)
    }

    return { url, contentType, ...await readBody(response, maxBytes) }
  }

  throw new WebPageError('리다이렉트가 너무 많습니다.')
}

function decode(bytes: Buffer, contentType: string): string {
  // 국내 사이트에는 EUC-KR 페이지가 남아 있다.
  const charset = contentType.match(/charset=["']?([\w-]+)/)?.[1]
    ?? bytes.subarray(0, 4096).toString('latin1').match(/<meta[^>]+charset=["']?([\w-]+)/i)?.[1]
    ?? 'utf-8'

  try {
    return new TextDecoder(charset).decode(bytes)
  } catch {
    return new TextDecoder().decode(bytes)
  }
}

function tidy(text: string): string {
  return text
    .replace(/[\u200b\ufeff]/g, '')
    .split('\n')
    .map(line => line.replace(/[^\S\n]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function textOf(html: string): string {
  const spaced = html.replace(/<(?:br|\/(?:p|div|li|h[1-6]|tr|pre|blockquote|section|article))\b[^>]*>/gi, '$&\n')
  const { document } = parseHTML(`<!doctype html><html><body>${spaced}</body></html>`)
  return tidy(document.body.textContent ?? '')
}

function extractHtml(html: string) {
  const { document } = parseHTML(html)
  const meta = (name: string) =>
    document.querySelector(`meta[property="${name}"], meta[name="${name}"]`)?.getAttribute('content')?.trim() ?? ''

  const title = meta('og:title') || (document.querySelector('title')?.textContent ?? '').trim()
  const description = meta('og:description') || meta('description') || meta('twitter:description')
  const siteName = meta('og:site_name')

  for (const element of document.querySelectorAll('script, style, noscript, template, svg, iframe')) {
    element.remove()
  }
  // Readability가 문서를 바꾸므로 대체 본문은 먼저 떠 둔다.
  const fallback = document.body?.innerHTML ?? ''

  let article = ''
  try {
    article = textOf(new Readability(document as unknown as Document).parse()?.content ?? '')
  } catch {
    article = ''
  }

  const content = article.length >= THIN_CONTENT_CHARS
    ? article
    : textOf(fallback.replace(/<(nav|header|footer|aside)\b[\s\S]*?<\/\1>/gi, ''))

  return { title, description, siteName, content: content.length > article.length ? content : article }
}

export async function readWebPage(rawUrl: string, options: ReadWebPageOptions = {}): Promise<WebPage> {
  const href = hrefOf(rawUrl.trim())
  if (!href) throw new WebPageError('올바른 URL이 아닙니다.')

  const url = new URL(href)
  const timeout = AbortSignal.timeout(options.timeoutMs ?? TIMEOUT_MS)
  const target: Target = {
    isAllowedAddress: options.isAllowedAddress ?? isPublicAddress,
    allowedPorts: options.allowedPorts ?? ['', '80', '443'],
    signal: options.signal ? AbortSignal.any([options.signal, timeout]) : timeout
  }
  const maxChars = options.maxChars ?? MAX_CHARS

  let page: Awaited<ReturnType<typeof download>>
  try {
    page = await download(url, target, options.maxBytes ?? MAX_BYTES)
  } catch (error) {
    if (error instanceof WebPageError) throw error
    if (timeout.aborted) throw new WebPageError('페이지 응답이 너무 늦습니다.', { cause: error })
    throw new WebPageError('페이지를 가져오지 못했습니다.', { cause: error })
  }

  const text = decode(page.bytes, page.contentType)
  const extracted = /html|xml/.test(page.contentType)
    ? extractHtml(text)
    : { title: '', description: '', siteName: '', content: tidy(text) }

  const result: WebPage = {
    url: href,
    ...extracted,
    content: extracted.content.slice(0, maxChars),
    truncated: page.truncated || extracted.content.length > maxChars
  }

  if (extractYoutubeId(href)) {
    const video = await fetchYoutubeMetadata(href).catch(() => null)
    return {
      ...result,
      title: video?.heading ?? result.title,
      siteName: 'YouTube',
      content: '',
      truncated: false,
      warning: '영상의 음성과 화면은 읽을 수 없습니다. 제목, 채널, 설명만 확인했습니다.'
    }
  }

  if (result.content.length < THIN_CONTENT_CHARS) {
    result.warning = '본문을 거의 읽지 못했습니다. JavaScript로 그리거나 로그인이 필요한 페이지일 수 있습니다.'
  }

  return result
}
