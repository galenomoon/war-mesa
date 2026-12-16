import { normalizeRoomCode } from '@war-mesa/core'
import { useState } from 'react'
import { useParams } from 'react-router'
import { PHONE_SYNC_INTERVAL_MS } from '../../constants/sync-intervals'
import { useOwnObjectiveId } from '../../hooks/use-own-objective-id'
import { useRoomState } from '../../hooks/use-room-state'
import { useRoomSync } from '../../hooks/use-room-sync'
import { useSeat } from '../../hooks/use-seat'
import { BattlePanel } from './_components/battle-panel'
import { JoinRoomPanel } from './_components/join-room-panel'
import { LobbyPanel } from './_components/lobby-panel'
import { ObjectivePanel } from './_components/objective-panel'
import { PlayerHeader } from './_components/player-header'
import { PlayerTabBar } from './_components/player-tab-bar'
import { ReinforcementPanel } from './_components/reinforcement-panel'
import { RejectionToast } from './_components/rejection-toast'
import type { PlayerTab } from './_constants/player-tabs'

export function RoomPage() {
  const roomCode = normalizeRoomCode(useParams().roomCode ?? '')
  const syncStatus = useRoomSync(roomCode, PHONE_SYNC_INTERVAL_MS)
  const snapshot = useRoomState(roomCode)
  const seat = useSeat(roomCode)
  const objectiveId = useOwnObjectiveId(roomCode)
  const [activeTab, setActiveTab] = useState<PlayerTab>('battle')

  if (!snapshot || seat === undefined) return null
  const { state, pendingCount } = snapshot
  if (!seat) return <JoinRoomPanel roomCode={roomCode} state={state} />
  if (state.status === 'lobby') return <LobbyPanel roomCode={roomCode} state={state} seat={seat} />

  const isMyTurn = state.currentPlayerId === seat.playerId
  const panelProps = { roomCode, state, playerId: seat.playerId, isMyTurn }
  return (
    <div className="min-h-dvh pb-24">
      <PlayerHeader roomCode={roomCode} state={state} playerId={seat.playerId} syncStatus={syncStatus} pendingCount={pendingCount} />
      <main className="mx-auto max-w-md p-4">
        {activeTab === 'battle' && <BattlePanel {...panelProps} />}
        {activeTab === 'reinforcements' && <ReinforcementPanel {...panelProps} />}
        {activeTab === 'objective' && <ObjectivePanel state={state} playerId={seat.playerId} objectiveId={objectiveId ?? null} />}
      </main>
      <RejectionToast roomCode={roomCode} />
      <PlayerTabBar activeTab={activeTab} onSelectTab={setActiveTab} />
    </div>
  )
}
