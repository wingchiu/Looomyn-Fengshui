import { Router, Request, Response } from 'express'
import { z } from 'zod'
import { analyzeFengShui } from '../services/claudeService.js'
import { validateImage } from '../utils/imageValidator.js'
import { rateLimiter } from '../middleware/rateLimiter.js'

export const analyzeRouter = Router()

const AnalysisSchema = z.object({
  image: z.string().min(1),
  masterHeading: z.number().min(0).max(359),
  roomHeading: z.number().min(0).max(359),
  roomType: z.enum(['bedroom', 'living_room', 'kitchen', 'office', 'entrance', 'bathroom']),
})

analyzeRouter.post('/analyze', rateLimiter, async (req: Request, res: Response) => {
  const parsed = AnalysisSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      error: parsed.error.errors.map(e => e.message).join(', '),
    })
  }

  const { image, masterHeading, roomHeading, roomType } = parsed.data
  const imageCheck = validateImage(image)
  if (!imageCheck.valid) {
    return res.status(400).json({ success: false, error: imageCheck.error })
  }

  try {
    const result = await analyzeFengShui({ image, masterHeading, roomHeading, roomType })
    res.json({ success: true, data: result })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Analysis failed'
    res.status(500).json({ success: false, error: message })
  }
})
