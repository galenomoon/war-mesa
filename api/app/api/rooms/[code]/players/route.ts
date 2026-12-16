import { randomUUID } from 'node:crypto'
import type { NextRequest } from 'next/server'
import { respondOutdatedApp, respondRoomNotFound } from '@/lib/api-responses'
import { generatePlayerToken, hashPlayerToken } from '@/lib/player-token'
import { findRoomByRawCode } from '@/lib/read-room-code'
import { respondWithAppendedEvent } from '@/lib/respond-with-appended-event'
import { joinRoomSchema } from '@/lib/room-request-schemas'

export async function POST(request: NextRequest, context: { params: Promise<{ code: string }> }) {
  const room = await findRoomByRawCode((await context.params).code)
  if (!room) return respondRoomNotFound()
  const parsed = joinRoomSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return respondOutdatedApp()
  const playerId = randomUUID()
  const playerToken = generatePlayerToken()
  return respondWithAppendedEvent(
    room.code,
    async (_, transaction) => {
      await transaction.roomPlayer.create({ data: { id: playerId, roomCode: room.code, tokenHash: hashPlayerToken(playerToken) } })
      return { id: parsed.data.eventId, type: 'player-joined', playerId, name: parsed.data.name.trim(), color: parsed.data.color }
    },
    (sequencedEvent) => ({ playerId, playerToken, event: sequencedEvent }),
  )
}
