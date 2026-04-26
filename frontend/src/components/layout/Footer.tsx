import { useTranslation } from 'react-i18next'

export default function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="border-t border-mist py-6 text-center">
      <p className="text-stone text-sm font-serif">
        {t('app.name')} · {t('app.tagline')}
      </p>
    </footer>
  )
}
