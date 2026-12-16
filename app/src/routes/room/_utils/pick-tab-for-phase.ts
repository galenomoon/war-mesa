import type { TurnPhase } from '@war-mesa/core'
import type { PlayerTab } from '../_constants/player-tabs'

export function pickTabForPhase(turnPhase: TurnPhase): PlayerTab | null {
  if (turnPhase === 'reinforce') return 'reinforcements'
  if (turnPhase === 'attack') return 'battle'
  return null
}
