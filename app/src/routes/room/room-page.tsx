import { normalizeRoomCode } from '@war-mesa/core'
import { useParams } from 'react-router'
import { PHONE_SYNC_INTERVAL_MS } from '../../constants/sync-intervals'
import { useOwnObjectiveId } from '../../hooks/use-own-objective-id'
import { useRoomState } from '../../hooks/use-room-state'
import { useRoomSync } from '../../hooks/use-room-sync'
import { useSeat } from '../../hooks/use-seat'
import { AttackStep } from './_components/attack-step'
import { FinishedPanel } from './_components/finished-panel'
import { JoinRoomPanel } from './_components/join-room-panel'
import { LobbyPanel } from './_components/lobby-panel'
import { RegroupStep } from './_components/regroup-step'
import { ReinforceStep } from './_components/reinforce-step'
import { RejectionToast } from './_components/rejection-toast'
import { SetupPanel } from './_components/setup-panel'
import { TurnHeader } from './_components/turn-header'
import { WaitingScreen } from './_components/waiting-screen'
import { useVibrateWhenMyTurnStarts } from './_hooks/use-vibrate-when-my-turn-starts'

export function RoomPage() {
  const roomCode = normalizeRoomCode(useParams().roomCode ?? '')
  const syncStatus = useRoomSync(roomCode, PHONE_SYNC_INTERVAL_MS)
  const snapshot = useRoomState(roomCode)
  const seat = useSeat(roomCode)
  const objectiveId = useOwnObjectiveId(roomCode) ?? null
  const state = snapshot?.state
  const isMyTurn = Boolean(seat && state?.status === 'playing' && state.setupCompleted && state.currentPlayerId === seat.playerId)
  useVibrateWhenMyTurnStarts(isMyTurn)

  if (!snapshot || !state || seat === undefined) return null
  if (!seat) return <JoinRoomPanel roomCode={roomCode} state={state} />
  if (state.status === 'lobby') return <LobbyPanel roomCode={roomCode} state={state} seat={seat} />
  if (state.status === 'finished') return <FinishedPanel state={state} />
  if (!state.setupCompleted) return <SetupPanel roomCode={roomCode} state={state} playerId={seat.playerId} objectiveId={objectiveId} />

  const stepProps = { roomCode, state, playerId: seat.playerId }
  return (
    <div className="flex min-h-dvh flex-col">
      <TurnHeader
        roomCode={roomCode}
        state={state}
        playerId={seat.playerId}
        objectiveId={objectiveId}
        syncStatus={syncStatus}
        pendingCount={snapshot.pendingCount}
      />
      {!isMyTurn && <WaitingScreen state={state} />}
      {isMyTurn && state.turnPhase === 'reinforce' && <ReinforceStep key={`r${state.round}`} {...stepProps} />}
      {isMyTurn && state.turnPhase === 'attack' && <AttackStep key={`a${state.round}`} {...stepProps} />}
      {isMyTurn && (state.turnPhase === 'regroup' || state.turnPhase === 'finish') && <RegroupStep {...stepProps} />}
      <RejectionToast roomCode={roomCode} />
    </div>
  )
}
