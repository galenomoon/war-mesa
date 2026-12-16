import type { RoomState } from '@war-mesa/core'
import { ARMY_BACKGROUND_CLASSES } from '../../../constants/army-color-classes'

export function TvPlayersColumn({ state }: { state: RoomState }) {
  const orderedPlayers = state.turnOrder.map((playerId) => state.players.find((player) => player.id === playerId)!)
  return (
    <ol className="flex flex-col gap-[1.2vh]">
      {orderedPlayers.map((player) => {
        const isCurrent = player.id === state.currentPlayerId
        return (
          <li
            key={player.id}
            className={`flex items-center gap-[0.8vw] rounded-xl px-[1vw] py-[1vh] text-[1.5vw] transition ${isCurrent ? 'bg-panel-active ring-2 ring-brass' : ''} ${player.eliminatedByPlayerId ? 'opacity-35 line-through' : ''}`}
          >
            <span className={`size-[1.4vw] shrink-0 rounded-full ${ARMY_BACKGROUND_CLASSES[player.color]}`} />
            <span className="truncate">{player.name}</span>
          </li>
        )
      })}
    </ol>
  )
}
