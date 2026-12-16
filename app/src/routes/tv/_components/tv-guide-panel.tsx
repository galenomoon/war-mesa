import { describeGuide, type RoomState } from '@war-mesa/core'
import { PhaseTracker } from '../../../components/phase-tracker'

export function TvGuidePanel({ state }: { state: RoomState }) {
  const guide = describeGuide(state)
  return (
    <section className="flex flex-col gap-[1.2vh] rounded-2xl border border-brass/40 bg-panel p-[1.2vw]">
      <span className="font-display text-[min(1.1vw,1.96vh)] tracking-[0.3em] text-brass uppercase">Agora</span>
      <PhaseTracker state={state} className="text-[min(0.95vw,1.69vh)]" />
      <p className="font-display text-[min(1.6vw,2.85vh)] leading-tight font-bold uppercase">{guide.headline}</p>
      <ol className="flex list-decimal flex-col gap-[0.6vh] pl-[1.2vw] text-[min(1vw,1.78vh)] text-ink-muted">
        {guide.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </section>
  )
}
