import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import CalibrationGuide from '../components/CalibrationGuide'
import CompassReader from '../components/CompassReader'
import { saveMasterCompass, getMasterCompass, degreesToDirection } from '../utils/compass'
import { MasterCompass } from '../types'

type Step = 'intro' | 'calibrate' | 'capture' | 'done'

export default function MasterCompassPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('intro')
  const [saved, setSaved] = useState<MasterCompass | null>(getMasterCompass())
  const [captured, setCaptured] = useState<number | null>(null)

  function handleCapture(heading: number) {
    const data = saveMasterCompass(heading)
    setSaved(data)
    setCaptured(heading)
    setStep('done')
  }

  if (step === 'done' && captured !== null) {
    const dir = degreesToDirection(captured)
    return (
      <div className="max-w-sm mx-auto px-4 py-12 flex flex-col items-center gap-6 text-center">
        <div className="w-16 h-16 rounded-full bg-jade/10 flex items-center justify-center text-3xl">
          🧭
        </div>
        <div>
          <h2 className="font-serif text-2xl text-ink mb-2">{t('masterCompass.captured')}</h2>
          <p className="text-stone text-sm leading-relaxed">{t('masterCompass.capturedDesc')}</p>
        </div>
        <div className="card-gold w-full">
          <div className="text-4xl font-serif font-semibold text-ink text-center">
            {t(`compass.direction.${dir}`)}
          </div>
          <div className="text-center text-stone text-sm mt-1">{Math.round(captured)}°</div>
        </div>
        <button onClick={() => navigate('/analyze')} className="btn-primary w-full">
          {t('masterCompass.continue')}
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-sm mx-auto px-4 py-8 flex flex-col gap-6">
      <div className="text-center">
        <h1 className="font-serif text-2xl text-ink mb-1">{t('masterCompass.title')}</h1>
        <p className="text-stone text-sm">{t('masterCompass.subtitle')}</p>
      </div>

      {/* Already set banner */}
      {saved && step === 'intro' && (
        <div className="card-gold text-center">
          <p className="text-sm text-stone mb-1">{t('masterCompass.alreadySet')}</p>
          <p className="font-serif font-semibold text-ink text-lg">
            {t(`compass.direction.${degreesToDirection(saved.heading)}`)} — {Math.round(saved.heading)}°
          </p>
        </div>
      )}

      {step === 'intro' && (
        <div className="flex flex-col gap-4">
          <div className="card">
            <p className="text-stone text-sm leading-relaxed">{t('masterCompass.step1Desc')}</p>
          </div>
          <button onClick={() => setStep('calibrate')} className="btn-primary w-full">
            {saved ? t('masterCompass.recapture') : t('masterCompass.flatTitle')}
          </button>
          {saved && (
            <button onClick={() => navigate('/analyze')} className="btn-ghost w-full text-sm">
              {t('masterCompass.continue')}
            </button>
          )}
        </div>
      )}

      {step === 'calibrate' && (
        <CalibrationGuide onDone={() => setStep('capture')} />
      )}

      {step === 'capture' && (
        <div className="flex flex-col gap-4">
          <div className="card text-center">
            <h3 className="font-serif font-semibold text-ink mb-2">{t('masterCompass.flatTitle')}</h3>
            <p className="text-stone text-sm leading-relaxed mb-6">{t('masterCompass.flatDesc')}</p>
            <CompassReader onCapture={handleCapture} />
          </div>
        </div>
      )}
    </div>
  )
}
