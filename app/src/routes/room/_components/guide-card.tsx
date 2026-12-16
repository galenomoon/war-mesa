import { describeGuide, findPlayerById, type RoomState } from '@war-mesa/core'
import { ChevronDown } from 'lucide-react'
import { useState } from 'react'

type GuideCardProps = { state: RoomState; isMyTurn: boolean }

export function GuideCard({ state, isMyTurn }: GuideCardProps) {
  const [expanded, setExpanded] = useState(true)
  const guide = describeGuide(state)
  if (!isMyTurn) {
    return (
      <p className="rounded-2xl bg-panel px-4 py-3 text-sm text-ink-muted">
        Vez de {findPlayerById(state, state.currentPlayerId)!.name}. Acompanhe na TV; seu celular avisa quando for a sua vez.
      </p>
    )
  }
  return (
    <section className="rounded-2xl border border-brass/40 bg-panel">
      <button type="button" onClick={() => setExpanded((current) => !current)} className="flex min-h-12 w-full items-center justify-between gap-3 px-4 text-left">
        <span className="font-display text-lg leading-tight font-bold uppercase">{guide.headline}</span>
        <ChevronDown size={18} className={`shrink-0 transition ${expanded ? 'rotate-180' : ''}`} />
      </button>
      {expanded && (
        <div className="flex flex-col gap-2 px-4 pb-4 text-sm">
          <ol className="flex list-decimal flex-col gap-1.5 pl-4 text-ink-muted">
            {guide.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          {guide.tip && <p className="text-xs text-brass">{guide.tip}</p>}
        </div>
      )}
    </section>
  )
}
