import type { RoomState } from '@war-mesa/core'
import { ActionButton } from '../../../components/action-button'
import { ARMY_BACKGROUND_CLASSES } from '../../../constants/army-color-classes'
import { queueRoomEvent } from '../../../sync/queue-room-event'

type EliminatePlayerDialogProps = { roomCode: string; state: RoomState; playerId: string; onClose: () => void }

export function EliminatePlayerDialog({ roomCode, state, playerId, onClose }: EliminatePlayerDialogProps) {
  const opponents = state.players.filter((player) => player.id !== playerId && !player.eliminatedByPlayerId)

  async function handleEliminate(eliminatedPlayerId: string) {
    await queueRoomEvent(roomCode, { type: 'player-eliminated', playerId, eliminatedPlayerId })
    onClose()
  }

  return (
    <div role="dialog" aria-label="Eliminar jogador" className="fixed inset-0 z-20 flex items-end bg-black/60 md:items-center md:justify-center" onClick={onClose}>
      <div className="flex w-full flex-col gap-4 rounded-t-3xl bg-panel p-6 md:max-w-sm md:rounded-3xl" onClick={(event) => event.stopPropagation()}>
        <h2 className="font-display text-2xl font-bold uppercase">Quem você eliminou?</h2>
        <p className="text-sm text-ink-muted">Use quando tirar o último território de alguém. Quem tinha que destruir essa cor passa a ter outro objetivo.</p>
        {opponents.map((opponent) => (
          <button
            key={opponent.id}
            type="button"
            onClick={() => handleEliminate(opponent.id)}
            className={`min-h-12 rounded-xl px-4 text-left font-medium ${ARMY_BACKGROUND_CLASSES[opponent.color]}`}
          >
            {opponent.name}
          </button>
        ))}
        <ActionButton tone="quiet" onClick={onClose}>Cancelar</ActionButton>
      </div>
    </div>
  )
}
