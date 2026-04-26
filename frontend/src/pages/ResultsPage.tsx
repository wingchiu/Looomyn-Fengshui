import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import ResultsDisplay from '../components/ResultsDisplay'
import { AnalysisResult } from '../types'

interface LocationState {
  result: AnalysisResult
  imageBase64: string
}

export default function ResultsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as LocationState | null

  if (!state?.result) {
    return (
      <div className="max-w-sm mx-auto px-4 py-12 text-center">
        <p className="text-stone mb-4">{t('error.generic')}</p>
        <button onClick={() => navigate('/analyze')} className="btn-primary">
          {t('results.analyzeAnother')}
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-sm mx-auto px-4 py-8 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-2xl text-ink">{t('results.title')}</h1>
        {state.imageBase64 && (
          <div className="w-14 h-14 rounded-xl overflow-hidden bg-mist shrink-0">
            <img src={state.imageBase64} alt="Room" className="w-full h-full object-cover" />
          </div>
        )}
      </div>

      <ResultsDisplay result={state.result} />

      <button
        onClick={() => navigate('/analyze')}
        className="btn-ghost w-full"
      >
        {t('results.analyzeAnother')}
      </button>
    </div>
  )
}
