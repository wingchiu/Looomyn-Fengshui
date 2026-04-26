import { useState, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useTilt, requestOrientationPermission } from '../hooks/useTilt'
import { useCompass } from '../hooks/useCompass'
import TiltIndicator from './TiltIndicator'
import { degreesToDirection } from '../utils/compass'

interface Props {
  onCapture: (heading: number) => void
  capturedHeading?: number | null
}

const STABLE_DURATION_MS = 1500

export default function CompassReader({ onCapture, capturedHeading }: Props) {
  const { t } = useTranslation()
  const { beta, gamma, isFlat, isSupported } = useTilt()
  const { heading, permissionGranted } = useCompass(isFlat)
  const [permissionAsked, setPermissionAsked] = useState(false)
  const [locked, setLocked] = useState(capturedHeading != null)
  const [lockedHeading, setLockedHeading] = useState<number | null>(capturedHeading ?? null)
  const [manualDeg, setManualDeg] = useState('')
  const [showManual, setShowManual] = useState(false)
  const stableTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Auto-capture after phone is flat + stable for STABLE_DURATION_MS
  useEffect(() => {
    if (locked || !isFlat || heading === null) {
      if (stableTimer.current) {
        clearTimeout(stableTimer.current)
        stableTimer.current = null
      }
      return
    }

    stableTimer.current = setTimeout(() => {
      setLockedHeading(heading)
      setLocked(true)
      onCapture(heading)
      if (navigator.vibrate) navigator.vibrate(50)
    }, STABLE_DURATION_MS)

    return () => {
      if (stableTimer.current) clearTimeout(stableTimer.current)
    }
  }, [isFlat, heading, locked, onCapture])

  async function handleRequestPermission() {
    setPermissionAsked(true)
    await requestOrientationPermission()
    // Refresh by re-registering listeners — handled via hook re-mount
    window.location.reload()
  }

  function handleRecapture() {
    setLocked(false)
    setLockedHeading(null)
  }

  function handleManualSubmit() {
    const deg = parseFloat(manualDeg)
    if (!isNaN(deg) && deg >= 0 && deg < 360) {
      setLockedHeading(deg)
      setLocked(true)
      onCapture(deg)
    }
  }

  if (locked && lockedHeading !== null) {
    const dir = degreesToDirection(lockedHeading)
    const dirLabel = t(`compass.direction.${dir}`)
    return (
      <div className="card-gold flex flex-col items-center gap-3 text-center">
        <div className="text-3xl font-serif font-semibold text-ink">{dirLabel}</div>
        <div className="text-stone text-sm">{Math.round(lockedHeading)}° — {t('compass.captured')}</div>
        <button onClick={handleRecapture} className="btn-ghost text-xs mt-1">
          {t('compass.relocking')}
        </button>
      </div>
    )
  }

  // iOS permission gate
  if (isSupported && !permissionGranted && !permissionAsked) {
    return (
      <div className="card flex flex-col items-center gap-4 text-center">
        <p className="font-serif font-semibold text-ink">{t('compass.permissionNeeded')}</p>
        <p className="text-stone text-sm">{t('compass.permissionDesc')}</p>
        <button onClick={handleRequestPermission} className="btn-primary">
          {t('compass.permissionCta')}
        </button>
      </div>
    )
  }

  if (!isSupported || showManual) {
    return (
      <div className="card flex flex-col gap-4">
        <p className="text-stone text-sm text-center">{t('compass.notSupported')}</p>
        <div className="flex gap-2">
          <input
            type="number"
            min={0}
            max={359}
            placeholder="0–359"
            value={manualDeg}
            onChange={e => setManualDeg(e.target.value)}
            className="flex-1 rounded-xl border border-stone/30 px-3 py-2 text-sm bg-cream focus:border-gold focus:outline-none"
          />
          <button onClick={handleManualSubmit} className="btn-primary text-sm px-4">
            Set
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <TiltIndicator beta={beta} gamma={gamma} isFlat={isFlat} heading={heading} />
      {!showManual && (
        <button
          onClick={() => setShowManual(true)}
          className="text-stone text-xs underline underline-offset-2"
        >
          {t('compass.manualEntry')}
        </button>
      )}
    </div>
  )
}
