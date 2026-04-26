import { useTranslation } from 'react-i18next'

export default function LanguageToggle() {
  const { i18n } = useTranslation()
  const isZh = i18n.language.startsWith('zh')

  function toggle() {
    i18n.changeLanguage(isZh ? 'en' : 'zh')
  }

  return (
    <button
      onClick={toggle}
      className="flex items-center gap-1 text-sm font-medium text-stone hover:text-ink transition-colors px-3 py-1.5 rounded-full border border-mist hover:border-stone"
      aria-label="Toggle language"
    >
      <span className={isZh ? 'text-stone' : 'text-ink font-semibold'}>EN</span>
      <span className="text-stone/50">·</span>
      <span className={isZh ? 'text-ink font-semibold' : 'text-stone'}>中文</span>
    </button>
  )
}
