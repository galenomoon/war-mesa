import { findPlayerById, type FeedEntry, type RoomState } from '@war-mesa/core'
import { ARMY_TEXT_CLASSES } from '../../../constants/army-color-classes'

type TvReinforcementStageProps = { state: RoomState; entry: Extract<FeedEntry, { kind: 'reinforcements' }> }

export function TvReinforcementStage({ state, entry }: TvReinforcementStageProps) {
  const player = findPlayerById(state, entry.playerId)!
  const { breakdown } = entry
  const lines = [
    { label: `${breakdown.territoryCount} territórios`, armies: breakdown.territoryArmies, where: 'onde quiser' },
    ...breakdown.continentBonuses.map((bonus) => ({ label: bonus.name, armies: bonus.armies, where: `só na ${bonus.name}` })),
    ...(breakdown.cardTrade
      ? [{ label: `${breakdown.cardTrade.tradeNumber}ª troca de cartas`, armies: breakdown.cardTrade.armies, where: 'onde quiser' }]
      : []),
    ...(breakdown.cardTrade && breakdown.cardTrade.ownedCardTerritoryArmies > 0
      ? [{ label: 'Cartas com território seu', armies: breakdown.cardTrade.ownedCardTerritoryArmies, where: 'nos territórios das cartas' }]
      : []),
  ]
  return (
    <div key={entry.eventId} className="animate-rise-in flex h-full items-center justify-center gap-[6vw]">
      <div className="flex flex-col items-center">
        <span className={`font-display text-[3.4vw] font-bold uppercase ${ARMY_TEXT_CLASSES[player.color]}`}>{player.name} recebe</span>
        <span className="font-display text-[16vw] leading-none font-bold text-brass tabular-nums">{breakdown.totalArmies}</span>
        <span className="font-display text-[2.4vw] text-ink-muted uppercase">exércitos</span>
      </div>
      <ul className="flex flex-col gap-[1.6vh] text-[1.8vw]">
        {lines.map((line) => (
          <li key={line.label} className="flex items-baseline gap-[1vw]">
            <span className="w-[5vw] text-right font-display text-[2.6vw] font-bold text-brass tabular-nums">+{line.armies}</span>
            <span>
              {line.label}
              <span className="block text-[1.3vw] text-ink-faint">{line.where}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
