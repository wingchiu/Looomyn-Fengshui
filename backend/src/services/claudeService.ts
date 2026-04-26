import Anthropic from '@anthropic-ai/sdk'
import { AnalysisRequest, AnalysisResult, RoomType } from '../types/index.js'
import { stripDataUriPrefix, detectMediaType } from '../utils/imageValidator.js'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const DIRECTION_MAP: Record<string, { label: string; zh: string; element: string; elementZH: string; lifeArea: string; lifeAreaZH: string }> = {
  N:  { label: 'North',     zh: '北',  element: 'Water', elementZH: '水', lifeArea: 'Career & Life Path',      lifeAreaZH: '事业与人生道路' },
  NE: { label: 'Northeast', zh: '东北', element: 'Earth', elementZH: '土', lifeArea: 'Knowledge & Wisdom',      lifeAreaZH: '知识与智慧' },
  E:  { label: 'East',      zh: '东',  element: 'Wood',  elementZH: '木', lifeArea: 'Health & Family',          lifeAreaZH: '健康与家庭' },
  SE: { label: 'Southeast', zh: '东南', element: 'Wood',  elementZH: '木', lifeArea: 'Wealth & Abundance',       lifeAreaZH: '财富与丰盛' },
  S:  { label: 'South',     zh: '南',  element: 'Fire',  elementZH: '火', lifeArea: 'Fame & Reputation',        lifeAreaZH: '名声与声誉' },
  SW: { label: 'Southwest', zh: '西南', element: 'Earth', elementZH: '土', lifeArea: 'Love & Relationships',     lifeAreaZH: '爱情与人际关系' },
  W:  { label: 'West',      zh: '西',  element: 'Metal', elementZH: '金', lifeArea: 'Creativity & Children',    lifeAreaZH: '创造力与子女' },
  NW: { label: 'Northwest', zh: '西北', element: 'Metal', elementZH: '金', lifeArea: 'Helpful People & Travel', lifeAreaZH: '贵人与旅行' },
}

const ROOM_GUIDANCE: Record<RoomType, string> = {
  bedroom: 'The bed should be in the command position (visible door, not in direct line with it). Avoid mirrors facing the bed — they disturb sleep qi. Electronics and work items disrupt rest energy. Pairs of objects support relationship energy.',
  living_room: 'The social heart of the home — yang energy should be welcoming but balanced. Seating should feel secure (wall or solid backing preferred). Avoid positioning main seating with its back to the door.',
  kitchen: 'The kitchen governs health and wealth qi. Stove placement is critical — the cook should not stand with their back to the door. Cleanliness is essential: clutter here represents financial leakage.',
  office: 'Desk in the command position is essential for productivity and authority. Avoid sitting with back to open space or a window. Plants (Wood element) support growth energy. A clear desk surface supports clear thinking.',
  entrance: 'The mouth of qi — all energy enters the home here. It must be bright, clean, and welcoming. Avoid clutter, and do not place mirrors directly facing the front door. A water feature or healthy live plant activates positive incoming qi.',
  bathroom: 'Bathrooms drain energy — keep the toilet lid down and the door closed when not in use. Counter the draining effect with upward-growing plants and strong lighting. Avoid placing a bathroom in the wealth (SE) or fame (S) sector if possible.',
}

function degreesToDirection(degrees: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  const index = Math.round(((degrees % 360) + 360) / 45) % 8
  return dirs[index]
}

function roomTypeLabel(roomType: RoomType): { en: string; zh: string } {
  const map: Record<RoomType, { en: string; zh: string }> = {
    bedroom:     { en: 'Bedroom',     zh: '卧室' },
    living_room: { en: 'Living Room', zh: '客厅' },
    kitchen:     { en: 'Kitchen',     zh: '厨房' },
    office:      { en: 'Office',      zh: '办公室' },
    entrance:    { en: 'Entrance',    zh: '入口' },
    bathroom:    { en: 'Bathroom',    zh: '浴室' },
  }
  return map[roomType]
}

function buildSystemPrompt(): string {
  return `You are an expert feng shui consultant with deep knowledge of traditional Chinese feng shui (风水) principles. You have 20 years of experience analyzing spaces for energy flow, elemental balance, and harmony.

Your analysis framework:
- The Five Elements (五行): Wood (木), Fire (火), Earth (土), Metal (金), Water (水)
- The Eight Trigrams (八卦) and their directional correspondences
- Qi (气) flow — how energy moves through a space
- Yin/Yang (阴阳) balance in color, light, and form
- The Bagua map applied to the room
- Sha Qi (煞气) — harmful energy from clutter, sharp angles, blocked pathways

You MUST respond with ONLY a valid JSON object. No markdown fences, no explanatory text — pure JSON only.`
}

