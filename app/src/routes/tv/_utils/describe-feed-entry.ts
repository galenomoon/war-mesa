import { findPlayerById, type FeedEntry, type RoomState } from '@war-mesa/core'
import { pluralizeArmies } from '../../../utils/pluralize-armies'

export function describeFeedEntry(state: RoomState, entry: FeedEntry) {
  if (entry.kind === 'turn') return `Rodada ${entry.round}: vez de ${findPlayerById(state, entry.playerId)!.name}`
  if (entry.kind === 'reinforcements') return `${findPlayerById(state, entry.playerId)!.name} recebe ${pluralizeArmies(entry.breakdown.totalArmies)}`
  if (entry.kind === 'elimination') {
    return `${findPlayerById(state, entry.playerId)!.name} eliminou ${findPlayerById(state, entry.eliminatedPlayerId)!.name}`
  }
  const attacker = findPlayerById(state, entry.attackerPlayerId)!.name
  const defender = findPlayerById(state, entry.defenderPlayerId)!.name
  const lost = entry.outcome.attackerArmiesBefore - entry.outcome.attackerArmiesAfter
  const killed = entry.outcome.defenderArmiesBefore - entry.outcome.defenderArmiesAfter
  const result = entry.outcome.conquered ? ' e conquistou' : ''
  return `${attacker} atacou ${defender}: perdeu ${lost}, derrubou ${killed}${result}`
}
