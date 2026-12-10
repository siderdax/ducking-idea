export function useQuickCapture() {
  const open = useState('quick-capture-open', () => false)
  return {
    open,
    openCapture: () => { open.value = true },
    closeCapture: () => { open.value = false }
  }
}
