export interface ChatMessagePart {
  type: 'text' | 'reasoning'
  text: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  parts: ChatMessagePart[]
}

interface RawMessage {
  id?: string
  type?: string
  role?: string
  content?: unknown
  additional_kwargs?: Record<string, unknown>
  response_metadata?: Record<string, unknown>
}

function hasToolCallContent(content: unknown): boolean {
  return Array.isArray(content) && content.some((part) => {
    if (!part || typeof part !== 'object') return false
    return (part as { type?: unknown }).type === 'tool_call'
  })
}

function hasTextContent(content: unknown): boolean {
  return Array.isArray(content) && content.some((part) => {
    if (!part || typeof part !== 'object') return false
    const record = part as { text?: unknown }
    return typeof record.text === 'string' && record.text.trim().length > 0
  })
}

export function contentToParts(content: unknown): ChatMessagePart[] {
  if (typeof content === 'string') {
    return content.trim() ? [{ type: 'text', text: content }] : []
  }
  if (content == null) return []

  if (Array.isArray(content)) {
    const parts: ChatMessagePart[] = []

    for (const item of content) {
      if (typeof item === 'string') {
        if (item.trim()) parts.push({ type: 'text', text: item })
        continue
      }
      if (!item || typeof item !== 'object') continue

      const record = item as {
        type?: unknown
        text?: unknown
        reasoning?: unknown
      }

      if (record.type === 'reasoning') {
        const text = typeof record.reasoning === 'string'
          ? record.reasoning
          : typeof record.text === 'string' ? record.text : ''
        if (text.trim()) parts.push({ type: 'reasoning', text })
        continue
      }

      if (typeof record.text === 'string' && record.text.trim()) {
        parts.push({ type: 'text', text: record.text })
      }
    }

    return parts
  }

  if (typeof content === 'object' && 'text' in content) {
    const text = String((content as { text?: unknown }).text ?? '')
    return text.trim() ? [{ type: 'text', text }] : []
  }

  return [{ type: 'text', text: String(content) }]
}

export function contentToText(content: unknown): string {
  return contentToParts(content)
    .filter(part => part.type === 'text')
    .map(part => part.text)
    .join('')
}

export interface ToChatMessagesOptions {
  /**
   * Keep assistant messages that have no parts yet. The chat list uses this
   * while a run is streaming so `UChatMessages` can render its thinking
   * indicator for an empty assistant turn.
   */
  keepEmptyAssistant?: boolean
}

export function toChatMessages(
  messages: RawMessage[],
  options: ToChatMessagesOptions = {}
): ChatMessage[] {
  return messages
    .filter((message) => {
      if (!message || message.type === 'system' || message.type === 'tool') return false
      // Keep the final answer, not the intermediate tool-call turns.
      if (message.type === 'ai' && hasToolCallContent(message.content) && !hasTextContent(message.content)) {
        return false
      }
      return true
    })
    .map((message, index): ChatMessage => {
      const isUser = message.type === 'human' || message.role === 'user'
      const parts = contentToParts(message.content)
        .filter(part => !isUser || part.type === 'text')

      if (!isUser && !parts.some(part => part.type === 'reasoning')) {
        const reasoning = message.additional_kwargs?.reasoning_content
          ?? message.response_metadata?.reasoning_content
        if (typeof reasoning === 'string' && reasoning.trim()) {
          parts.unshift({ type: 'reasoning', text: reasoning })
        }
      }

      return {
        id: message.id ?? `message-${index}`,
        role: isUser ? 'user' : 'assistant',
        parts
      }
    })
    .filter(message =>
      message.parts.length > 0
      || (options.keepEmptyAssistant && message.role === 'assistant')
    )
}
