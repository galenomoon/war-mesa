import type { RoomState } from '@war-mesa/core'
import { queueRoomEvent } from '../../../sync/queue-room-event'
import { vibrateBriefly } from '../../../utils/vibrate-briefly'

type PhaseActionButtonProps = { roomCode: string; state: RoomState; playerId: string }

export function PhaseActionButton({ roomCode, state, playerId }: PhaseActionButtonProps) {
  if (state.turnPhase === 'reinforce') return null
  const finishingAttacks = state.turnPhase === 'attack'

  async function handlePhaseAction() {
    vibrateBriefly()
    await queueRoomEvent(roomCode, finishingAttacks ? { type: 'attacks-finished', playerId } : { type: 'turn-ended', playerId })
  }

  return (
    <button
      type="button"
      onClick={handlePhaseAction}
      className={`min-h-11 rounded-xl px-4 font-display font-bold uppercase ${finishingAttacks ? 'bg-panel-raised text-ink' : 'animate-pulse-ring bg-brass text-on-brass'}`}
    >
      {finishingAttacks ? 'Terminar ataques' : 'Passar a vez'}
    </button>
  )
}
