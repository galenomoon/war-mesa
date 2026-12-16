import { FIRST_ROUND, findPlayerById, type RoomState, type TurnPhase } from '@war-mesa/core'
import { ARMY_BACKGROUND_CLASSES } from '../../../constants/army-color-classes'

const REGULAR_STEPS: { phase: TurnPhase; label: string }[] = [
  { phase: 'reinforce', label: 'Reforçar' },
  { phase: 'attack', label: 'Atacar' },
  { phase: 'regroup', label: 'Remanejar' },
]

const FIRST_ROUND_STEPS: { phase: TurnPhase; label: string }[] = [
  { phase: 'reinforce', label: 'Reforçar' },
  { phase: 'finish', label: 'Passar a vez' },
]

export function TvTurnStrip({ state }: { state: RoomState }) {
  const currentPlayer = findPlayerById(state, state.currentPlayerId)!
  const steps = state.round === FIRST_ROUND ? FIRST_ROUND_STEPS : REGULAR_STEPS
  const currentIndex = steps.findIndex((step) => step.phase === state.turnPhase)
  return (
    <div className="flex items-stretch gap-[1vw]">
      <div className={`flex items-center rounded-2xl px-[2vw] font-display text-[min(3vw,5.3vh)] font-bold uppercase ${ARMY_BACKGROUND_CLASSES[currentPlayer.color]}`}>
        {currentPlayer.name}
      </div>
      <ol className="grid flex-1 gap-[0.6vw]" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((step, index) => {
          const done = index < currentIndex
          const active = index === currentIndex
          return (
            <li
              key={step.phase}
              className={`flex items-center justify-center gap-[0.6vw] rounded-2xl py-[1.4vh] font-display text-[min(2.2vw,3.9vh)] font-bold uppercase transition ${active ? 'animate-pulse-ring bg-brass text-on-brass' : done ? 'bg-panel text-ink-faint line-through' : 'bg-panel text-ink-muted'}`}
            >
              <span className="opacity-60">{index + 1}</span>
              {step.label}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
