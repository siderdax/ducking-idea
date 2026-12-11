async function resizeToCanvas(file: File, maxSize: number): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) {
    bitmap.close()
    throw new Error('이미지를 처리할 수 없습니다.')
  }

  context.fillStyle = '#fff'
  context.fillRect(0, 0, width, height)
  context.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()
  return canvas
}

export async function fileToResizedDataUrl(
  file: File,
  maxSize = 1600,
  quality = 0.82
): Promise<string> {
  const canvas = await resizeToCanvas(file, maxSize)
  return canvas.toDataURL('image/jpeg', quality)
}

export async function fileToResizedBlob(
  file: File,
  maxSize = 1600,
  quality = 0.82
): Promise<Blob> {
  const canvas = await resizeToCanvas(file, maxSize)

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('이미지를 처리할 수 없습니다.'))
    }, 'image/jpeg', quality)
  })
}
