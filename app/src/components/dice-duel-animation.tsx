import { explainDiceDuel, pairBattleDice, type BattleRound } from '@war-mesa/core'
import { DICE_ANIMATION_TIMING, type DiceAnimationPace } from '../constants/dice-animation-timing'
import { useDiceDuelTimeline } from '../hooks/use-dice-duel-timeline'
import { useShufflingFaces } from '../hooks/use-shuffling-faces'
import { DuelDieSlot } from './duel-die-slot'
import { DuelVerdict } from './duel-verdict'

type DiceDuelAnimationProps = {
  round: BattleRound
  pace: DiceAnimationPace
  size: 'tv' | 'phone'
  onFinished?: () => void
}

const DIE_SIZE_CLASSES = { tv: 'size-[min(8vw,13vh)]', phone: 'size-14' }
const EXPLANATION_CLASSES = { tv: 'text-[min(1.5vw,2.67vh)]', phone: 'text-sm' }

export function DiceDuelAnimation({ round, pace, size, onFinished }: DiceDuelAnimationProps) {
  const duels = pairBattleDice(round)
  const rowCount = Math.max(round.attackerDice.length, round.defenderDice.length)
  const timeline = useDiceDuelTimeline(duels.length, rowCount, pace, onFinished)
  const attackerFaces = useShufflingFaces(round.attackerDice.length, !timeline.landed)
  const defenderFaces = useShufflingFaces(round.defenderDice.length, !timeline.landed)
  const timing = DICE_ANIMATION_TIMING[pace]

  return (
    <div className="flex flex-col items-center gap-[2vh]">
      <div className="grid grid-cols-[auto_minmax(5rem,auto)_auto] items-center gap-x-[3vw] gap-y-[1.5vh]">
        {Array.from({ length: rowCount }, (_, rowIndex) => {
          const duel = duels[rowIndex] ?? null
          const revealed = rowIndex < timeline.revealedDuels
          const delayMs = rowIndex * timing.dieStaggerMs
          return [
            <DuelDieSlot
              key={`a${rowIndex}`}
              side="attack"
              value={timeline.landed ? round.attackerDice[rowIndex] : attackerFaces[rowIndex]}
              present={rowIndex < round.attackerDice.length}
              outcome={revealed && duel ? (duel.winner === 'attacker' ? 'won' : 'lost') : duel ? 'pending' : 'unpaired'}
              landed={timeline.landed}
              rollMs={timing.rollMs}
              delayMs={delayMs}
              sizeClass={DIE_SIZE_CLASSES[size]}
            />,
            <DuelVerdict key={`v${rowIndex}`} duel={duel} revealed={revealed} size={size} />,
            <DuelDieSlot
              key={`d${rowIndex}`}
              side="defense"
              value={timeline.landed ? round.defenderDice[rowIndex] : defenderFaces[rowIndex]}
              present={rowIndex < round.defenderDice.length}
              outcome={revealed && duel ? (duel.winner === 'defender' ? 'won' : 'lost') : duel ? 'pending' : 'unpaired'}
              landed={timeline.landed}
              rollMs={timing.rollMs}
              delayMs={delayMs}
              sizeClass={DIE_SIZE_CLASSES[size]}
            />,
          ]
        })}
      </div>
      <ul className={`flex min-h-[3lh] flex-col items-center text-ink-muted ${EXPLANATION_CLASSES[size]}`}>
        {duels.slice(0, timeline.revealedDuels).map((duel, index) => (
          <li key={index} className="animate-rise-in">{explainDiceDuel(duel)}</li>
        ))}
        {timeline.finished && round.attackerDice.length !== round.defenderDice.length && (
          <li className="animate-rise-in text-ink-faint">O dado sem par não conta.</li>
        )}
      </ul>
    </div>
  )
}
