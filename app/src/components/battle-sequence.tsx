import { calculateMaxArmiesToMove, type BattleOutcome, type RoomPlayer } from '@war-mesa/core'
import { useState } from 'react'
import { ARMY_TEXT_CLASSES } from '../constants/army-color-classes'
import { calculateArmiesAfterRounds, splitBattleRounds } from '../utils/split-battle-rounds'
import { DiceDuelAnimation } from './dice-duel-animation'

type BattleSequenceProps = {
  outcome: BattleOutcome
  attacker: RoomPlayer
  defender: RoomPlayer
  size: 'tv' | 'phone'
  onFinished?: () => void
}

const NAME_CLASSES = { tv: 'text-[min(3.6vw,6.41vh)]', phone: 'text-2xl' }
const ARMY_CLASSES = { tv: 'text-[min(2.4vw,4.27vh)]', phone: 'text-lg' }
const NOTE_CLASSES = { tv: 'text-[min(1.5vw,2.67vh)]', phone: 'text-sm' }
const BANNER_CLASSES = { tv: 'px-[2vw] py-[1vh] text-[min(3vw,5.34vh)]', phone: 'px-4 py-2 text-xl' }

function describeArmiesToMove(maxArmies: number) {
  if (maxArmies === 1) return 'mova 1 exército para lá'
  return `mova de 1 a ${maxArmies} exércitos para lá`
}

export function BattleSequence({ outcome, attacker, defender, size, onFinished }: BattleSequenceProps) {
  const { skippedRounds, animatedRounds, skippedAttackerLosses, skippedDefenderLosses } = splitBattleRounds(outcome)
  const [animatedIndex, setAnimatedIndex] = useState(0)
  const [finished, setFinished] = useState(false)
  const roundNumber = skippedRounds.length + animatedIndex + 1
  const armies = calculateArmiesAfterRounds(outcome, finished ? outcome.rounds.length : roundNumber - 1)
  const isLastRound = animatedIndex === animatedRounds.length - 1

  function handleRoundFinished() {
    if (!isLastRound) return setAnimatedIndex((current) => current + 1)
    setFinished(true)
    onFinished?.()
  }

  return (
    <div className="flex flex-col items-center gap-[2.5vh]">
      <div className="grid w-full grid-cols-[1fr_auto_1fr] items-end gap-[2vw]">
        <div className="flex flex-col items-end">
          <span className={`font-display leading-none font-bold uppercase ${NAME_CLASSES[size]} ${ARMY_TEXT_CLASSES[attacker.color]}`}>{attacker.name}</span>
          <span className={`font-display text-ink-muted tabular-nums ${ARMY_CLASSES[size]}`}>{armies.attackerArmies} exércitos</span>
        </div>
        <span className={`font-display text-ink-faint uppercase ${NOTE_CLASSES[size]}`}>ataca</span>
        <div className="flex flex-col items-start">
          <span className={`font-display leading-none font-bold uppercase ${NAME_CLASSES[size]} ${ARMY_TEXT_CLASSES[defender.color]}`}>{defender.name}</span>
          <span className={`font-display text-ink-muted tabular-nums ${ARMY_CLASSES[size]}`}>{armies.defenderArmies} exércitos</span>
        </div>
      </div>

      {skippedRounds.length > 0 && (
        <p className={`text-ink-faint ${NOTE_CLASSES[size]}`}>
          Primeiras {skippedRounds.length} rolagens: ataque perdeu {skippedAttackerLosses}, defesa perdeu {skippedDefenderLosses}
        </p>
      )}
      {outcome.rounds.length > 1 && !finished && (
        <p className={`font-display tracking-widest text-ink-muted uppercase ${NOTE_CLASSES[size]}`}>
          Rolagem {roundNumber} de {outcome.rounds.length}
        </p>
      )}

      <DiceDuelAnimation
        key={animatedIndex}
        round={animatedRounds[animatedIndex]}
        pace={isLastRound ? 'full' : 'quick'}
        size={size}
        onFinished={handleRoundFinished}
      />

      {finished && outcome.conquered && (
        <p className={`animate-rise-in rounded-2xl bg-brass text-center font-display font-bold text-on-brass uppercase ${BANNER_CLASSES[size]}`}>
          Território conquistado: {describeArmiesToMove(calculateMaxArmiesToMove(outcome))}
        </p>
      )}
      {finished && !outcome.conquered && outcome.attackerArmiesAfter < 2 && (
        <p className={`animate-rise-in text-center font-display text-ink-muted uppercase ${ARMY_CLASSES[size]}`}>
          A defesa resistiu: o ataque ficou com 1 exército e não pode continuar
        </p>
      )}
    </div>
  )
}
