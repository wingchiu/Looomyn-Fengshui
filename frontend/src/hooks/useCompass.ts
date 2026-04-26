import { useState, useEffect, useRef } from 'react'

interface CompassState {
  heading: number | null  // 0-359, magnetic north
  isSupported: boolean
  permissionGranted: boolean
}

const SAMPLE_SIZE = 5

export function useCompass(isFlat: boolean): CompassState {
  const [state, setState] = useState<CompassState>({
    heading: null,
    isSupported: false,
    permissionGranted: false,
  })
  const samplesRef = useRef<number[]>([])

  useEffect(() => {
    if (!window.DeviceOrientationEvent) return

    function handleOrientation(e: DeviceOrientationEvent) {
      let heading: number | null = null

      // iOS: webkitCompassHeading is direct magnetic north (0-360)
      const webkitHeading = (e as DeviceOrientationEvent & { webkitCompassHeading?: number }).webkitCompassHeading
      if (typeof webkitHeading === 'number' && webkitHeading >= 0) {
        heading = webkitHeading
      } else if (e.absolute && e.alpha !== null) {
        // Android absolute orientation: alpha is compass heading from north
        const screenAngle = screen.orientation?.angle ?? 0
        heading = (360 - (e.alpha ?? 0) + screenAngle) % 360
      } else if (e.alpha !== null) {
        // Non-absolute alpha — less accurate but fallback
        heading = (360 - (e.alpha ?? 0)) % 360
      }

      if (heading === null) return

      // Rolling average over SAMPLE_SIZE readings
      const samples = samplesRef.current
      samples.push(heading)
      if (samples.length > SAMPLE_SIZE) samples.shift()

      // Circular mean to handle 0/360 wraparound
      const sinSum = samples.reduce((s, h) => s + Math.sin((h * Math.PI) / 180), 0)
      const cosSum = samples.reduce((s, h) => s + Math.cos((h * Math.PI) / 180), 0)
      const avg = (Math.atan2(sinSum, cosSum) * 180) / Math.PI
      const smoothed = ((avg + 360) % 360)

      // Only update heading when phone is flat
      if (isFlat) {
        setState(s => ({ ...s, heading: Math.round(smoothed), isSupported: true, permissionGranted: true }))
      } else {
        setState(s => ({ ...s, isSupported: true, permissionGranted: true }))
      }
    }

    const DOE = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }
    if (typeof DOE.requestPermission !== 'function') {
      window.addEventListener('deviceorientationabsolute', handleOrientation as EventListener, true)
      window.addEventListener('deviceorientation', handleOrientation, true)
    }

    return () => {
      window.removeEventListener('deviceorientationabsolute', handleOrientation as EventListener, true)
      window.removeEventListener('deviceorientation', handleOrientation, true)
    }
  }, [isFlat])

  return state
}
