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

export function contentToText(content: unknown): string {
  if (typeof content === 'string') return content
  if (content == null) return ''
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === 'string') return part
        if (part && typeof part === 'object' && 'text' in part) {
          return String((part as { text?: unknown }).text ?? '')
        }
        return ''
      })
      .join('')
  }
  if (typeof content === 'object' && 'text' in content) {
    return String((content as { text?: unknown }).text ?? '')
  }
  return String(content)
}

export function toChatMessages(messages: RawMessage[]): ChatMessage[] {
  return messages
    .filter(message => message && message.type !== 'system' && message.type !== 'tool')
    .map((message, index) => {
      const isUser = message.type === 'human' || message.role === 'user'
      const parts: ChatMessagePart[] = []

      if (!isUser) {
        const reasoning = message.additional_kwargs?.reasoning_content
          ?? message.response_metadata?.reasoning_content
        if (typeof reasoning === 'string' && reasoning.trim()) {
          parts.push({ type: 'reasoning', text: reasoning })
        }
      }

      const text = contentToText(message.content)
      if (text.trim()) parts.push({ type: 'text', text })

      return {
        id: message.id ?? `message-${index}`,
        role: isUser ? 'user' : 'assistant',
        parts
      }
    })
    .filter(message => message.parts.length > 0)
}
