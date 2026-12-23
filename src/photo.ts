const MAX_EDGE = 2000
const STORAGE_LIMIT = 8 * 1024 * 1024
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp']

/** Shrinks large phone photos (and converts other formats) to a JPEG the storage bucket accepts. */
export async function preparePhoto(file: File): Promise<File> {
  const usable = ACCEPTED.includes(file.type) && file.size <= STORAGE_LIMIT
  if (usable && file.size <= 1.5 * 1024 * 1024) return file
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const scale = Math.min(1, MAX_EDGE / Math.max(image.naturalWidth, image.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(image.naturalWidth * scale)
    canvas.height = Math.round(image.naturalHeight * scale)
    const context = canvas.getContext('2d')
    if (!context) throw new Error('No canvas support')
    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
    if (!blob) throw new Error('Could not convert photo')
    return new File([blob], `${file.name.replace(/\.[^.]*$/, '')}.jpg`, { type: 'image/jpeg' })
  } catch {
    if (usable) return file
    throw new Error('this phone could not read that file. Choose a JPG or PNG photo, or a screenshot of it.')
  } finally {
    URL.revokeObjectURL(url)
  }
}
