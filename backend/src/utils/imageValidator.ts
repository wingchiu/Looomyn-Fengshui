const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const MAX_BASE64_LENGTH = 10_000_000 // ~7.5MB raw

export function validateImage(image: string): { valid: boolean; error?: string; mediaType?: string } {
  if (!image) return { valid: false, error: 'No image provided' }

  if (image.length > MAX_BASE64_LENGTH) {
    return { valid: false, error: 'Image too large. Please use a smaller photo.' }
  }

  const match = image.match(/^data:(image\/\w+);base64,/)
  if (match) {
    const mediaType = match[1]
    if (!ALLOWED_TYPES.includes(mediaType)) {
      return { valid: false, error: `Unsupported image type: ${mediaType}` }
    }
    return { valid: true, mediaType }
  }

  // Raw base64 without data URI prefix — assume JPEG
  return { valid: true, mediaType: 'image/jpeg' }
}

export function stripDataUriPrefix(image: string): string {
  return image.replace(/^data:image\/\w+;base64,/, '')
}

export function detectMediaType(image: string): 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif' {
  const match = image.match(/^data:(image\/\w+);base64,/)
  if (match) {
    const type = match[1]
    if (type === 'image/png') return 'image/png'
    if (type === 'image/webp') return 'image/webp'
    if (type === 'image/gif') return 'image/gif'
  }
  return 'image/jpeg'
}
