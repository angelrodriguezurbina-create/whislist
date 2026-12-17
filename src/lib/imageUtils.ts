/**
 * Comprime y redimensiona imágenes en el cliente antes de guardarlas en
 * IndexedDB o subirlas a Supabase Storage (ideal para fotos pesadas de celular).
 */
export async function compressImage(
  file: File,
  maxDimension = 1400,
  quality = 0.84,
): Promise<{ blob: Blob; dataUrl: string; extension: string }> {
  const bitmap = await loadImageElement(file)
  const { width, height } = bitmap

  let targetW = width
  let targetH = height
  if (width > maxDimension || height > maxDimension) {
    if (width >= height) {
      targetW = maxDimension
      targetH = Math.round((height / width) * maxDimension)
    } else {
      targetH = maxDimension
      targetW = Math.round((width / height) * maxDimension)
    }
  }

  const canvas = document.createElement('canvas')
  canvas.width = targetW
  canvas.height = targetH

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    const dataUrl = await fileToDataUrl(file)
    return { blob: file, dataUrl, extension: getExtension(file.name) }
  }

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, 0, 0, targetW, targetH)

  const mimeType = 'image/webp'
  const blob = await new Promise<Blob>((resolve) => {
    canvas.toBlob(
      (result) => {
        if (result) {
          resolve(result)
        } else {
          canvas.toBlob((jpeg) => resolve(jpeg || file), 'image/jpeg', quality)
        }
      },
      mimeType,
      quality,
    )
  })

  const dataUrl = await blobToDataUrl(blob)
  const extension = blob.type === 'image/webp' ? 'webp' : 'jpg'
  return { blob, dataUrl, extension }
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = (err) => {
      URL.revokeObjectURL(url)
      reject(err)
    }
    img.src = url
  })
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(String(reader.result))
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

function fileToDataUrl(file: File): Promise<string> {
  return blobToDataUrl(file)
}

function getExtension(filename: string): string {
  const parts = filename.split('.')
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : 'jpg'
}
