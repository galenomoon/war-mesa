import { findPlayerById, type FeedEntry, type RoomState } from '@war-mesa/core'
import { ARMY_TEXT_CLASSES } from '../../../constants/army-color-classes'
import { pluralizeArmies } from '../../../utils/pluralize-armies'
import { RollingDie } from './rolling-die'

type TvBattleStageProps = { state: RoomState; entry: Extract<FeedEntry, { kind: 'battle' }> }

const DIE_STAGGER_MS = 120

export function TvBattleStage({ state, entry }: TvBattleStageProps) {
  const attacker = findPlayerById(state, entry.attackerPlayerId)!
  const defender = findPlayerById(state, entry.defenderPlayerId)!
  const { outcome } = entry
  const lastRound = outcome.rounds[outcome.rounds.length - 1]
  const comparedPairs = Math.min(lastRound.attackerDice.length, lastRound.defenderDice.length)
  const attackerDice = lastRound.attackerDice.map((value, index) => ({ value, lost: index < comparedPairs && value <= lastRound.defenderDice[index] }))
  const defenderDice = lastRound.defenderDice.map((value, index) => ({ value, lost: index < comparedPairs && lastRound.attackerDice[index] > value }))

  return (
    <div key={entry.eventId} className="flex h-full flex-col items-center justify-center gap-[4vh]">
      <div className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-[3vw]">
        <div className="flex flex-col items-end gap-[2vh]">
          <span className={`font-display text-[4vw] leading-none font-bold uppercase ${ARMY_TEXT_CLASSES[attacker.color]}`}>{attacker.name}</span>
          <div className="flex gap-[1vw]">
            {attackerDice.map((die, index) => (
              <RollingDie key={`a${index}`} value={die.value} side="attack" lost={die.lost} delayMs={index * DIE_STAGGER_MS} />
            ))}
          </div>
          <span className="font-display text-[2.2vw] text-ink-muted tabular-nums">
            {outcome.attackerArmiesBefore} → <strong className="text-ink">{outcome.attackerArmiesAfter}</strong>
          </span>
        </div>
        <span className="font-display text-[3vw] text-ink-faint">×</span>
        <div className="flex flex-col items-start gap-[2vh]">
          <span className={`font-display text-[4vw] leading-none font-bold uppercase ${ARMY_TEXT_CLASSES[defender.color]}`}>{defender.name}</span>
          <div className="flex gap-[1vw]">
            {defenderDice.map((die, index) => (
              <RollingDie key={`d${index}`} value={die.value} side="defense" lost={die.lost} delayMs={index * DIE_STAGGER_MS} />
            ))}
          </div>
          <span className="font-display text-[2.2vw] text-ink-muted tabular-nums">
            {outcome.defenderArmiesBefore} → <strong className="text-ink">{outcome.defenderArmiesAfter}</strong>
          </span>
        </div>
      </div>
      {outcome.rounds.length > 1 && <p className="text-[1.6vw] text-ink-muted">Ataque até o fim: {outcome.rounds.length} rolagens</p>}
      {outcome.conquered && (
        <p className="animate-rise-in rounded-2xl bg-brass px-[2vw] py-[1vh] font-display text-[3.4vw] font-bold text-on-brass uppercase [animation-delay:1.1s]">
          Território conquistado
        </p>
      )}
      {!outcome.conquered && outcome.attackerArmiesAfter < 2 && (
        <p className="animate-rise-in font-display text-[2.4vw] text-ink-muted uppercase [animation-delay:1.1s]">
          Defesa resistiu · ataque ficou com {pluralizeArmies(outcome.attackerArmiesAfter)}
        </p>
      )}
    </div>
  )
}
