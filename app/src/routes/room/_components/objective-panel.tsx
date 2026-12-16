import { describeObjective, findObjectiveById, findPlayerById, resolveEffectiveObjective, type RoomState } from '@war-mesa/core'
import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { ActionButton } from '../../../components/action-button'

type ObjectivePanelProps = { state: RoomState; playerId: string; objectiveId: string | null }

export function ObjectivePanel({ state, playerId, objectiveId }: ObjectivePanelProps) {
  const [revealed, setRevealed] = useState(false)
  if (!objectiveId) return <p className="text-ink-muted">Buscando seu objetivo… ele chega assim que o celular conectar.</p>
  const ownColor = findPlayerById(state, playerId)!.color
  const eliminations = state.players.flatMap((player) => {
    const eliminator = findPlayerById(state, player.eliminatedByPlayerId)
    return eliminator ? [{ eliminatedColor: player.color, eliminatedByColor: eliminator.color }] : []
  })
  const { objective, replacedBecause } = resolveEffectiveObjective(findObjectiveById(objectiveId), {
    ownColor,
    colorsInGame: state.players.map((player) => player.color),
    eliminations,
  })

  return (
    <section className="flex flex-col gap-4">
      <div className="relative flex min-h-56 flex-col justify-center gap-3 overflow-hidden rounded-2xl border-2 border-brass/60 bg-panel p-6">
        <span className="text-xs font-medium tracking-[0.3em] text-brass uppercase">Objetivo secreto</span>
        {revealed ? (
          <>
            <p className="font-display text-3xl leading-tight font-bold">{describeObjective(objective)}</p>
            {replacedBecause && (
              <p className="text-sm text-ink-muted">
                Sua carta era “{describeObjective(findObjectiveById(objectiveId))}”, mas {replacedBecause.charAt(0).toLowerCase() + replacedBecause.slice(1)} Pela regra, o objetivo passa a ser este.
              </p>
            )}
          </>
        ) : (
          <p className="font-display text-3xl font-bold text-ink-faint">• • • • • •</p>
        )}
      </div>
      <ActionButton tone="quiet" onClick={() => setRevealed((current) => !current)}>
        {revealed ? <EyeOff size={20} /> : <Eye size={20} />}
        {revealed ? 'Esconder' : 'Ver (sem ninguém olhando)'}
      </ActionButton>
    </section>
  )
}
