import { MAX_PLAYER_NAME_LENGTH, PLAYER_COLOR_NAMES, PLAYER_COLORS, type PlayerColor, type RoomState } from '@war-mesa/core'
import { Check } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { ActionButton } from '../../../components/action-button'
import { ARMY_BACKGROUND_CLASSES } from '../../../constants/army-color-classes'
import { warMesaDatabase } from '../../../database/war-mesa-database'
import { joinRoomOnServer } from '../../../services/room-api'
import { storeConfirmedEvents } from '../../../sync/store-confirmed-events'

type JoinRoomPanelProps = { roomCode: string; state: RoomState }

export function JoinRoomPanel({ roomCode, state }: JoinRoomPanelProps) {
  const takenColors = state.players.map((player) => player.color)
  const [name, setName] = useState('')
  const [color, setColor] = useState<PlayerColor | null>(null)
  const [joining, setJoining] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleJoinSubmit(event: FormEvent) {
    event.preventDefault()
    if (!name.trim()) return setErrorMessage('Digite seu nome: ele aparece na TV.')
    if (!color) return setErrorMessage('Escolha a cor dos seus exércitos.')
    setJoining(true)
    setErrorMessage(null)
    try {
      const joined = await joinRoomOnServer(roomCode, name.trim(), color)
      await storeConfirmedEvents(roomCode, [joined.event])
      await warMesaDatabase.seats.put({ roomCode, playerId: joined.playerId, playerToken: joined.playerToken })
    } catch (error) {
      setErrorMessage(error instanceof TypeError ? 'Sem internet: para entrar na sala o celular precisa estar conectado.' : (error as Error).message)
      setJoining(false)
    }
  }

  if (state.status === 'playing') {
    return <p className="p-6 text-center text-ink-muted">A partida desta sala já começou e não aceita novos jogadores.</p>
  }

  return (
    <form onSubmit={handleJoinSubmit} className="mx-auto flex w-full max-w-md flex-col gap-6 p-6">
      <h1 className="font-display text-4xl font-bold uppercase">Sala {roomCode}</h1>
      <label className="flex flex-col gap-2">
        <span className="text-xs font-medium tracking-wide text-ink-muted uppercase">Seu nome</span>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={MAX_PLAYER_NAME_LENGTH}
          autoComplete="nickname"
          className="h-14 rounded-xl bg-panel-raised px-4 text-lg outline-none focus:ring-2 focus:ring-brass"
        />
      </label>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-xs font-medium tracking-wide text-ink-muted uppercase">Sua cor</legend>
        <div className="grid grid-cols-3 gap-3">
          {PLAYER_COLORS.map((playerColor) => {
            const taken = takenColors.includes(playerColor)
            return (
              <button
                key={playerColor}
                type="button"
                disabled={taken}
                aria-pressed={color === playerColor}
                onClick={() => setColor(playerColor)}
                className={`flex h-16 items-center justify-center gap-1 rounded-xl font-display text-lg font-bold uppercase disabled:opacity-20 ${ARMY_BACKGROUND_CLASSES[playerColor]} ${color === playerColor ? 'ring-4 ring-brass ring-offset-2 ring-offset-ground' : ''}`}
              >
                {color === playerColor && <Check size={18} />}
                {PLAYER_COLOR_NAMES[playerColor]}
              </button>
            )
          })}
        </div>
      </fieldset>
      {errorMessage && <p role="alert" className="text-sm text-alert">{errorMessage}</p>}
      <ActionButton type="submit" disabled={joining}>
        {joining ? 'Entrando…' : 'Entrar na partida'}
      </ActionButton>
    </form>
  )
}
