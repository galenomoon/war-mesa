import { DieFace } from './die-face'

type DuelDieSlotProps = {
  side: 'attack' | 'defense'
  value: number
  present: boolean
  outcome: 'pending' | 'won' | 'lost' | 'unpaired'
  landed: boolean
  rollMs: number
  delayMs: number
  sizeClass: string
}

export function DuelDieSlot({ side, value, present, outcome, landed, rollMs, delayMs, sizeClass }: DuelDieSlotProps) {
  if (!present) return <div className={sizeClass} />
  const rollClass = side === 'attack' ? 'animate-roll-in-left' : 'animate-roll-in-right'
  const settledClass = outcome === 'won' ? 'animate-duel-hit drop-shadow-[0_0_18px_rgba(242,177,52,0.65)]' : ''
  return (
    <div className="relative">
      <div className={landed ? settledClass : rollClass} style={{ animationDelay: landed ? '0ms' : `${delayMs}ms`, ['--roll-duration' as string]: `${rollMs}ms` }}>
        <DieFace value={value} side={side} lost={outcome === 'lost' || (landed && outcome === 'unpaired')} className={`${sizeClass} drop-shadow-xl`} />
      </div>
      {outcome === 'lost' && (
        <span className="animate-loss-pop absolute -top-[25%] left-1/2 -translate-x-1/2 rounded-full bg-alert px-[0.6em] font-display text-[0.9em] font-bold text-white">
          −1
        </span>
      )}
    </div>
  )
}
