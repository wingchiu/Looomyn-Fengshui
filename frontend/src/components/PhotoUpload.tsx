import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { compressToBase64 } from '../utils/imageUtils'

interface Props {
  onCapture: (base64: string) => void
  preview?: string | null
}

export default function PhotoUpload({ onCapture, preview }: Props) {
  const { t } = useTranslation()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function processFile(file: File) {
    setError(null)
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file.')
      return
    }
    try {
      const base64 = await compressToBase64(file)
      onCapture(base64)
    } catch {
      setError('Could not process image. Please try another.')
    }
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) processFile(file)
  }

  if (preview) {
    return (
      <div className="flex flex-col items-center gap-3">
        <div className="w-full max-w-xs aspect-video rounded-2xl overflow-hidden bg-mist">
          <img src={preview} alt="Room preview" className="w-full h-full object-cover" />
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="btn-ghost text-sm"
        >
          {t('analyze.replacePhoto')}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={e => e.target.files?.[0] && processFile(e.target.files[0])}
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      {/* Mobile: camera button */}
      <button
        onClick={() => cameraInputRef.current?.click()}
        className="btn-primary w-full max-w-xs text-center"
      >
        📷 {t('analyze.step1CtaMobile')}
      </button>

      {/* Desktop / drag-drop */}
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`w-full max-w-xs border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-colors
          ${dragging ? 'border-gold bg-gold/5' : 'border-stone/30 hover:border-stone/60'}`}
      >
        <div className="text-3xl mb-2">🖼️</div>
        <p className="text-stone text-sm">{t('analyze.step1Cta')}</p>
      </div>

      {error && <p className="text-cinnabar text-sm">{error}</p>}

      {/* Camera input (capture="environment" triggers rear camera on mobile) */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={e => e.target.files?.[0] && processFile(e.target.files[0])}
      />
      {/* File picker (no capture) */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={e => e.target.files?.[0] && processFile(e.target.files[0])}
      />
    </div>
  )
}
