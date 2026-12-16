import { describeObjective, findObjectiveById, findPlayerById, listHumanPlayers, resolveEffectiveObjective, type RoomState } from '@war-mesa/core'
import { Eye, EyeOff, Trophy } from 'lucide-react'
import { useState } from 'react'
import { ActionButton } from '../../../components/action-button'
import { queueRoomEvent } from '../../../sync/queue-room-event'

type ObjectivePanelProps = { roomCode: string; state: RoomState; playerId: string; objectiveId: string | null }

export function ObjectivePanel({ roomCode, state, playerId, objectiveId }: ObjectivePanelProps) {
  const [revealed, setRevealed] = useState(false)
  const [confirmingVictory, setConfirmingVictory] = useState(false)
  if (!objectiveId) return <p className="text-ink-muted">Buscando seu objetivo… ele chega assim que o celular conectar.</p>
  const me = findPlayerById(state, playerId)!
  const eliminations = state.players.flatMap((player) => {
    const eliminator = findPlayerById(state, player.eliminatedByPlayerId)
    return eliminator ? [{ eliminatedColor: player.color, eliminatedByColor: eliminator.color }] : []
  })
  const { objective, replacedBecause } = resolveEffectiveObjective(findObjectiveById(objectiveId), {
    ownColor: me.color,
    colorsInGame: listHumanPlayers(state).map((player) => player.color),
    eliminations,
  })
  const canDeclareVictory = state.setupCompleted && state.status === 'playing' && !me.eliminatedByPlayerId

  return (
    <section className="flex flex-col gap-4">
      <div className="relative flex min-h-48 flex-col justify-center gap-3 overflow-hidden rounded-2xl border-2 border-brass/60 bg-panel p-6">
        <span className="text-xs font-medium tracking-[0.3em] text-brass uppercase">Objetivo secreto</span>
        {revealed ? (
          <>
            <p className="font-display text-3xl leading-tight font-bold">{describeObjective(objective)}</p>
            {replacedBecause && (
              <p className="text-sm text-ink-muted">
                Sua carta era “{describeObjective(findObjectiveById(objectiveId))}”. {replacedBecause} Pela regra, o objetivo passa a ser este.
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
      {canDeclareVictory && !confirmingVictory && (
        <button type="button" onClick={() => setConfirmingVictory(true)} className="min-h-11 text-sm text-ink-muted underline underline-offset-4">
          Completei meu objetivo
        </button>
      )}
      {confirmingVictory && (
        <div className="flex flex-col gap-3 rounded-2xl bg-panel p-4">
          <p className="text-sm">Confira no tabuleiro antes: a TV vai mostrar seu objetivo para todos e a partida termina.</p>
          <div className="grid grid-cols-2 gap-3">
            <ActionButton tone="quiet" onClick={() => setConfirmingVictory(false)}>Ainda não</ActionButton>
            <ActionButton onClick={() => queueRoomEvent(roomCode, { type: 'game-won', playerId, objectiveId })}>
              <Trophy size={18} /> Venci
            </ActionButton>
          </div>
        </div>
      )}
    </section>
  )
}
