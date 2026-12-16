import { CARDS_PER_TRADE, CONTINENTS, TOTAL_TERRITORIES, calculateNextCardTradeArmies, type ContinentId, type RoomState } from '@war-mesa/core'
import { useState } from 'react'
import { ActionButton } from '../../../components/action-button'
import { NumberStepper } from '../../../components/number-stepper'
import { queueRoomEvent } from '../../../sync/queue-room-event'
import { vibrateBriefly } from '../../../utils/vibrate-briefly'
import { previewReinforcements } from '../_utils/preview-reinforcements'
import { StepShell } from './step-shell'

type ReinforceStepProps = { roomCode: string; state: RoomState; playerId: string }

const INITIAL_TERRITORY_COUNT = 10

export function ReinforceStep({ roomCode, state, playerId }: ReinforceStepProps) {
  const [territoryCount, setTerritoryCount] = useState(INITIAL_TERRITORY_COUNT)
  const [continentIds, setContinentIds] = useState<ContinentId[]>([])
  const [tradingCards, setTradingCards] = useState(false)
  const [ownedCardTerritories, setOwnedCardTerritories] = useState(0)
  const body = {
    type: 'reinforcements-announced' as const,
    playerId,
    territoryCount,
    continentIds,
    cardTrade: tradingCards ? { ownedCardTerritories } : null,
  }
  const { rejectedReason, breakdown } = previewReinforcements(state, { ...body, id: 'preview' })

  function handleToggleContinent(continentId: ContinentId) {
    setContinentIds((current) => (current.includes(continentId) ? current.filter((id) => id !== continentId) : [...current, continentId]))
  }

  async function handleConfirm() {
    vibrateBriefly()
    await queueRoomEvent(roomCode, body)
  }

  return (
    <StepShell
      title="Reforçar"
      hint={state.round === 1 ? '1ª rodada: ninguém ataca' : null}
      footer={
        <>
          {rejectedReason && <p className="text-center text-sm text-alert">{rejectedReason}</p>}
          <ActionButton className="min-h-16 text-2xl" disabled={!breakdown} onClick={handleConfirm}>
            Colocar {breakdown?.totalArmies ?? ''} exércitos
          </ActionButton>
        </>
      }
    >
      <NumberStepper label="Seus territórios" value={territoryCount} min={1} max={TOTAL_TERRITORIES} onChange={setTerritoryCount} />

      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium tracking-wide text-ink-muted uppercase">Continentes inteiros</span>
        <div className="grid grid-cols-2 gap-2">
          {CONTINENTS.map((continent) => {
            const owned = continentIds.includes(continent.id)
            return (
              <button
                key={continent.id}
                type="button"
                aria-pressed={owned}
                onClick={() => handleToggleContinent(continent.id)}
                className={`flex min-h-12 items-center justify-between rounded-xl px-3 text-left text-sm ${owned ? 'bg-brass text-on-brass' : 'bg-panel-raised text-ink'}`}
              >
                <span>{continent.name}</span>
                <span className="font-display text-lg font-bold">+{continent.bonus}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl bg-panel p-4">
        <label className="flex min-h-11 items-center justify-between gap-3">
          <span>Trocar 3 cartas <strong className="text-brass">+{calculateNextCardTradeArmies(state)}</strong></span>
          <input type="checkbox" checked={tradingCards} onChange={(event) => setTradingCards(event.target.checked)} className="size-6 accent-brass" />
        </label>
        {tradingCards && (
          <NumberStepper label="Cartas com território seu (+2)" value={ownedCardTerritories} min={0} max={CARDS_PER_TRADE} onChange={setOwnedCardTerritories} />
        )}
      </div>
    </StepShell>
  )
}
