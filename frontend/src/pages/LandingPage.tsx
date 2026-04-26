import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import BaguaIcon from '../components/ui/BaguaIcon'
import { getMasterCompass } from '../utils/compass'

export default function LandingPage() {
  const { t } = useTranslation()
  const hasMaster = !!getMasterCompass()

  return (
    <div className="max-w-2xl mx-auto px-4">
      {/* Hero */}
      <section className="relative flex flex-col items-center text-center py-16 gap-6">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-5">
          <BaguaIcon size={320} className="text-ink" />
        </div>
        <div className="relative">
          <p className="text-stone text-sm tracking-widest uppercase font-sans mb-3">
            {t('app.tagline')}
          </p>
          <h1 className="font-serif text-4xl text-ink leading-tight mb-4">
            {t('landing.hero')}
          </h1>
          <p className="text-stone text-base max-w-sm mx-auto leading-relaxed">
            {t('landing.heroSub')}
          </p>
        </div>

        <div className="relative flex flex-col sm:flex-row gap-3 mt-2">
          {hasMaster ? (
            <Link to="/analyze" className="btn-primary">
              {t('landing.cta')}
            </Link>
          ) : (
            <>
              <Link to="/setup" className="btn-primary">
                {t('landing.setupFirst')}
              </Link>
              <Link to="/analyze" className="btn-ghost text-sm">
                {t('landing.cta')} →
              </Link>
            </>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="pb-16 grid gap-4">
        <hr className="border-mist" />
        {[
          { title: t('landing.feature1Title'), desc: t('landing.feature1Desc'), icon: '📸' },
          { title: t('landing.feature2Title'), desc: t('landing.feature2Desc'), icon: '🧠' },
          { title: t('landing.feature3Title'), desc: t('landing.feature3Desc'), icon: '✨' },
        ].map((f) => (
          <div key={f.title} className="flex gap-4 py-4">
            <span className="text-2xl mt-0.5">{f.icon}</span>
            <div>
              <h3 className="font-serif font-semibold text-ink mb-1">{f.title}</h3>
              <p className="text-stone text-sm leading-relaxed">{f.desc}</p>
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}
