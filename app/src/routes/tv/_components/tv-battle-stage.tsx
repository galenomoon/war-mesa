import { findPlayerById, type FeedEntry, type RoomState } from '@war-mesa/core'
import { BattleSequence } from '../../../components/battle-sequence'

type TvBattleStageProps = { state: RoomState; entry: Extract<FeedEntry, { kind: 'battle' }> }

export function TvBattleStage({ state, entry }: TvBattleStageProps) {
  return (
    <div className="flex min-h-full items-center justify-center p-[2vw]">
      <BattleSequence
        outcome={entry.outcome}
        attacker={findPlayerById(state, entry.attackerPlayerId)!}
        defender={findPlayerById(state, entry.defenderPlayerId)!}
        size="tv"
      />
    </div>
  )
}
