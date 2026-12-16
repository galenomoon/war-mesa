import { findPlayerById, type RoomState } from '@war-mesa/core'
import { Skull } from 'lucide-react'
import { useState } from 'react'
import { ArmyChip } from '../../../components/army-chip'
import { PhaseTracker } from '../../../components/phase-tracker'
import { SyncStatusDot } from '../../../components/sync-status-dot'
import type { RoomSyncStatus } from '../../../hooks/use-room-sync'
import { EliminatePlayerDialog } from './eliminate-player-dialog'
import { PhaseActionButton } from './phase-action-button'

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
        <div className="flex flex-col gap-1">
          <p className="font-display text-2xl leading-none font-bold uppercase">
            {isMyTurn ? <span className="text-brass">Sua vez</span> : `Vez de ${currentPlayer.name}`}
            <span className="ml-2 text-sm font-medium text-ink-faint">rodada {state.round}</span>
          </p>
          <PhaseTracker state={state} className="text-[11px]" />
        </div>
        {isMyTurn && (
          <div className="flex gap-2">
            {state.turnPhase === 'attack' && (
              <button type="button" aria-label="Eliminei um jogador" onClick={() => setEliminating(true)} className="flex size-11 items-center justify-center rounded-xl bg-panel-raised">
                <Skull size={18} />
              </button>
            )}
            <PhaseActionButton roomCode={roomCode} state={state} playerId={playerId} />
          </div>
        )}
      </div>
      {eliminating && <EliminatePlayerDialog roomCode={roomCode} state={state} playerId={playerId} onClose={() => setEliminating(false)} />}
    </header>
  )
}
