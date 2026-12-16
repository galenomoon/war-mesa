import { describeGuide, type RoomState } from '@war-mesa/core'
import { ActionButton } from '../../../components/action-button'
import { queueRoomEvent } from '../../../sync/queue-room-event'
import { ObjectivePanel } from './objective-panel'

type SetupPanelProps = { roomCode: string; state: RoomState; playerId: string; objectiveId: string | null }

export function SetupPanel({ roomCode, state, playerId, objectiveId }: SetupPanelProps) {
  const guide = describeGuide(state)
  return (
    <main className="mx-auto flex max-w-md flex-col gap-6 p-6 pt-[max(env(safe-area-inset-top),24px)]">
      <h1 className="font-display text-3xl font-bold uppercase">{guide.headline}</h1>
      <ol className="flex flex-col gap-3">
        {guide.steps.map((step, index) => (
          <li key={step} className="flex gap-3 rounded-xl bg-panel p-3 text-sm">
            <span className="font-display text-xl font-bold text-brass">{index + 1}</span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
      <ObjectivePanel roomCode={roomCode} state={state} playerId={playerId} objectiveId={objectiveId} />
      <ActionButton onClick={() => queueRoomEvent(roomCode, { type: 'setup-completed', playerId })}>Tabuleiro pronto</ActionButton>
      {guide.tip && <p className="text-center text-xs text-ink-muted">{guide.tip}</p>}
    </main>
  )
}