function buildUserPrompt(payload: AnalysisRequest): string {
  const relativeHeading = ((payload.roomHeading - payload.masterHeading) + 360) % 360
  const direction = degreesToDirection(relativeHeading)
  const dirInfo = DIRECTION_MAP[direction]
  const room = roomTypeLabel(payload.roomType)
  const guidance = ROOM_GUIDANCE[payload.roomType]

  return `Analyze this ${room.en} (${room.zh}) for feng shui.

SPACE INFORMATION:
- Room type: ${room.en} (${room.zh})
- Home center compass heading: ${payload.masterHeading}° (true North reference)
- Room compass heading: ${payload.roomHeading}°
- Room faces: ${dirInfo.label} (${dirInfo.zh}), relative bearing ${relativeHeading}°
- Governing element: ${dirInfo.element} (${dirInfo.elementZH})
- Life area: ${dirInfo.lifeArea} (${dirInfo.lifeAreaZH})

ROOM-SPECIFIC GUIDANCE:
${guidance}

VISUAL ANALYSIS — examine the image for:
1. LIGHT: Natural vs artificial, direction, intensity, shadows
2. CLUTTER & FLOW: Clear pathways, blocked areas, organization
3. COLORS: Dominant hues and elemental correspondence
4. SHAPES: Curved (yin) vs angular (yang) forms
5. FURNITURE: Command position, bed/desk relative to door
6. PLANTS & WATER: Presence, health, placement
7. MIRRORS: Placement and what they reflect
8. SHA QI: Sharp corners aimed at rest/work areas, exposed beams overhead
9. ELEMENTAL BALANCE: Are all five elements represented?

Respond with ONLY this JSON (all text fields must be bilingual):

{
  "overallScore": <number 1-100>,
  "overallAssessment": { "en": "<2-3 sentence summary>", "zh": "<2-3句中文总结>" },
  "dominantElement": "<Wood|Fire|Earth|Metal|Water>",
  "dominantElementZH": "<木|火|土|金|水>",
  "energyFlow": "<Stagnant|Weak|Balanced|Strong|Excess>",
  "energyFlowZH": "<停滞|偏弱|平衡|旺盛|过旺>",
  "positiveElements": [
    {
      "title": { "en": "<short title>", "zh": "<短标题>" },
      "description": { "en": "<explanation>", "zh": "<解释>" }
    }
  ],
  "areasToImprove": [
    {
      "title": { "en": "<issue title>", "zh": "<问题标题>" },
      "description": { "en": "<explanation>", "zh": "<解释>" },
      "severity": "<low|medium|high>"
    }
  ],
  "recommendations": [
    {
      "priority": <1-10>,
      "action": { "en": "<specific action>", "zh": "<具体行动>" },
      "rationale": { "en": "<why this helps>", "zh": "<原因>" },
      "element": "<Wood|Fire|Earth|Metal|Water|null>",
      "cost": "<free|low|medium|high>"
    }
  ],
  "bagua": {
    "activeAreas": ["<area names>"],
    "weakAreas": ["<area names>"],
    "missingAreas": ["<area names if room shape creates missing corners>"]
  }
}

Provide 2-5 positiveElements, 2-5 areasToImprove, and 3-7 recommendations ordered by priority (1=most urgent).`
}

function parseResponse(raw: string): AnalysisResult {
  // Try direct parse first
  try {
    return JSON.parse(raw) as AnalysisResult
  } catch {
    // Extract from markdown fences if Claude wrapped it
    const fenceMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/)
    if (fenceMatch) {
      return JSON.parse(fenceMatch[1].trim()) as AnalysisResult
    }
    // Extract the first {...} block
    const braceMatch = raw.match(/\{[\s\S]*\}/)
    if (braceMatch) {
      return JSON.parse(braceMatch[0]) as AnalysisResult
    }
    throw new Error('Could not parse Claude response as JSON')
  }
}

export async function analyzeFengShui(payload: AnalysisRequest): Promise<AnalysisResult> {
  const base64Data = stripDataUriPrefix(payload.image)
  const mediaType = detectMediaType(payload.image)

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2048,
    system: buildSystemPrompt(),
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: { type: 'base64', media_type: mediaType, data: base64Data },
          },
          {
            type: 'text',
            text: buildUserPrompt(payload),
          },
        ],
      },
    ],
  })

  const rawText = response.content[0].type === 'text' ? response.content[0].text : ''
  return parseResponse(rawText)
}
