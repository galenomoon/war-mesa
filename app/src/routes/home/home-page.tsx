import { isValidRoomCode, normalizeRoomCode, ROOM_CODE_LENGTH } from '@war-mesa/core'
import { Smartphone, Tv } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { ActionButton } from '../../components/action-button'
import { createRoomOnServer } from '../../services/room-api'

export function HomePage() {
  const navigate = useNavigate()
  const [roomCode, setRoomCode] = useState('')
  const [creating, setCreating] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleCreateRoomForTv() {
    setCreating(true)
    setErrorMessage(null)
    try {
      const { code } = await createRoomOnServer()
      navigate(`/sala/${code}/tv`)
    } catch {
      setErrorMessage('Para criar a sala a TV precisa de internet. Confira a conexão e tente de novo.')
      setCreating(false)
    }
  }

  function handleJoinSubmit(event: FormEvent) {
    event.preventDefault()
    const normalizedCode = normalizeRoomCode(roomCode)
    if (!isValidRoomCode(normalizedCode)) {
      setErrorMessage(`O código tem ${ROOM_CODE_LENGTH} letras ou números, como aparece na TV.`)
      return
    }
    navigate(`/sala/${normalizedCode}`)
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-10 px-6 py-12">
      <header className="flex flex-col items-center gap-4 text-center">
        <img src="/icon.svg" alt="" className="size-20" />
        <h1 className="font-display text-5xl font-bold tracking-wide uppercase">War Mesa</h1>
        <p className="text-ink-muted">Dados, reforços e objetivos do WAR. O tabuleiro fica na mesa, as contas ficam aqui.</p>
      </header>

      <form onSubmit={handleJoinSubmit} className="flex flex-col gap-3 rounded-2xl bg-panel p-5">
        <label htmlFor="room-code" className="flex items-center gap-2 font-display text-xl font-bold uppercase">
          <Smartphone size={20} /> Entrar no celular
        </label>
        <input
          id="room-code"
          value={roomCode}
          onChange={(event) => setRoomCode(event.target.value.toUpperCase())}
          maxLength={ROOM_CODE_LENGTH}
          autoCapitalize="characters"
          autoComplete="off"
          placeholder="CÓDIGO"
          className="h-14 rounded-xl bg-panel-raised text-center font-display text-3xl font-bold tracking-[0.4em] uppercase outline-none placeholder:text-ink-faint focus:ring-2 focus:ring-brass"
        />
        <ActionButton type="submit">Entrar na sala</ActionButton>
      </form>

      <div className="flex flex-col gap-3 rounded-2xl border border-line p-5">
        <p className="flex items-center gap-2 font-display text-xl font-bold uppercase">
          <Tv size={20} /> Abrir na TV
        </p>
        <p className="text-sm text-ink-muted">Abra no computador e espelhe na TV (ou no navegador da TV). Os celulares entram pelo QR code.</p>
        <ActionButton tone="quiet" disabled={creating} onClick={handleCreateRoomForTv}>
          {creating ? 'Criando…' : 'Abrir tela da TV'}
        </ActionButton>
      </div>

      {errorMessage && <p role="alert" className="text-center text-sm text-alert">{errorMessage}</p>}
    </main>
  )
}
