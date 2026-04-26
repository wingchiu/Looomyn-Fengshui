export type RoomType =
  | 'bedroom'
  | 'living_room'
  | 'kitchen'
  | 'office'
  | 'entrance'
  | 'bathroom'

export type FiveElement = 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water'

export interface BilingualText {
  en: string
  zh: string
}

export interface PositiveElement {
  title: BilingualText
  description: BilingualText
}

export interface AreaToImprove {
  title: BilingualText
  description: BilingualText
  severity: 'low' | 'medium' | 'high'
}

export interface Recommendation {
  priority: number
  action: BilingualText
  rationale: BilingualText
  element: FiveElement | null
  cost: 'free' | 'low' | 'medium' | 'high'
}

export interface AnalysisResult {
  overallScore: number
  overallAssessment: BilingualText
  dominantElement: string
  dominantElementZH: string
  energyFlow: string
  energyFlowZH: string
  positiveElements: PositiveElement[]
  areasToImprove: AreaToImprove[]
  recommendations: Recommendation[]
  bagua: {
    activeAreas: string[]
    weakAreas: string[]
    missingAreas: string[]
  }
}

export interface AnalysisRequest {
  image: string
  masterHeading: number
  roomHeading: number
  roomType: RoomType
}

export interface MasterCompass {
  heading: number
  capturedAt: string
}
