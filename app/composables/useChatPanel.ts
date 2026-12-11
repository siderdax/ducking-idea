export function useChatPanel() {
  const open = useState('chat-panel-open', () => false)
  const pendingPrompt = useState('chat-pending-prompt', () => '')
  const promptSeq = useState('chat-prompt-seq', () => 0)
  const sessionKey = useState('chat-session-key', () => 0)

  function openChat(prompt = '') {
    if (prompt) {
      pendingPrompt.value = prompt
      promptSeq.value += 1
    }
    open.value = true
  }

  function closeChat() {
    open.value = false
  }

  function resetChat() {
    if (import.meta.client) localStorage.removeItem('ducking-idea-thread')
    pendingPrompt.value = ''
    sessionKey.value += 1
    open.value = true
  }

  return {
    open,
    pendingPrompt,
    promptSeq,
    sessionKey,
    openChat,
    closeChat,
    resetChat
  }
}
