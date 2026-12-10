export interface ChatMessagePart {
  type: 'text'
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
    .filter(message => message && (message.type !== 'system'))
    .map((message, index) => {
      const isUser = message.type === 'human' || message.role === 'user'
      return {
        id: message.id ?? `message-${index}`,
        role: isUser ? 'user' : 'assistant',
        parts: [{ type: 'text', text: contentToText(message.content) }]
      }
    })
    .filter(message => message.parts[0]?.text.trim())
}
