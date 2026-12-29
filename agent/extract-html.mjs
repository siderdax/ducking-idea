// 본문 추출은 별도 스레드에서 한다. Readability는 중첩이 깊은 문서에서 시간이 급격히 늘어
// (20 KB로 1분) 에이전트 전체를 멈출 수 있으므로, 부른 쪽이 시간을 넘기면 스레드를 끊는다.
import { parentPort, workerData } from 'node:worker_threads'
import { Readability } from '@mozilla/readability'
import { parseHTML } from 'linkedom'

// textContent는 블록 경계를 남기지 않으므로 줄바꿈을 먼저 넣는다.
function textOf(html) {
  const spaced = html.replace(/<(?:br|\/(?:p|div|li|h[1-6]|tr|pre|blockquote|section|article))\b[^>]*>/gi, '$&\n')
  const { document } = parseHTML(`<!doctype html><html><body>${spaced}</body></html>`)
  return document.body.textContent ?? ''
}

function extract(html, thinChars) {
  const { document } = parseHTML(html)
  const meta = name =>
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
    article = textOf(new Readability(document).parse()?.content ?? '')
  } catch {
    article = ''
  }

  // 기사 본문을 거의 못 찾았을 때만 페이지 전체 글을 함께 보낸다.
  const body = article.replace(/\s+/g, ' ').trim().length < thinChars
    ? textOf(fallback.replace(/<(nav|header|footer|aside)\b[\s\S]*?<\/\1>/gi, ''))
    : ''

  return { title, description, siteName, article, body }
}

parentPort.postMessage(extract(workerData.html, workerData.thinChars))
