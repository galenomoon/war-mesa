import { findPlayerById, type RoomState } from '@war-mesa/core'
import { ARMY_TEXT_CLASSES } from '../../../constants/army-color-classes'
import { PHASE_ACTIVITY_LABELS } from '../../../constants/phase-labels'

export function WaitingScreen({ state }: { state: RoomState }) {
  const currentPlayer = findPlayerById(state, state.currentPlayerId)!
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
      <span className="text-xs tracking-[0.3em] text-ink-faint uppercase">Vez de</span>
      <span className={`font-display text-6xl leading-none font-bold uppercase ${ARMY_TEXT_CLASSES[currentPlayer.color]}`}>{currentPlayer.name}</span>
      <span className="font-display text-xl text-ink-muted uppercase">{PHASE_ACTIVITY_LABELS[state.turnPhase]}</span>
      <p className="mt-6 text-sm text-ink-faint">Acompanhe na TV. O celular vibra quando for a sua vez.</p>
    </main>
  )
}
