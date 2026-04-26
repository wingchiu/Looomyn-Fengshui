import { useTranslation } from 'react-i18next'

interface Props {
  beta: number
  gamma: number
  isFlat: boolean
  heading: number | null
}

export default function TiltIndicator({ beta, gamma, isFlat, heading }: Props) {
  const { t } = useTranslation()

  // Clamp bubble offset to ±28px
  const clamp = (v: number) => Math.max(-28, Math.min(28, v * 2.5))
  const bx = clamp(gamma)
  const by = clamp(beta)

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Bubble level */}
      <div className={`relative w-24 h-24 rounded-full border-2 transition-colors duration-300 ${isFlat ? 'border-gold bg-gold/10' : 'border-stone/30 bg-mist'}`}>
        {/* Crosshairs */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-full h-px bg-stone/20" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-px h-full bg-stone/20" />
        </div>
        {/* Center target */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-2 h-2 rounded-full border border-stone/30" />
        </div>
        {/* Bubble */}
        <div
          className={`absolute w-8 h-8 rounded-full transition-all duration-100 ${isFlat ? 'bg-gold/80' : 'bg-stone/40'}`}
          style={{
            top: '50%',
            left: '50%',
            transform: `translate(calc(-50% + ${bx}px), calc(-50% + ${by}px))`,
          }}
        />
      </div>

      <div className="text-center">
        {isFlat ? (
          <p className="text-jade font-medium text-sm">
            {t('compass.flat')}
            {heading !== null && (
              <span className="ml-2 text-ink font-semibold">{Math.round(heading)}°</span>
            )}
          </p>
        ) : (
          <p className="text-stone text-sm">{t('compass.tiltToFlat')}</p>
        )}
      </div>
    </div>
  )
}
