import { findPlayerById, type FeedEntry, type RoomState } from '@war-mesa/core'
import { ARMY_TEXT_CLASSES } from '../../../constants/army-color-classes'

type TvTurnStageProps = { state: RoomState; entry: Extract<FeedEntry, { kind: 'turn' | 'elimination' }> }

export function TvTurnStage({ state, entry }: TvTurnStageProps) {
  if (entry.kind === 'elimination') {
    const eliminator = findPlayerById(state, entry.playerId)!
    const eliminated = findPlayerById(state, entry.eliminatedPlayerId)!
    return (
      <div key={entry.eventId} className="animate-rise-in flex h-full flex-col items-center justify-center gap-[2vh] text-center">
        <span className={`font-display text-[7vw] leading-none font-bold uppercase line-through ${ARMY_TEXT_CLASSES[eliminated.color]}`}>{eliminated.name}</span>
        <span className="font-display text-[3vw] text-ink-muted uppercase">eliminado por {eliminator.name}</span>
      </div>
    )
  }
  const player = findPlayerById(state, entry.playerId)!
  return (
    <div key={entry.eventId} className="animate-rise-in flex h-full flex-col items-center justify-center gap-[2vh] text-center">
      <span className="font-display text-[2.6vw] tracking-[0.3em] text-ink-muted uppercase">Rodada {entry.round}</span>
      <span className={`font-display text-[10vw] leading-none font-bold uppercase ${ARMY_TEXT_CLASSES[player.color]}`}>{player.name}</span>
      <span className="font-display text-[2.6vw] text-ink-muted uppercase">é a sua vez</span>
    </div>
  )
}
