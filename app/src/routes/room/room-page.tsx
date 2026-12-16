import { normalizeRoomCode } from '@war-mesa/core'
import { useState } from 'react'
import { useParams } from 'react-router'
import { PHONE_SYNC_INTERVAL_MS } from '../../constants/sync-intervals'
import { useOwnObjectiveId } from '../../hooks/use-own-objective-id'
import { useRoomState } from '../../hooks/use-room-state'
import { useRoomSync } from '../../hooks/use-room-sync'
import { useSeat } from '../../hooks/use-seat'
import { BattlePanel } from './_components/battle-panel'
import { FinishedPanel } from './_components/finished-panel'
import { GuideCard } from './_components/guide-card'
import { JoinRoomPanel } from './_components/join-room-panel'
import { LobbyPanel } from './_components/lobby-panel'
import { ObjectivePanel } from './_components/objective-panel'
import { PlayerHeader } from './_components/player-header'
import { PlayerTabBar } from './_components/player-tab-bar'
import { ReinforcementPanel } from './_components/reinforcement-panel'
import { RejectionToast } from './_components/rejection-toast'
import { SetupPanel } from './_components/setup-panel'
import type { PlayerTab } from './_constants/player-tabs'
import { pickTabForPhase } from './_utils/pick-tab-for-phase'

export function RoomPage() {
  const roomCode = normalizeRoomCode(useParams().roomCode ?? '')
  const syncStatus = useRoomSync(roomCode, PHONE_SYNC_INTERVAL_MS)
  const snapshot = useRoomState(roomCode)
  const seat = useSeat(roomCode)
  const objectiveId = useOwnObjectiveId(roomCode) ?? null
  const [activeTab, setActiveTab] = useState<PlayerTab>('reinforcements')
  const [followedPhaseKey, setFollowedPhaseKey] = useState<string | null>(null)

  const state = snapshot?.state
  const isMyTurn = Boolean(seat && state?.currentPlayerId === seat.playerId)
  const phaseKey = state ? `${state.currentPlayerId}:${state.round}:${state.turnPhase}` : null
  if (isMyTurn && state && phaseKey !== followedPhaseKey) {
    setFollowedPhaseKey(phaseKey)
    const phaseTab = pickTabForPhase(state.turnPhase)
    if (phaseTab) setActiveTab(phaseTab)
  }

  if (!snapshot || !state || seat === undefined) return null
  if (!seat) return <JoinRoomPanel roomCode={roomCode} state={state} />
  if (state.status === 'lobby') return <LobbyPanel roomCode={roomCode} state={state} seat={seat} />
  if (state.status === 'finished') return <FinishedPanel state={state} />
  if (!state.setupCompleted) return <SetupPanel roomCode={roomCode} state={state} playerId={seat.playerId} objectiveId={objectiveId} />

  const panelProps = { roomCode, state, playerId: seat.playerId, isMyTurn }
  return (
    <div className="min-h-dvh pb-24">
      <PlayerHeader roomCode={roomCode} state={state} playerId={seat.playerId} syncStatus={syncStatus} pendingCount={snapshot.pendingCount} />
      <main className="mx-auto flex max-w-md flex-col gap-5 p-4">
        <GuideCard state={state} isMyTurn={isMyTurn} />
        {activeTab === 'battle' && <BattlePanel {...panelProps} />}
        {activeTab === 'reinforcements' && <ReinforcementPanel {...panelProps} />}
        {activeTab === 'objective' && <ObjectivePanel roomCode={roomCode} state={state} playerId={seat.playerId} objectiveId={objectiveId} />}
      </main>
      <RejectionToast roomCode={roomCode} />
      <PlayerTabBar activeTab={activeTab} onSelectTab={setActiveTab} />
    </div>
  )
}
