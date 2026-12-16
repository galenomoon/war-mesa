import { findPlayerById, type RoomState } from '@war-mesa/core'
import { Flag } from 'lucide-react'
import { useState } from 'react'
import { ArmyChip } from '../../../components/army-chip'
import { PhaseTracker } from '../../../components/phase-tracker'
import { SyncStatusDot } from '../../../components/sync-status-dot'
import type { RoomSyncStatus } from '../../../hooks/use-room-sync'
import { ObjectiveSheet } from './objective-sheet'

type TurnHeaderProps = {
  roomCode: string
  state: RoomState
  playerId: string
  objectiveId: string | null
  syncStatus: RoomSyncStatus
  pendingCount: number
}

export function TurnHeader({ roomCode, state, playerId, objectiveId, syncStatus, pendingCount }: TurnHeaderProps) {
  const [showingObjective, setShowingObjective] = useState(false)
  const me = findPlayerById(state, playerId)!
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-ground/95 px-4 pt-[max(env(safe-area-inset-top),10px)] pb-2.5 backdrop-blur">
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <ArmyChip color={me.color} name={me.name} className="text-xs" />
          <span className="text-xs text-ink-faint">Rodada {state.round}</span>
          <SyncStatusDot status={syncStatus} pendingCount={pendingCount} />
        </div>
        <PhaseTracker state={state} className="text-[11px]" />
      </div>
      <button
        type="button"
        aria-label="Ver meu objetivo"
        onClick={() => setShowingObjective(true)}
        className="flex size-11 items-center justify-center rounded-xl bg-panel-raised text-brass"
      >
        <Flag size={20} />
      </button>
      {showingObjective && (
        <ObjectiveSheet roomCode={roomCode} state={state} playerId={playerId} objectiveId={objectiveId} onClose={() => setShowingObjective(false)} />
      )}
    </header>
  )
}
