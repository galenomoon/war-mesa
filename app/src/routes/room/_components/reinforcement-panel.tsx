import { CARDS_PER_TRADE, CONTINENTS, TOTAL_TERRITORIES, calculateNextCardTradeArmies, type ContinentId, type RoomState } from '@war-mesa/core'
import { Megaphone } from 'lucide-react'
import { useState } from 'react'
import { ActionButton } from '../../../components/action-button'
import { NumberStepper } from '../../../components/number-stepper'
import { queueRoomEvent } from '../../../sync/queue-room-event'
import { pluralizeArmies } from '../../../utils/pluralize-armies'
import { vibrateBriefly } from '../../../utils/vibrate-briefly'
import { previewReinforcements } from '../_utils/preview-reinforcements'

type ReinforcementPanelProps = { roomCode: string; state: RoomState; playerId: string; isMyTurn: boolean }

const INITIAL_TERRITORY_COUNT = 10

export function ReinforcementPanel({ roomCode, state, playerId, isMyTurn }: ReinforcementPanelProps) {
  const [territoryCount, setTerritoryCount] = useState(INITIAL_TERRITORY_COUNT)
  const [continentIds, setContinentIds] = useState<ContinentId[]>([])
  const [tradingCards, setTradingCards] = useState(false)
  const [ownedCardTerritories, setOwnedCardTerritories] = useState(0)
  const [announced, setAnnounced] = useState(false)
  const event = {
    id: 'preview',
    type: 'reinforcements-announced' as const,
    playerId,
    territoryCount,
    continentIds,
    cardTrade: tradingCards ? { ownedCardTerritories } : null,
  }
  const { rejectedReason, breakdown } = previewReinforcements(state, event)

  function handleToggleContinent(continentId: ContinentId) {
    setAnnounced(false)
    setContinentIds((current) => (current.includes(continentId) ? current.filter((id) => id !== continentId) : [...current, continentId]))
  }

  async function handleAnnounce() {
    const { id: _previewId, ...body } = event
    await queueRoomEvent(roomCode, body)
    vibrateBriefly()
    setAnnounced(true)
    setTradingCards(false)
    setOwnedCardTerritories(0)
  }

  return (
    <section className="flex flex-col gap-5">
      <NumberStepper
        label="Territórios que você tem"
        value={territoryCount}
        min={1}
        max={TOTAL_TERRITORIES}
        onChange={(value) => {
          setAnnounced(false)
          setTerritoryCount(value)
        }}
      />

      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium tracking-wide text-ink-muted uppercase">Continentes inteiros seus</span>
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
          <span>
            Trocar cartas agora
            <span className="block text-xs text-ink-muted">A próxima troca da mesa vale {pluralizeArmies(calculateNextCardTradeArmies(state))}</span>
          </span>
          <input
            type="checkbox"
            checked={tradingCards}
            onChange={(changeEvent) => {
              setAnnounced(false)
              setTradingCards(changeEvent.target.checked)
            }}
            className="size-6 accent-brass"
          />
        </label>
        {tradingCards && (
          <NumberStepper
            label="Cartas com território seu (+2 cada)"
            value={ownedCardTerritories}
            min={0}
            max={CARDS_PER_TRADE}
            onChange={setOwnedCardTerritories}
          />
        )}
      </div>

      <div className="flex items-end justify-between rounded-2xl border border-line p-4">
        <div className="flex flex-col text-sm text-ink-muted">
          {breakdown && <span>{breakdown.territoryArmies} pelos territórios</span>}
          {breakdown?.continentBonuses.map((bonus) => (
            <span key={bonus.continentId}>+{bonus.armies} na {bonus.name}</span>
          ))}
          {breakdown?.cardTrade && <span>+{breakdown.cardTrade.armies + breakdown.cardTrade.ownedCardTerritoryArmies} da troca</span>}
          {rejectedReason && <span className="text-alert">{rejectedReason}</span>}
        </div>
        <span className="font-display text-6xl leading-none font-bold text-brass tabular-nums">{breakdown?.totalArmies ?? '–'}</span>
      </div>

      <ActionButton disabled={!isMyTurn || !breakdown || announced} onClick={handleAnnounce}>
        <Megaphone size={20} /> {announced ? 'Mostrado na TV' : 'Mostrar na TV'}
      </ActionButton>
    </section>
  )
}
