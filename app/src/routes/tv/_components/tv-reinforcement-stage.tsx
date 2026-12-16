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
        <span className={`font-display text-[min(3.4vw,6.05vh)] font-bold uppercase ${ARMY_TEXT_CLASSES[player.color]}`}>{player.name} recebe</span>
        <span className="font-display text-[min(16vw,28.48vh)] leading-none font-bold text-brass tabular-nums">{breakdown.totalArmies}</span>
        <span className="font-display text-[min(2.4vw,4.27vh)] text-ink-muted uppercase">exércitos</span>
      </div>
      <ul className="flex flex-col gap-[1.6vh] text-[min(1.8vw,3.2vh)]">
        {lines.map((line) => (
          <li key={line.label} className="flex items-baseline gap-[1vw]">
            <span className="w-[5vw] text-right font-display text-[min(2.6vw,4.63vh)] font-bold text-brass tabular-nums">+{line.armies}</span>
            <span>
              {line.label}
              <span className="block text-[min(1.3vw,2.31vh)] text-ink-faint">{line.where}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
