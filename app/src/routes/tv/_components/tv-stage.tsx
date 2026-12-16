import type { RoomState } from '@war-mesa/core'
import { TvBattleStage } from './tv-battle-stage'
import { TvEliminationStage } from './tv-elimination-stage'
import { TvGuideStage } from './tv-guide-stage'
import { TvReinforcementStage } from './tv-reinforcement-stage'
import { TvVictoryStage } from './tv-victory-stage'

const GUIDE_STAGE_ENTRY_KINDS = ['turn', 'setup', 'attacks-finished']

export function isShowingGuideStage(state: RoomState) {
  const latestEntry = state.feed.at(-1)
  return !state.setupCompleted || !latestEntry || GUIDE_STAGE_ENTRY_KINDS.includes(latestEntry.kind)
}

export function TvStage({ state }: { state: RoomState }) {
  const latestEntry = state.feed.at(-1)
  if (!latestEntry || isShowingGuideStage(state)) return <TvGuideStage key={latestEntry?.eventId} state={state} />
  if (latestEntry.kind === 'battle') return <TvBattleStage key={latestEntry.eventId} state={state} entry={latestEntry} />
  if (latestEntry.kind === 'reinforcements') return <TvReinforcementStage key={latestEntry.eventId} state={state} entry={latestEntry} />
  if (latestEntry.kind === 'elimination') return <TvEliminationStage key={latestEntry.eventId} state={state} entry={latestEntry} />
  if (latestEntry.kind === 'victory') return <TvVictoryStage state={state} entry={latestEntry} />
  return null
}
