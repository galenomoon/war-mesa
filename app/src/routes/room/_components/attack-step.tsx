import {
  calculateConquestProbability,
  countAttackerDice,
  countDefenderDice,
  fightBattle,
  findPlayerById,
  type BattleMode,
  type BattleOutcome,
  type RoomState,
} from '@war-mesa/core'
import { ArrowRight, Dices, FastForward, Skull } from 'lucide-react'
import { useState } from 'react'
import { ActionButton } from '../../../components/action-button'
import { BattleSequence } from '../../../components/battle-sequence'
import { NumberStepper } from '../../../components/number-stepper'
import { ARMY_BACKGROUND_CLASSES } from '../../../constants/army-color-classes'
import { queueRoomEvent } from '../../../sync/queue-room-event'
import { formatPercentage } from '../../../utils/format-percentage'
import { vibrateBriefly } from '../../../utils/vibrate-briefly'
import { EliminatePlayerDialog } from './eliminate-player-dialog'
import { StepShell } from './step-shell'
import { INITIAL_ATTACKER_ARMIES, INITIAL_DEFENDER_ARMIES, MAX_ARMIES_PER_TERRITORY } from '../_constants/battle-limits'

type AttackStepProps = { roomCode: string; state: RoomState; playerId: string }

type LastBattle = { id: number; defenderPlayerId: string; outcome: BattleOutcome }

export function AttackStep({ roomCode, state, playerId }: AttackStepProps) {
  const [eliminating, setEliminating] = useState(false)
  const opponents = state.players.filter((player) => player.id !== playerId && !player.eliminatedByPlayerId)
  const [defenderPlayerId, setDefenderPlayerId] = useState<string | null>(null)
  const [attackerArmies, setAttackerArmies] = useState(INITIAL_ATTACKER_ARMIES)
  const [defenderArmies, setDefenderArmies] = useState(INITIAL_DEFENDER_ARMIES)
  const [lastBattle, setLastBattle] = useState<LastBattle | null>(null)
  const [animating, setAnimating] = useState(false)
  const selectedDefender = opponents.find((player) => player.id === defenderPlayerId) ?? null
  const canAttack = Boolean(selectedDefender) && attackerArmies >= 2 && !animating

  async function handleBattle(mode: BattleMode) {
    if (!selectedDefender) return
    const outcome = fightBattle(attackerArmies, defenderArmies, mode, Math.random)
    setLastBattle({ id: Date.now(), defenderPlayerId: selectedDefender.id, outcome })
    setAnimating(true)
    vibrateBriefly(10)
    await queueRoomEvent(roomCode, { type: 'battle-fought', playerId, defenderPlayerId: selectedDefender.id, outcome })
  }

  function handleAnimationFinished() {
    setAnimating(false)
    if (!lastBattle) return
    const { outcome } = lastBattle
    vibrateBriefly(outcome.conquered ? [30, 60, 30] : 20)
    setAttackerArmies(outcome.conquered ? INITIAL_ATTACKER_ARMIES : outcome.attackerArmiesAfter)
    setDefenderArmies(outcome.conquered ? INITIAL_DEFENDER_ARMIES : outcome.defenderArmiesAfter)
  }

  function handleSelectDefender(nextDefenderId: string) {
    setDefenderPlayerId(nextDefenderId)
    setLastBattle(null)
  }

  async function handleFinishAttacks() {
    vibrateBriefly()
    await queueRoomEvent(roomCode, { type: 'attacks-finished', playerId })
  }

  return (
    <StepShell
      title="Atacar"
      hint="Opcional"
      footer={
        <div className="flex gap-2">
          <button type="button" aria-label="Eliminei um jogador" onClick={() => setEliminating(true)} className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-panel-raised">
            <Skull size={22} />
          </button>
          <ActionButton tone="quiet" className="min-h-16 flex-1 text-xl" disabled={animating} onClick={handleFinishAttacks}>
            Terminei de atacar <ArrowRight size={22} />
          </ActionButton>
        </div>
      }
    >

      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium tracking-wide text-ink-muted uppercase">Quem?</span>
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
        <NumberStepper label="Alvo" value={defenderArmies} min={1} max={MAX_ARMIES_PER_TERRITORY} onChange={setDefenderArmies} />
      </div>

      <p className="text-sm text-ink-muted">
        {attackerArmies < 2 ? (
          'Precisa de 2 ou mais para atacar'
        ) : (
          <>
            {countAttackerDice(attackerArmies)} × {countDefenderDice(defenderArmies)} dados · chance <strong className="text-brass">{formatPercentage(calculateConquestProbability(attackerArmies, defenderArmies))}</strong>
          </>
        )}
      </p>

      <div className="grid grid-cols-2 gap-3">
        <ActionButton disabled={!canAttack} onClick={() => handleBattle('single-roll')}>
          <Dices size={20} /> Rolar
        </ActionButton>
        <ActionButton tone="quiet" disabled={!canAttack} onClick={() => handleBattle('until-end')}>
          <FastForward size={20} /> Até o fim
        </ActionButton>
      </div>

      {lastBattle && (
        <div className="overflow-hidden rounded-2xl bg-panel px-3 py-5">
          <BattleSequence
            key={lastBattle.id}
            outcome={lastBattle.outcome}
            attacker={findPlayerById(state, playerId)!}
            defender={findPlayerById(state, lastBattle.defenderPlayerId)!}
            size="phone"
            onFinished={handleAnimationFinished}
          />
        </div>
      )}
      {eliminating && <EliminatePlayerDialog roomCode={roomCode} state={state} playerId={playerId} onClose={() => setEliminating(false)} />}
    </StepShell>
  )
}
