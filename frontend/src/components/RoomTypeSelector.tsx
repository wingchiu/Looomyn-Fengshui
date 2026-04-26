import { useTranslation } from 'react-i18next'
import { RoomType } from '../types'

interface Props {
  value: RoomType | null
  onChange: (room: RoomType) => void
}

const ROOMS: { id: RoomType; icon: string }[] = [
  { id: 'bedroom', icon: '🛏️' },
  { id: 'living_room', icon: '🛋️' },
  { id: 'kitchen', icon: '🍳' },
  { id: 'office', icon: '💼' },
  { id: 'entrance', icon: '🚪' },
  { id: 'bathroom', icon: '🚿' },
]

export default function RoomTypeSelector({ value, onChange }: Props) {
  const { t } = useTranslation()

  return (
    <div className="grid grid-cols-3 gap-2 w-full max-w-xs">
      {ROOMS.map(r => (
        <button
          key={r.id}
          onClick={() => onChange(r.id)}
          className={`flex flex-col items-center gap-1 p-3 rounded-2xl border transition-all text-sm font-medium
            ${value === r.id
              ? 'border-gold bg-gold/10 text-ink'
              : 'border-stone/20 bg-mist text-stone hover:border-stone/50'
            }`}
        >
          <span className="text-xl">{r.icon}</span>
          <span className="text-xs leading-tight text-center">{t(`analyze.roomTypes.${r.id}`)}</span>
        </button>
      ))}
    </div>
  )
}
