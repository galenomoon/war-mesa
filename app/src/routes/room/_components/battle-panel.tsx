import {
  calculateConquestProbability,
  countAttackerDice,
  countDefenderDice,
  fightBattle,
  type BattleMode,
  type BattleOutcome,
  type RoomState,
} from '@war-mesa/core'
import { Dices, FastForward } from 'lucide-react'
import { useState } from 'react'
import { ActionButton } from '../../../components/action-button'
import { NumberStepper } from '../../../components/number-stepper'
import { ARMY_BACKGROUND_CLASSES } from '../../../constants/army-color-classes'
import { queueRoomEvent } from '../../../sync/queue-room-event'
import { formatPercentage } from '../../../utils/format-percentage'
import { vibrateBriefly } from '../../../utils/vibrate-briefly'
import { INITIAL_ATTACKER_ARMIES, INITIAL_DEFENDER_ARMIES, MAX_ARMIES_PER_TERRITORY } from '../_constants/battle-limits'
import { BattleResultCard } from './battle-result-card'

type BattlePanelProps = { roomCode: string; state: RoomState; playerId: string; isMyTurn: boolean }

export function BattlePanel({ roomCode, state, playerId, isMyTurn }: BattlePanelProps) {
  const opponents = state.players.filter((player) => player.id !== playerId && !player.eliminatedByPlayerId)
  const [defenderPlayerId, setDefenderPlayerId] = useState<string | null>(null)
  const [attackerArmies, setAttackerArmies] = useState(INITIAL_ATTACKER_ARMIES)
  const [defenderArmies, setDefenderArmies] = useState(INITIAL_DEFENDER_ARMIES)
  const [lastOutcome, setLastOutcome] = useState<BattleOutcome | null>(null)
  const selectedDefender = opponents.find((player) => player.id === defenderPlayerId) ?? null
  const canAttack = isMyTurn && Boolean(selectedDefender) && attackerArmies >= 2

  async function handleBattle(mode: BattleMode) {
    if (!selectedDefender) return
    const outcome = fightBattle(attackerArmies, defenderArmies, mode, Math.random)
    setLastOutcome(outcome)
    setAttackerArmies(outcome.conquered ? INITIAL_ATTACKER_ARMIES : outcome.attackerArmiesAfter)
    setDefenderArmies(outcome.conquered ? INITIAL_DEFENDER_ARMIES : outcome.defenderArmiesAfter)
    vibrateBriefly(outcome.conquered ? [30, 60, 30] : 20)
    await queueRoomEvent(roomCode, { type: 'battle-fought', playerId, defenderPlayerId: selectedDefender.id, outcome })
  }

  function handleSelectDefender(nextDefenderId: string) {
    setDefenderPlayerId(nextDefenderId)
    setLastOutcome(null)
  }

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium tracking-wide text-ink-muted uppercase">Atacar quem?</span>
        <div className="flex flex-wrap gap-2">
          {opponents.map((opponent) => (
            <button
              key={opponent.id}
              type="button"
              aria-pressed={opponent.id === defenderPlayerId}
              onClick={() => handleSelectDefender(opponent.id)}
              className={`min-h-11 rounded-full px-4 font-medium ${ARMY_BACKGROUND_CLASSES[opponent.color]} ${opponent.id === defenderPlayerId ? 'ring-4 ring-brass ring-offset-2 ring-offset-ground' : 'opacity-70'}`}
            >
              {opponent.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <NumberStepper label="Seu território" value={attackerArmies} min={1} max={MAX_ARMIES_PER_TERRITORY} onChange={setAttackerArmies} />
        <NumberStepper label="Território dele" value={defenderArmies} min={1} max={MAX_ARMIES_PER_TERRITORY} onChange={setDefenderArmies} />
      </div>

      <p className="text-sm text-ink-muted">
        {attackerArmies < 2
          ? 'Com 1 exército não dá para atacar: ele precisa ficar no território.'
          : `${countAttackerDice(attackerArmies)} dado(s) de ataque contra ${countDefenderDice(defenderArmies)} de defesa. Chance de conquistar indo até o fim: `}
        {attackerArmies >= 2 && <strong className="text-brass">{formatPercentage(calculateConquestProbability(attackerArmies, defenderArmies))}</strong>}
      </p>

      {!isMyTurn && <p className="text-sm text-ink-faint">Você ataca quando for a sua vez.</p>}

      <div className="grid grid-cols-2 gap-3">
        <ActionButton disabled={!canAttack} onClick={() => handleBattle('single-roll')}>
          <Dices size={20} /> Rolar
        </ActionButton>
        <ActionButton tone="quiet" disabled={!canAttack} onClick={() => handleBattle('until-end')}>
          <FastForward size={20} /> Até o fim
        </ActionButton>
      </div>

      {lastOutcome && <BattleResultCard outcome={lastOutcome} />}
    </section>
  )
}
