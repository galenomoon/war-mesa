import { calculateNextCardTradeArmies, normalizeRoomCode } from '@war-mesa/core'
import { useParams } from 'react-router'
import { FullscreenButton } from '../../components/fullscreen-button'
import { SyncStatusDot } from '../../components/sync-status-dot'
import { TV_SYNC_INTERVAL_MS } from '../../constants/sync-intervals'
import { useRoomState } from '../../hooks/use-room-state'
import { useRoomSync } from '../../hooks/use-room-sync'
import { useScreenWakeLock } from '../../hooks/use-screen-wake-lock'
import { TvFeedColumn } from './_components/tv-feed-column'
import { TvLobby } from './_components/tv-lobby'
import { TvPlayersColumn } from './_components/tv-players-column'
import { TvStage } from './_components/tv-stage'
import { TvTurnStrip } from './_components/tv-turn-strip'

export function TvPage() {
  useScreenWakeLock()
  const roomCode = normalizeRoomCode(useParams().roomCode ?? '')
  const syncStatus = useRoomSync(roomCode, TV_SYNC_INTERVAL_MS)
  const snapshot = useRoomState(roomCode)
  if (!snapshot) return null
  const { state } = snapshot
  if (state.status === 'lobby') {
    return (
      <>
        <TvLobby roomCode={roomCode} state={state} />
        <FullscreenButton />
      </>
    )
  }

  return (
    <div className="grid h-dvh grid-cols-[14vw_1fr_18vw] grid-rows-[1fr_auto] gap-[2vw] overflow-hidden p-[2vw]">
      <aside className="flex flex-col gap-[2vh]">
        <span className="font-display text-[min(1.4vw,2.49vh)] tracking-[0.3em] text-ink-faint uppercase">{state.setupCompleted ? `Rodada ${state.round}` : 'Jogadores'}</span>
        <TvPlayersColumn state={state} />
      </aside>
      <div className="flex min-h-0 flex-col gap-[1.5vh]">
        {state.setupCompleted && state.status === 'playing' && <TvTurnStrip state={state} />}
        <main className="min-h-0 flex-1 overflow-y-auto rounded-3xl bg-panel">
          <TvStage state={state} />
        </main>
      </div>
      <aside className="flex flex-col gap-[2vh] overflow-hidden">
        <span className="font-display text-[min(1.1vw,1.96vh)] tracking-[0.3em] text-ink-faint uppercase">Histórico</span>
        <TvFeedColumn state={state} />
      </aside>
      <footer className="col-span-3 flex items-center justify-between text-[min(1.4vw,2.49vh)]">
        <span>
          Próxima troca de cartas vale <strong className="font-display text-[min(2vw,3.56vh)] text-brass">{calculateNextCardTradeArmies(state)}</strong>
        </span>
        <span className="flex items-center gap-[1.5vw]">
          <SyncStatusDot status={syncStatus} pendingCount={0} />
          <span className="font-display tracking-[0.2em] text-ink-faint">SALA {roomCode}</span>
        </span>
      </footer>
      <FullscreenButton />
    </div>
  )
}
