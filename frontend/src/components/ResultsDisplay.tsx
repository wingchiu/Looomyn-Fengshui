import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AnalysisResult } from '../types'

interface Props {
  result: AnalysisResult
}

const ELEMENT_COLORS: Record<string, string> = {
  Wood:  'text-jade bg-jade/10 border-jade/30',
  Fire:  'text-cinnabar bg-cinnabar/10 border-cinnabar/30',
  Earth: 'text-gold bg-gold/10 border-gold/30',
  Metal: 'text-stone bg-stone/10 border-stone/30',
  Water: 'text-blue-600 bg-blue-50 border-blue-200',
}

const SEVERITY_COLORS: Record<string, string> = {
  low: 'text-stone border-stone/30',
  medium: 'text-gold border-gold/40',
  high: 'text-cinnabar border-cinnabar/40',
}

function ScoreGauge({ score }: { score: number }) {
  const radius = 40
  const circ = 2 * Math.PI * radius
  const offset = circ - (score / 100) * circ
  const color = score >= 70 ? '#4A7C6F' : score >= 45 ? '#C9A84C' : '#C0392B'

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width="100" height="100" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="#F0EDE8" strokeWidth="8" />
        <circle
          cx="50" cy="50" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 50 50)"
          style={{ transition: 'stroke-dashoffset 1s ease-out' }}
        />
        <text x="50" y="54" textAnchor="middle" fontSize="20" fontWeight="600" fill="#1A1A2E">{score}</text>
      </svg>
    </div>
  )
}

export default function ResultsDisplay({ result }: Props) {
  const { t, i18n } = useTranslation()
  const isZh = i18n.language.startsWith('zh')
  const lang = isZh ? 'zh' : 'en'
  const [openSections, setOpenSections] = useState({ positives: true, improvements: true, recs: true })

  function toggle(key: keyof typeof openSections) {
    setOpenSections(s => ({ ...s, [key]: !s[key] }))
  }

  async function handleShare() {
    const text = `${t('results.score')}: ${result.overallScore}/100\n${result.overallAssessment[lang]}`
    if (navigator.share) {
      await navigator.share({ title: t('app.name'), text })
    } else {
      await navigator.clipboard.writeText(text)
    }
  }

  const elementStyle = ELEMENT_COLORS[result.dominantElement] || 'text-ink bg-mist border-stone/30'

  return (
    <div className="flex flex-col gap-5">
      {/* Header summary card */}
      <div className="card flex flex-col items-center gap-3 text-center">
        <ScoreGauge score={result.overallScore} />
        <p className="text-xs text-stone uppercase tracking-wide">{t('results.score')}</p>

        <div className="flex gap-3 flex-wrap justify-center">
          <span className={`text-xs px-3 py-1 rounded-full border font-medium ${elementStyle}`}>
            {isZh ? result.dominantElementZH : result.dominantElement}
          </span>
          <span className="text-xs px-3 py-1 rounded-full border border-stone/30 text-stone">
            {isZh ? result.energyFlowZH : result.energyFlow}
          </span>
        </div>

        <p className="text-sm text-ink leading-relaxed text-left">
          {result.overallAssessment[lang]}
        </p>

        <button onClick={handleShare} className="btn-ghost text-xs w-full">
          {t('results.share')}
        </button>
      </div>

      {/* Positive elements */}
      <section>
        <button
          onClick={() => toggle('positives')}
          className="w-full flex justify-between items-center py-2 font-serif font-semibold text-ink"
        >
          <span>✅ {t('results.positives')}</span>
          <span className="text-stone text-sm">{openSections.positives ? '▲' : '▼'}</span>
        </button>
        {openSections.positives && (
          <div className="flex flex-col gap-2 mt-2">
            {result.positiveElements.map((el, i) => (
              <div key={i} className="card border-l-2 border-jade">
                <p className="font-medium text-sm text-ink">{el.title[lang]}</p>
                <p className="text-stone text-xs mt-1 leading-relaxed">{el.description[lang]}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <hr className="border-mist" />

      {/* Areas to improve */}
      <section>
        <button
          onClick={() => toggle('improvements')}
          className="w-full flex justify-between items-center py-2 font-serif font-semibold text-ink"
        >
          <span>⚠️ {t('results.improvements')}</span>
          <span className="text-stone text-sm">{openSections.improvements ? '▲' : '▼'}</span>
        </button>
        {openSections.improvements && (
          <div className="flex flex-col gap-2 mt-2">
            {result.areasToImprove.map((area, i) => (
              <div key={i} className={`card border-l-2 ${SEVERITY_COLORS[area.severity]}`}>
                <div className="flex justify-between items-start gap-2">
                  <p className="font-medium text-sm text-ink">{area.title[lang]}</p>
                  <span className="text-xs text-stone shrink-0">{t(`results.severity.${area.severity}`)}</span>
                </div>
                <p className="text-stone text-xs mt-1 leading-relaxed">{area.description[lang]}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <hr className="border-mist" />

      {/* Recommendations */}
      <section>
        <button
          onClick={() => toggle('recs')}
          className="w-full flex justify-between items-center py-2 font-serif font-semibold text-ink"
        >
          <span>🧭 {t('results.recommendations')}</span>
          <span className="text-stone text-sm">{openSections.recs ? '▲' : '▼'}</span>
        </button>
        {openSections.recs && (
          <div className="flex flex-col gap-3 mt-2">
            {[...result.recommendations]
              .sort((a, b) => a.priority - b.priority)
              .map((rec, i) => (
                <div key={i} className="card">
                  <div className="flex justify-between items-start gap-2 mb-1">
                    <p className="font-medium text-sm text-ink">{rec.action[lang]}</p>
                    <div className="flex gap-1 shrink-0">
                      {rec.element && (
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${ELEMENT_COLORS[rec.element] || ''}`}>
                          {rec.element}
                        </span>
                      )}
                      <span className="text-xs text-stone">{t(`results.cost.${rec.cost}`)}</span>
                    </div>
                  </div>
                  <p className="text-stone text-xs leading-relaxed">{rec.rationale[lang]}</p>
                </div>
              ))}
          </div>
        )}
      </section>
    </div>
  )
}
