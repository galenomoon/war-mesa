import { findPlayerById, type FeedEntry, type RoomState } from '@war-mesa/core'
import { pluralizeArmies } from '../../../utils/pluralize-armies'

function readPlayerName(state: RoomState, playerId: string) {
  return findPlayerById(state, playerId)!.name
}

export function describeFeedEntry(state: RoomState, entry: FeedEntry) {
  if (entry.kind === 'turn') return `Rodada ${entry.round}: vez de ${readPlayerName(state, entry.playerId)}`
  if (entry.kind === 'setup') return 'Tabuleiro montado'
  if (entry.kind === 'attacks-finished') return `${readPlayerName(state, entry.playerId)} terminou os ataques`
  if (entry.kind === 'victory') return `${readPlayerName(state, entry.playerId)} venceu`
  if (entry.kind === 'reinforcements') return `${readPlayerName(state, entry.playerId)} recebeu ${pluralizeArmies(entry.breakdown.totalArmies)}`
  if (entry.kind === 'elimination') return `${readPlayerName(state, entry.playerId)} eliminou ${readPlayerName(state, entry.eliminatedPlayerId)}`
  const lost = entry.outcome.attackerArmiesBefore - entry.outcome.attackerArmiesAfter
  const killed = entry.outcome.defenderArmiesBefore - entry.outcome.defenderArmiesAfter
  const result = entry.outcome.conquered ? ' e conquistou' : ''
  return `${readPlayerName(state, entry.attackerPlayerId)} atacou ${readPlayerName(state, entry.defenderPlayerId)}: perdeu ${lost}, derrubou ${killed}${result}`
}
