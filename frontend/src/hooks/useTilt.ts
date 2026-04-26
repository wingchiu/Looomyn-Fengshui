import { useState, useEffect, useRef } from 'react'

interface TiltState {
  beta: number   // front-back tilt (-180 to 180)
  gamma: number  // left-right tilt (-90 to 90)
  isFlat: boolean
  isSupported: boolean
}

const FLAT_THRESHOLD = 8  // degrees

export function useTilt(): TiltState {
  const [state, setState] = useState<TiltState>({
    beta: 0,
    gamma: 0,
    isFlat: false,
    isSupported: false,
  })

  const listenerRef = useRef<((e: DeviceOrientationEvent) => void) | null>(null)

  useEffect(() => {
    if (!window.DeviceOrientationEvent) return

    function handleOrientation(e: DeviceOrientationEvent) {
      const beta = e.beta ?? 0
      const gamma = e.gamma ?? 0
      const isFlat = Math.abs(beta) < FLAT_THRESHOLD && Math.abs(gamma) < FLAT_THRESHOLD

      setState({ beta, gamma, isFlat, isSupported: true })
    }

    listenerRef.current = handleOrientation

    // iOS 13+ requires permission
    if (typeof (DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }).requestPermission === 'function') {
      // Permission must be requested by user gesture — handled in component
      setState(s => ({ ...s, isSupported: true }))
    } else {
      window.addEventListener('deviceorientation', handleOrientation, true)
    }

    return () => {
      if (listenerRef.current) {
        window.removeEventListener('deviceorientation', listenerRef.current, true)
      }
    }
  }, [])

  return state
}

export async function requestOrientationPermission(): Promise<boolean> {
  const DOE = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }
  if (typeof DOE.requestPermission === 'function') {
    const result = await DOE.requestPermission()
    return result === 'granted'
  }
  return true
}
