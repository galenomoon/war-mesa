import type { RoomState } from '@war-mesa/core'
import { TvBattleStage } from './tv-battle-stage'
import { TvReinforcementStage } from './tv-reinforcement-stage'
import { TvTurnStage } from './tv-turn-stage'

export function TvStage({ state }: { state: RoomState }) {
  const latestEntry = state.feed.at(-1)
  if (!latestEntry) return null
  if (latestEntry.kind === 'battle') return <TvBattleStage key={latestEntry.eventId} state={state} entry={latestEntry} />
  if (latestEntry.kind === 'reinforcements') return <TvReinforcementStage state={state} entry={latestEntry} />
  return <TvTurnStage state={state} entry={latestEntry} />
}
