import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import PhotoUpload from '../components/PhotoUpload'
import CompassReader from '../components/CompassReader'
import CalibrationGuide from '../components/CalibrationGuide'
import RoomTypeSelector from '../components/RoomTypeSelector'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { RoomType, AnalysisResult } from '../types'
import { getMasterCompass } from '../utils/compass'

const TOTAL_STEPS = 4

type SubStep = 'calibrate' | 'capture'

export default function AnalyzePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const masterCompass = getMasterCompass()

  const [step, setStep] = useState(1)
  const [compassSubStep, setCompassSubStep] = useState<SubStep>('calibrate')
  const [imageBase64, setImageBase64] = useState<string | null>(null)
  const [roomHeading, setRoomHeading] = useState<number | null>(null)
  const [roomType, setRoomType] = useState<RoomType | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function canAdvance(): boolean {
    if (step === 1) return imageBase64 !== null
    if (step === 2) return roomHeading !== null
    if (step === 3) return roomType !== null
    return false
  }

  function advance() {
    if (step < TOTAL_STEPS) setStep(s => s + 1)
  }

  async function handleAnalyze() {
    if (!imageBase64 || roomHeading === null || !roomType) return
    setError(null)
    setIsLoading(true)

    const masterHeading = masterCompass?.heading ?? 0

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001'
      const res = await fetch(`${apiUrl}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageBase64, masterHeading, roomHeading, roomType }),
      })
      const json = await res.json()
      if (!res.ok || !json.success) throw new Error(json.error || t('error.generic'))
      const result: AnalysisResult = json.data
      navigate('/results', { state: { result, imageBase64 } })
    } catch (err) {
      setError(err instanceof Error ? err.message : t('error.generic'))
    } finally {
      setIsLoading(false)
    }
  }

  const stepTitles = [
    t('analyze.step1Title'),
    t('analyze.step2Title'),
    t('analyze.step3Title'),
    t('analyze.step4Title'),
  ]

  return (
    <div className="max-w-sm mx-auto px-4 py-8 flex flex-col gap-6">
      {/* No master compass warning */}
      {!masterCompass && (
        <div className="card border border-gold/40 text-center">
          <p className="text-stone text-sm mb-2">For best accuracy, set your home's master compass first.</p>
          <Link to="/setup" className="text-gold text-sm font-medium underline underline-offset-2">
            Set up now →
          </Link>
        </div>
      )}

      {/* Progress */}
      <div>
        <div className="flex justify-between text-xs text-stone mb-2">
          <span>{t('analyze.step', { current: step, total: TOTAL_STEPS })}</span>
          <span>{stepTitles[step - 1]}</span>
        </div>
        <div className="h-1 bg-mist rounded-full overflow-hidden">
          <div
            className="h-full bg-gold rounded-full transition-all duration-300"
            style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
          />
        </div>
      </div>

      {/* Step content */}
      <div className="flex flex-col items-center gap-4">
        {step === 1 && (
          <>
            <p className="text-stone text-sm text-center">{t('analyze.step1Desc')}</p>
            <PhotoUpload
              onCapture={(b64) => { setImageBase64(b64); }}
              preview={imageBase64}
            />
          </>
        )}

        {step === 2 && (
          <>
            {compassSubStep === 'calibrate' ? (
              <CalibrationGuide onDone={() => setCompassSubStep('capture')} />
            ) : (
              <>
                <p className="text-stone text-sm text-center">{t('analyze.step2Desc')}</p>
                <CompassReader
                  onCapture={(h) => setRoomHeading(h)}
                  capturedHeading={roomHeading}
                />
              </>
            )}
          </>
        )}

        {step === 3 && (
          <>
            <p className="text-stone text-sm text-center">{t('analyze.step3Title')}</p>
            <RoomTypeSelector value={roomType} onChange={setRoomType} />
          </>
        )}

        {step === 4 && (
          <div className="w-full flex flex-col items-center gap-4">
            {imageBase64 && (
              <div className="w-full max-w-xs aspect-video rounded-2xl overflow-hidden bg-mist">
                <img src={imageBase64} alt="Room" className="w-full h-full object-cover" />
              </div>
            )}
            <div className="card w-full text-sm text-stone space-y-1">
              <div className="flex justify-between">
                <span>Room</span>
                <span className="text-ink font-medium">{roomType ? t(`analyze.roomTypes.${roomType}`) : '—'}</span>
              </div>
              <div className="flex justify-between">
                <span>Room heading</span>
                <span className="text-ink font-medium">{roomHeading !== null ? `${Math.round(roomHeading)}°` : '—'}</span>
              </div>
              {masterCompass && (
                <div className="flex justify-between">
                  <span>Home center</span>
                  <span className="text-ink font-medium">{Math.round(masterCompass.heading)}°</span>
                </div>
              )}
            </div>
            {error && (
              <p className="text-cinnabar text-sm text-center">{error}</p>
            )}
            {isLoading ? (
              <LoadingSpinner label={t('analyze.analyzing')} />
            ) : (
              <button
                onClick={handleAnalyze}
                disabled={!imageBase64 || roomHeading === null || !roomType}
                className="btn-primary w-full"
              >
                {t('analyze.analyzeCta')}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex gap-3">
        {step > 1 && !isLoading && (
          <button onClick={() => setStep(s => s - 1)} className="btn-ghost flex-1">
            ← Back
          </button>
        )}
        {step < TOTAL_STEPS && step !== 2 && (
          <button
            onClick={advance}
            disabled={!canAdvance()}
            className="btn-primary flex-1"
          >
            Next →
          </button>
        )}
        {step === 2 && compassSubStep === 'capture' && roomHeading !== null && (
          <button onClick={advance} className="btn-primary flex-1">
            Next →
          </button>
        )}
      </div>
    </div>
  )
}
