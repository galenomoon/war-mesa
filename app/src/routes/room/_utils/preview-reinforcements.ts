import { applyRoomEvent, explainRejectedEvent, type RoomEvent, type RoomState } from '@war-mesa/core'

type ReinforcementsEvent = Extract<RoomEvent, { type: 'reinforcements-announced' }>

export function previewReinforcements(state: RoomState, event: ReinforcementsEvent) {
  const rejectedReason = explainRejectedEvent(state, event)
  if (rejectedReason) return { rejectedReason, breakdown: null }
  const lastEntry = applyRoomEvent(state, event).feed.at(-1)
  if (lastEntry?.kind !== 'reinforcements') return { rejectedReason: null, breakdown: null }
  return { rejectedReason: null, breakdown: lastEntry.breakdown }
}
