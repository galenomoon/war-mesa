import { calculateMaxArmiesToMove, type BattleOutcome } from '@war-mesa/core'
import { DieFace } from '../../../components/die-face'
import { pluralizeArmies } from '../../../utils/pluralize-armies'

function describeArmiesToMove(maxArmies: number) {
  if (maxArmies === 1) return 'Mova 1 exército'
  return `Mova de 1 a ${maxArmies} exércitos`
}

type BattleResultCardProps = { outcome: BattleOutcome }

export function BattleResultCard({ outcome }: BattleResultCardProps) {
  const lastRound = outcome.rounds[outcome.rounds.length - 1]
  const attackerLosses = outcome.attackerArmiesBefore - outcome.attackerArmiesAfter
  const defenderLosses = outcome.defenderArmiesBefore - outcome.defenderArmiesAfter
  return (
    <div className="animate-rise-in flex flex-col gap-4 rounded-2xl bg-panel p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-2">
          {lastRound.attackerDice.map((value, index) => (
            <DieFace key={`a${index}`} value={value} side="attack" className="size-11" />
          ))}
        </div>
        <span className="font-display text-sm text-ink-faint uppercase">x</span>
        <div className="flex gap-2">
          {lastRound.defenderDice.map((value, index) => (
            <DieFace key={`d${index}`} value={value} side="defense" className="size-11" />
          ))}
        </div>
      </div>
      <p className="text-sm text-ink-muted">
        {outcome.rounds.length > 1 ? `${outcome.rounds.length} rolagens. ` : ''}
        Ataque perdeu {pluralizeArmies(attackerLosses)}, defesa perdeu {pluralizeArmies(defenderLosses)}.
      </p>
      {outcome.conquered && (
        <p className="rounded-xl bg-brass px-3 py-2 font-display text-xl font-bold text-on-brass uppercase">
          Conquistado! {describeArmiesToMove(calculateMaxArmiesToMove(outcome))}
        </p>
      )}
    </div>
  )
}
