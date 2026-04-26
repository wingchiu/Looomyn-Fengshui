import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import LanguageToggle from '../ui/LanguageToggle'
import BaguaIcon from '../ui/BaguaIcon'

export default function Header() {
  const { t } = useTranslation()

  return (
    <header className="sticky top-0 z-50 bg-cream/90 backdrop-blur-sm border-b border-mist">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-serif font-semibold text-ink">
          <BaguaIcon size={22} className="text-gold" />
          <span className="text-base">{t('app.name')}</span>
        </Link>
        <LanguageToggle />
      </div>
    </header>
  )
}
