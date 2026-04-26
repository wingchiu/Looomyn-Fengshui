import { MasterCompass } from '../types'

const MASTER_KEY = 'fengshui_master_compass'

const DIRECTIONS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const
type Direction = typeof DIRECTIONS[number]

export function degreesToDirection(degrees: number): Direction {
  const normalized = ((degrees % 360) + 360) % 360
  const index = Math.round(normalized / 45) % 8
  return DIRECTIONS[index]
}

export function getMasterCompass(): MasterCompass | null {
  try {
    const raw = localStorage.getItem(MASTER_KEY)
    return raw ? JSON.parse(raw) as MasterCompass : null
  } catch {
    return null
  }
}

export function saveMasterCompass(heading: number): MasterCompass {
  const data: MasterCompass = { heading, capturedAt: new Date().toISOString() }
  localStorage.setItem(MASTER_KEY, JSON.stringify(data))
  return data
}

export function clearMasterCompass() {
  localStorage.removeItem(MASTER_KEY)
}

export function relativeHeading(roomHeading: number, masterHeading: number): number {
  return ((roomHeading - masterHeading) + 360) % 360
}
