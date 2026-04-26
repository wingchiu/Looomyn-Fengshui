import { useTranslation } from 'react-i18next'

interface Props {
  onDone: () => void
}

export default function CalibrationGuide({ onDone }: Props) {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      <div className="card text-center max-w-xs w-full">
        <h3 className="font-serif font-semibold text-ink mb-2">
          {t('masterCompass.calibrateTitle')}
        </h3>
        <p className="text-stone text-sm leading-relaxed mb-6">
          {t('masterCompass.calibrateDesc')}
        </p>

        {/* Animated figure-8 phone illustration */}
        <div className="relative h-32 flex items-center justify-center mb-4">
          {/* Figure-8 path guide */}
          <svg viewBox="0 0 120 80" className="absolute w-48 opacity-10" fill="none">
            <path
              d="M60 40 C60 20, 100 5, 100 25 C100 45, 60 40, 60 40 C60 40, 20 35, 20 55 C20 75, 60 60, 60 40"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              className="text-ink"
            />
          </svg>
          {/* Phone icon doing figure-8 */}
          <div className="animate-figure-eight">
            <div className="w-8 h-14 bg-ink rounded-lg flex items-center justify-center shadow-lg">
              <div className="w-5 h-8 bg-stone/30 rounded" />
            </div>
          </div>
        </div>

        <button onClick={onDone} className="btn-primary w-full text-sm">
          {t('masterCompass.calibrateCta')}
        </button>
      </div>
    </div>
  )
}
