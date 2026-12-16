import { MIN_PLAYERS, type RoomState } from '@war-mesa/core'
import { ArmyChip } from '../../../components/army-chip'
import { QrCodeImage } from '../../../components/qr-code-image'

type TvLobbyProps = { roomCode: string; state: RoomState }

export function TvLobby({ roomCode, state }: TvLobbyProps) {
  const joinUrl = `${window.location.origin}/sala/${roomCode}`
  return (
    <main className="grid h-dvh grid-cols-[auto_1fr] items-center gap-[6vw] px-[8vw]">
      <div className="flex flex-col items-center gap-[2vh]">
        <QrCodeImage value={joinUrl} className="size-[min(30vw,55vh)]" />
        <span className="text-[1.3vw] text-ink-muted">{joinUrl.replace(/^https?:\/\//, '')}</span>
      </div>
      <div className="flex flex-col gap-[4vh]">
        <div>
          <span className="font-display text-[2vw] tracking-[0.3em] text-ink-muted uppercase">Código da sala</span>
          <p className="font-display text-[11vw] leading-none font-bold tracking-[0.15em] text-brass">{roomCode}</p>
        </div>
        <p className="text-[1.6vw] text-ink-muted">
          Aponte a câmera do celular para o QR code, escolha nome e cor. Com {MIN_PLAYERS} ou mais, qualquer um aperta “Começar”.
        </p>
        <div className="flex flex-wrap gap-[1vw]">
          {state.players.map((player) => (
            <ArmyChip key={player.id} color={player.color} name={player.name} className="animate-rise-in px-[1.4vw] py-[0.8vh] text-[1.8vw]" />
          ))}
        </div>
      </div>
    </main>
  )
}
