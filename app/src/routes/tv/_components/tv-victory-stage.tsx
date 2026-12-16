import { describeObjective, findObjectiveById, findPlayerById, type FeedEntry, type RoomState } from '@war-mesa/core'
import { Trophy } from 'lucide-react'
import { ARMY_TEXT_CLASSES } from '../../../constants/army-color-classes'

type TvVictoryStageProps = { state: RoomState; entry: Extract<FeedEntry, { kind: 'victory' }> }

export function TvVictoryStage({ state, entry }: TvVictoryStageProps) {
  const winner = findPlayerById(state, entry.playerId)!
  return (
    <div className="animate-rise-in flex h-full flex-col items-center justify-center gap-[3vh] px-[4vw] text-center">
      <Trophy className="size-[10vw] text-brass" />
      <span className={`font-display text-[min(9vw,16.02vh)] leading-none font-bold uppercase ${ARMY_TEXT_CLASSES[winner.color]}`}>{winner.name} venceu!</span>
      <p className="max-w-[60vw] text-[min(2vw,3.56vh)]">Objetivo secreto: {describeObjective(findObjectiveById(entry.objectiveId))}</p>
    </div>
  )
}
