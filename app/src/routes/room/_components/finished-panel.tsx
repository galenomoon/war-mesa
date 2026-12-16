import { describeObjective, findObjectiveById, findPlayerById, type RoomState } from '@war-mesa/core'
import { Trophy } from 'lucide-react'
import { Link } from 'react-router'
import { ARMY_TEXT_CLASSES } from '../../../constants/army-color-classes'

export function FinishedPanel({ state }: { state: RoomState }) {
  const winner = findPlayerById(state, state.winner!.playerId)!
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-6 p-6 text-center">
      <Trophy size={72} className="text-brass" />
      <h1 className={`font-display text-5xl font-bold uppercase ${ARMY_TEXT_CLASSES[winner.color]}`}>{winner.name} venceu!</h1>
      <p className="text-ink-muted">{describeObjective(findObjectiveById(state.winner!.objectiveId))}</p>
      <Link to="/" className="min-h-12 rounded-xl bg-panel-raised px-6 py-3 font-display text-lg font-bold uppercase">
        Nova partida
      </Link>
    </main>
  )
}
