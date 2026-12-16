const PIP_POSITIONS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[26, 26], [50, 50], [74, 74]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]],
  6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
}

type DieFaceProps = {
  value: number
  side: 'attack' | 'defense'
  className?: string
  lost?: boolean
}

export function DieFace({ value, side, className = 'size-12', lost = false }: DieFaceProps) {
  const fillClass = side === 'attack' ? 'fill-attack-die' : 'fill-defense-die'
  const pipClass = side === 'attack' ? 'fill-pip-attack' : 'fill-pip-defense'
  return (
    <svg viewBox="0 0 100 100" role="img" aria-label={`Dado ${value}`} className={`${className} transition-opacity ${lost ? 'opacity-35' : ''}`}>
      <rect x="4" y="4" width="92" height="92" rx="20" className={fillClass} />
      {PIP_POSITIONS[value].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="9" className={pipClass} />
      ))}
    </svg>
  )
}
