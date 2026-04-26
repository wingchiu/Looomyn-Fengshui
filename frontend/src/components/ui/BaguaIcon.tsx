interface Props {
  size?: number
  className?: string
}

export default function BaguaIcon({ size = 32, className = '' }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Outer circle */}
      <circle cx="32" cy="32" r="30" stroke="currentColor" strokeWidth="1.5" fill="none" />
      {/* Inner circle */}
      <circle cx="32" cy="32" r="10" stroke="currentColor" strokeWidth="1.5" fill="none" />
      {/* Yin-Yang dividing line */}
      <path d="M32 2 A30 30 0 0 1 32 62" stroke="currentColor" strokeWidth="1" fill="none" />
      {/* 8 trigram lines — simplified as radial spokes */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
        const rad = (angle * Math.PI) / 180
        const x1 = 32 + 10 * Math.cos(rad)
        const y1 = 32 + 10 * Math.sin(rad)
        const x2 = 32 + 28 * Math.cos(rad)
        const y2 = 32 + 28 * Math.sin(rad)
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="currentColor"
            strokeWidth="1.5"
          />
        )
      })}
      {/* Trigram bars — 3 short bars per direction */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
        const rad = (angle * Math.PI) / 180
        const cx = 32 + 22 * Math.cos(rad)
        const cy = 32 + 22 * Math.sin(rad)
        const perpRad = rad + Math.PI / 2
        const barLen = 3.5
        return (
          <g key={`bars-${i}`}>
            {[-1, 0, 1].map((offset) => {
              const bx1 = cx + (offset * 2.5) * Math.cos(perpRad) - barLen * Math.cos(rad)
              const by1 = cy + (offset * 2.5) * Math.sin(perpRad) - barLen * Math.sin(rad)
              const bx2 = cx + (offset * 2.5) * Math.cos(perpRad) + barLen * Math.cos(rad)
              const by2 = cy + (offset * 2.5) * Math.sin(perpRad) + barLen * Math.sin(rad)
              return (
                <line
                  key={offset}
                  x1={bx1} y1={by1}
                  x2={bx2} y2={by2}
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
              )
            })}
          </g>
        )
      })}
    </svg>
  )
}
