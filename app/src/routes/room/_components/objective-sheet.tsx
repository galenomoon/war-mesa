import type { RoomState } from '@war-mesa/core'
import { X } from 'lucide-react'
import { ObjectivePanel } from './objective-panel'

type ObjectiveSheetProps = { roomCode: string; state: RoomState; playerId: string; objectiveId: string | null; onClose: () => void }

export function ObjectiveSheet({ onClose, ...panelProps }: ObjectiveSheetProps) {
  return (
    <div role="dialog" aria-label="Meu objetivo" className="fixed inset-0 z-30 flex items-end bg-black/70" onClick={onClose}>
      <div className="flex w-full flex-col gap-4 rounded-t-3xl bg-ground p-5 pb-[max(env(safe-area-inset-bottom),20px)]" onClick={(event) => event.stopPropagation()}>
        <button type="button" aria-label="Fechar" onClick={onClose} className="flex size-11 items-center justify-center self-end rounded-xl bg-panel-raised">
          <X size={20} />
        </button>
        <ObjectivePanel {...panelProps} />
      </div>
    </div>
  )
}
