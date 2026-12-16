import { calculateMaxArmiesToMove, type BattleOutcome, type RoomPlayer } from '@war-mesa/core'
import { ARMY_TEXT_CLASSES } from '../constants/army-color-classes'

type BattleResultBannerProps = { outcome: BattleOutcome; attacker: RoomPlayer; defender: RoomPlayer; size: 'tv' | 'phone' }

const HEADLINE_CLASSES = { tv: 'text-[min(4.2vw,7.5vh)]', phone: 'text-3xl' }
const INSTRUCTION_CLASSES = { tv: 'text-[min(2.4vw,4.3vh)] px-[2vw] py-[1vh]', phone: 'text-lg px-4 py-2' }

function describeArmiesToMove(maxArmies: number) {
  if (maxArmies === 1) return 'Mova 1 exército pra lá'
  return `Mova de 1 a ${maxArmies} exércitos pra lá`
}

function describeBattleResult(outcome: BattleOutcome, attacker: RoomPlayer, defender: RoomPlayer) {
  if (outcome.conquered) return { winner: attacker, headline: 'conquista o território!', instruction: describeArmiesToMove(calculateMaxArmiesToMove(outcome)) }
  if (outcome.attackerArmiesAfter < 2) return { winner: defender, headline: 'resistiu!', instruction: `${attacker.name} não pode mais atacar daqui` }
  return null
}

export function BattleResultBanner({ outcome, attacker, defender, size }: BattleResultBannerProps) {
  const result = describeBattleResult(outcome, attacker, defender)
  if (!result) return null
  return (
    <div className="animate-rise-in flex flex-col items-center gap-[1.5vh] text-center">
      <p className={`font-display leading-none font-bold uppercase ${HEADLINE_CLASSES[size]}`}>
        <span className={ARMY_TEXT_CLASSES[result.winner.color]}>{result.winner.name}</span> {result.headline}
      </p>
      <p className={`rounded-2xl bg-brass font-display font-bold text-on-brass uppercase ${INSTRUCTION_CLASSES[size]}`}>{result.instruction}</p>
    </div>
  )
}
