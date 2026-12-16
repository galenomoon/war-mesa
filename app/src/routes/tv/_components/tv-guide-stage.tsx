import { describeGuide, type RoomState } from '@war-mesa/core'
import { TvDealerRoll } from './tv-dealer-roll'

export function TvGuideStage({ state }: { state: RoomState }) {
  const guide = describeGuide(state)
  return (
    <div className="animate-rise-in flex min-h-full flex-col items-center justify-center gap-[3vh] px-[4vw] text-center">
      <h2 className="font-display text-[min(6vw,10.7vh)] leading-none font-bold uppercase">{guide.headline}</h2>
      {guide.hint && <p className="font-display text-[min(2.6vw,4.6vh)] text-brass uppercase">{guide.hint}</p>}
      {!state.setupCompleted && state.dealerRolls.length > 0 && <TvDealerRoll state={state} />}
      {guide.steps.length > 0 && (
        <ol className="mt-[2vh] flex flex-col gap-[1.6vh] text-left text-[min(2vw,3.6vh)]">
          {guide.steps.map((step, index) => (
            <li key={step} className="flex items-baseline gap-[1.2vw]">
              <span className="font-display text-[min(2.6vw,4.6vh)] font-bold text-brass">{index + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
