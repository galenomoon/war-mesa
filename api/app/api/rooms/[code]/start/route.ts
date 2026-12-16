import { dealObjectives, rollForDealer, shuffle } from '@war-mesa/core'
import type { NextRequest } from 'next/server'
import { respondOutdatedApp, respondRoomNotFound, respondUnauthorized } from '@/lib/api-responses'
import { authenticateRoomPlayer } from '@/lib/player-token'
import { findRoomByRawCode } from '@/lib/read-room-code'
import { respondWithAppendedEvent } from '@/lib/respond-with-appended-event'
import { startGameSchema } from '@/lib/room-request-schemas'

export async function POST(request: NextRequest, context: { params: Promise<{ code: string }> }) {
  const room = await findRoomByRawCode((await context.params).code)
  if (!room) return respondRoomNotFound()
  const player = await authenticateRoomPlayer(request, room.code)
  if (!player) return respondUnauthorized()
  const parsed = startGameSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return respondOutdatedApp()
  return respondWithAppendedEvent(room.code, async (state, transaction) => {
      const turnOrder = shuffle(state.players.map((roomPlayer) => roomPlayer.id), Math.random)
      if (state.status === 'lobby' && turnOrder.length > 0) {
        const objectiveByPlayerId = dealObjectives(turnOrder, state.players.map((roomPlayer) => roomPlayer.color), Math.random)
        for (const [playerId, objectiveId] of objectiveByPlayerId) {
          await transaction.roomPlayer.update({ where: { id: playerId }, data: { objectiveId } })
        }
      }
      return { id: parsed.data.eventId, type: 'game-started', turnOrder, dealerRolls: rollForDealer(turnOrder, Math.random) }
  })
}
