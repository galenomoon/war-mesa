import { MIN_PLAYERS, type RoomState } from '@war-mesa/core'
import { useState } from 'react'
import { ActionButton } from '../../../components/action-button'
import { ArmyChip } from '../../../components/army-chip'
import type { SeatRecord } from '../../../database/war-mesa-database'
import { startGameOnServer } from '../../../services/room-api'
import { storeConfirmedEvents } from '../../../sync/store-confirmed-events'

type LobbyPanelProps = { roomCode: string; state: RoomState; seat: SeatRecord }

export function LobbyPanel({ roomCode, state, seat }: LobbyPanelProps) {
  const [starting, setStarting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const missingPlayers = Math.max(0, MIN_PLAYERS - state.players.length)

  async function handleStartGame() {
    setStarting(true)
    setErrorMessage(null)
    try {
      await storeConfirmedEvents(roomCode, [await startGameOnServer(roomCode, seat.playerToken)])
    } catch (error) {
      setErrorMessage(error instanceof TypeError ? 'Sem internet: o sorteio dos objetivos precisa de conexão.' : (error as Error).message)
      setStarting(false)
    }
  }

  return (
    <section className="mx-auto flex w-full max-w-md flex-col gap-6 p-6">
      <h1 className="font-display text-4xl font-bold uppercase">Sala {roomCode}</h1>
      <ul className="flex flex-col gap-2">
        {state.players.map((player) => (
          <li key={player.id} className="flex items-center justify-between rounded-xl bg-panel px-4 py-3">
            <span className="text-lg">{player.name}{player.id === seat.playerId ? ' (você)' : ''}</span>
            <ArmyChip color={player.color} />
          </li>
        ))}
      </ul>
      <p className="text-sm text-ink-muted">
        {missingPlayers > 0
          ? `Faltam ${missingPlayers} para começar: o WAR é jogado de ${MIN_PLAYERS} a 6.`
          : 'Ao começar, a ordem de jogo e os objetivos são sorteados. Cada um vê o seu só no próprio celular.'}
      </p>
      {errorMessage && <p role="alert" className="text-sm text-alert">{errorMessage}</p>}
      <ActionButton disabled={missingPlayers > 0 || starting} onClick={handleStartGame}>
        {starting ? 'Sorteando…' : 'Começar partida'}
      </ActionButton>
    </section>
  )
}
