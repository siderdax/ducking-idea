export function errorMessage(error: unknown): string {
  if (!error) return '알 수 없는 오류가 발생했습니다.'

  if (typeof error === 'string') return error

  if (typeof error === 'object') {
    const value = error as {
      statusMessage?: string
      message?: string
      data?: { statusMessage?: string; message?: string }
    }
    return value.data?.statusMessage
      ?? value.data?.message
      ?? value.statusMessage
      ?? value.message
      ?? '알 수 없는 오류가 발생했습니다.'
  }

  return '알 수 없는 오류가 발생했습니다.'
}
