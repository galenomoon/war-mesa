import { findPlayerById, type RoomState } from '@war-mesa/core'
import { Skull } from 'lucide-react'
import { useState } from 'react'
import { ArmyChip } from '../../../components/army-chip'
import { SyncStatusDot } from '../../../components/sync-status-dot'
import type { RoomSyncStatus } from '../../../hooks/use-room-sync'
import { queueRoomEvent } from '../../../sync/queue-room-event'
import { vibrateBriefly } from '../../../utils/vibrate-briefly'
import { EliminatePlayerDialog } from './eliminate-player-dialog'

type PlayerHeaderProps = {
  roomCode: string
  state: RoomState
  playerId: string
  syncStatus: RoomSyncStatus
  pendingCount: number
}

export function PlayerHeader({ roomCode, state, playerId, syncStatus, pendingCount }: PlayerHeaderProps) {
  const [eliminating, setEliminating] = useState(false)
  const me = findPlayerById(state, playerId)!
  const currentPlayer = findPlayerById(state, state.currentPlayerId)!
  const isMyTurn = currentPlayer.id === playerId

  async function handleEndTurn() {
    vibrateBriefly()
    await queueRoomEvent(roomCode, { type: 'turn-ended', playerId })
  }

  return (
    <header className="sticky top-0 z-10 flex flex-col gap-3 border-b border-line bg-ground/95 px-4 pt-[max(env(safe-area-inset-top),12px)] pb-3 backdrop-blur">
      <div className="flex items-center justify-between">
        <ArmyChip color={me.color} name={me.name} />
        <div className="flex items-center gap-3">
          <SyncStatusDot status={syncStatus} pendingCount={pendingCount} />
          <span className="font-display text-sm tracking-widest text-ink-faint">{roomCode}</span>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-2xl font-bold uppercase">
          {isMyTurn ? <span className="text-brass">Sua vez</span> : `Vez de ${currentPlayer.name}`}
          <span className="ml-2 text-sm font-medium text-ink-faint">rodada {state.round}</span>
        </p>
        {isMyTurn && (
          <div className="flex gap-2">
            <button type="button" aria-label="Eliminei um jogador" onClick={() => setEliminating(true)} className="flex size-11 items-center justify-center rounded-xl bg-panel-raised">
              <Skull size={18} />
            </button>
            <button type="button" onClick={handleEndTurn} className="animate-pulse-ring min-h-11 rounded-xl bg-brass px-4 font-display font-bold text-on-brass uppercase">
              Passar a vez
            </button>
          </div>
        )}
      </div>
      {eliminating && <EliminatePlayerDialog roomCode={roomCode} state={state} playerId={playerId} onClose={() => setEliminating(false)} />}
    </header>
  )
}
