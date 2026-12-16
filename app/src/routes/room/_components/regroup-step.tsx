import type { RoomState } from '@war-mesa/core'
import { ArrowLeftRight, Layers } from 'lucide-react'
import { ActionButton } from '../../../components/action-button'
import { queueRoomEvent } from '../../../sync/queue-room-event'
import { vibrateBriefly } from '../../../utils/vibrate-briefly'
import { StepShell } from './step-shell'

type RegroupStepProps = { roomCode: string; state: RoomState; playerId: string }

export function RegroupStep({ roomCode, state, playerId }: RegroupStepProps) {
  const firstRound = state.turnPhase === 'finish'

  async function handleEndTurn() {
    vibrateBriefly()
    await queueRoomEvent(roomCode, { type: 'turn-ended', playerId })
  }

  return (
    <StepShell
      title={firstRound ? 'Posicione os exércitos' : 'Remanejar'}
      hint={firstRound ? '1ª rodada: ninguém ataca' : null}
      footer={<ActionButton className="min-h-16 text-2xl" onClick={handleEndTurn}>{firstRound ? 'Terminei de posicionar' : 'Terminei de remanejar'}</ActionButton>}
    >
      {!firstRound && (
        <div className="flex items-center gap-4 rounded-2xl bg-panel p-5">
          <ArrowLeftRight size={36} className="shrink-0 text-ink-muted" />
          <p className="text-lg">Mova exércitos entre seus territórios vizinhos. Deixe 1 em cada. Cada exército só se move 1 vez por rodada.</p>
        </div>
      )}
      {state.conqueredThisTurn && (
        <div className="animate-rise-in flex items-center gap-4 rounded-2xl bg-brass p-5 text-on-brass">
          <Layers size={40} className="shrink-0" />
          <p className="font-display text-2xl leading-tight font-bold uppercase">Pegue 1 carta do monte</p>
        </div>
      )}
    </StepShell>
  )
}
