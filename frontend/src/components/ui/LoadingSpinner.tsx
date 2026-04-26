import BaguaIcon from './BaguaIcon'

interface Props {
  label?: string
}

export default function LoadingSpinner({ label }: Props) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="animate-spin-slow text-gold">
        <BaguaIcon size={48} />
      </div>
      {label && <p className="text-stone text-sm font-serif">{label}</p>}
    </div>
  )
}
