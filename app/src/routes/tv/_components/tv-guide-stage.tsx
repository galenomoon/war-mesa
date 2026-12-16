import { describeGuide, findPlayerById, type RoomState } from '@war-mesa/core'
import { PhaseTracker } from '../../../components/phase-tracker'
import { ARMY_TEXT_CLASSES } from '../../../constants/army-color-classes'

export function TvGuideStage({ state }: { state: RoomState }) {
  const guide = describeGuide(state)
  const currentPlayer = findPlayerById(state, state.currentPlayerId)
  return (
    <div className="animate-rise-in flex h-full flex-col justify-center gap-[3vh] px-[4vw]">
      {state.setupCompleted && currentPlayer && (
        <div className="flex items-center justify-between">
          <span className={`font-display text-[min(2vw,3.56vh)] font-bold uppercase ${ARMY_TEXT_CLASSES[currentPlayer.color]}`}>
            Rodada {state.round} · vez de {currentPlayer.name}
          </span>
          <PhaseTracker state={state} className="text-[min(1.3vw,2.31vh)]" />
        </div>
      )}
      <h2 className="font-display text-[min(4.2vw,7.48vh)] leading-tight font-bold uppercase">{guide.headline}</h2>
      <ol className="flex flex-col gap-[1.6vh] text-[min(1.7vw,3.03vh)] leading-snug">
        {guide.steps.map((step, index) => (
          <li key={step} className="flex gap-[1vw]">
            <span className="font-display text-[min(2vw,3.56vh)] font-bold text-brass">{index + 1}</span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
      {guide.tip && <p className="rounded-xl border border-brass/40 bg-brass/10 px-[1.5vw] py-[1.2vh] text-[min(1.4vw,2.49vh)] text-ink-muted">{guide.tip}</p>}
    </div>
  )
}
