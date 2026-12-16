import { FIRST_ROUND, type RoomState, type TurnPhase } from '@war-mesa/core'

const REGULAR_PHASES: { phase: TurnPhase; label: string }[] = [
  { phase: 'reinforce', label: 'Reforçar' },
  { phase: 'attack', label: 'Atacar' },
  { phase: 'regroup', label: 'Remanejar' },
]

const FIRST_ROUND_PHASES: { phase: TurnPhase; label: string }[] = [
  { phase: 'reinforce', label: 'Reforçar' },
  { phase: 'finish', label: 'Passar a vez' },
]

type PhaseTrackerProps = { state: RoomState; className?: string }

export function PhaseTracker({ state, className = 'text-xs' }: PhaseTrackerProps) {
  const phases = state.round === FIRST_ROUND ? FIRST_ROUND_PHASES : REGULAR_PHASES
  const currentIndex = phases.findIndex((item) => item.phase === state.turnPhase)
  return (
    <ol className={`flex items-center gap-1 font-display font-bold tracking-wide uppercase ${className}`}>
      {phases.map((item, index) => (
        <li key={item.phase} className="flex items-center gap-1">
          {index > 0 && <span className="text-ink-faint">›</span>}
          <span
            className={`rounded-md px-[0.5em] py-[0.15em] ${index === currentIndex ? 'bg-brass text-on-brass' : index < currentIndex ? 'text-ink-muted line-through' : 'text-ink-faint'}`}
          >
            {item.label}
          </span>
        </li>
      ))}
    </ol>
  )
}
