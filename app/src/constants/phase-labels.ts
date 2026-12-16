import type { TurnPhase } from '@war-mesa/core'

export const PHASE_ACTIVITY_LABELS: Record<TurnPhase, string> = {
  reinforce: 'recebendo reforços',
  attack: 'atacando',
  regroup: 'remanejando',
  finish: 'passando a vez',
}
