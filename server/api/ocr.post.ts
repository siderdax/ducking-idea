import { ocrSchema } from '~~/shared/schemas'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  if (!config.openaiApiKey) {
    throw createError({
      statusCode: 503,
      statusMessage: 'OCR을 사용하려면 서버에 OPENAI_API_KEY를 설정하세요.'
    })
  }

  const parsed = ocrSchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: '이미지 데이터를 확인하세요.' })
  }

  const baseUrl = String(config.openaiBaseUrl).replace(/\/$/, '')
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${config.openaiApiKey}`
    },
    body: JSON.stringify({
      model: config.ocrModel,
      temperature: 0,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: [
                '이미지 속 손글씨 또는 인쇄된 메모를 한국어 원문 그대로 추출하세요.',
                '설명, 인사말, 추측은 쓰지 말고 메모 내용만 출력하세요.',
                '줄바꿈은 원문의 흐름을 유지하세요.',
                '읽기 어려운 부분은 [읽기 어려움]으로 표시하세요.',
                parsed.data.hint ? `참고: ${parsed.data.hint}` : ''
              ].filter(Boolean).join('\n')
            },
            {
              type: 'image_url',
              image_url: { url: parsed.data.image, detail: 'high' }
            }
          ]
        }
      ]
    })
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw createError({
      statusCode: 502,
      statusMessage: 'OCR 요청에 실패했습니다.',
      data: detail.slice(0, 500)
    })
  }

  const json = await response.json() as {
    choices?: Array<{ message?: { content?: string } }>
  }
  const text = json.choices?.[0]?.message?.content?.trim() ?? ''

  if (!text) {
    throw createError({ statusCode: 422, statusMessage: '이미지에서 텍스트를 찾지 못했습니다.' })
  }

  return { text }
})
