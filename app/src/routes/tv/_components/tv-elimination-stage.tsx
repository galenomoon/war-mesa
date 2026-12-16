import { findPlayerById, type FeedEntry, type RoomState } from '@war-mesa/core'
import { ARMY_TEXT_CLASSES } from '../../../constants/army-color-classes'

type TvEliminationStageProps = { state: RoomState; entry: Extract<FeedEntry, { kind: 'elimination' }> }

export function TvEliminationStage({ state, entry }: TvEliminationStageProps) {
  const eliminator = findPlayerById(state, entry.playerId)!
  const eliminated = findPlayerById(state, entry.eliminatedPlayerId)!
  return (
    <div className="animate-rise-in flex h-full flex-col items-center justify-center gap-[2vh] px-[4vw] text-center">
      <span className={`font-display text-[min(7vw,12.46vh)] leading-none font-bold uppercase line-through ${ARMY_TEXT_CLASSES[eliminated.color]}`}>{eliminated.name}</span>
      <span className="font-display text-[min(3vw,5.34vh)] text-ink-muted uppercase">eliminado por {eliminator.name}</span>
      {!eliminated.isNeutral && (
        <p className="text-[min(1.6vw,2.85vh)] text-ink-muted">
          {eliminator.name} fica com as cartas de território de {eliminated.name}. Quem tinha que destruir essa cor ganha um novo objetivo no celular.
        </p>
      )}
    </div>
  )
}
