import { calculateNextCardTradeArmies, normalizeRoomCode } from '@war-mesa/core'
import { useParams } from 'react-router'
import { SyncStatusDot } from '../../components/sync-status-dot'
import { TV_SYNC_INTERVAL_MS } from '../../constants/sync-intervals'
import { useRoomState } from '../../hooks/use-room-state'
import { useRoomSync } from '../../hooks/use-room-sync'
import { TvFeedColumn } from './_components/tv-feed-column'
import { TvLobby } from './_components/tv-lobby'
import { TvPlayersColumn } from './_components/tv-players-column'
import { TvStage } from './_components/tv-stage'

export function TvPage() {
  const roomCode = normalizeRoomCode(useParams().roomCode ?? '')
  const syncStatus = useRoomSync(roomCode, TV_SYNC_INTERVAL_MS)
  const snapshot = useRoomState(roomCode)
  if (!snapshot) return null
  const { state } = snapshot
  if (state.status === 'lobby') return <TvLobby roomCode={roomCode} state={state} />

  return (
    <div className="grid h-dvh grid-cols-[16vw_1fr_22vw] grid-rows-[1fr_auto] gap-[2vw] overflow-hidden p-[2vw]">
      <aside className="flex flex-col gap-[2vh]">
        <span className="font-display text-[1.4vw] tracking-[0.3em] text-ink-faint uppercase">Ordem · rodada {state.round}</span>
        <TvPlayersColumn state={state} />
      </aside>
      <main className="overflow-hidden rounded-3xl bg-panel">
        <TvStage state={state} />
      </main>
      <aside className="flex flex-col gap-[2vh] overflow-hidden">
        <span className="font-display text-[1.4vw] tracking-[0.3em] text-ink-faint uppercase">Histórico</span>
        <TvFeedColumn state={state} />
      </aside>
      <footer className="col-span-3 flex items-center justify-between text-[1.4vw]">
        <span>
          Próxima troca de cartas vale <strong className="font-display text-[2vw] text-brass">{calculateNextCardTradeArmies(state)}</strong>
        </span>
        <span className="flex items-center gap-[1.5vw]">
          <SyncStatusDot status={syncStatus} pendingCount={0} />
          <span className="font-display tracking-[0.2em] text-ink-faint">SALA {roomCode}</span>
        </span>
      </footer>
    </div>
  )
}
