import { NextRequest, NextResponse } from 'next/server'
import { respondError, respondRoomNotFound, respondUnauthorized } from '@/lib/api-responses'
import { authenticateRoomPlayer } from '@/lib/player-token'
import { findRoomByRawCode } from '@/lib/read-room-code'

export async function GET(request: NextRequest, context: { params: Promise<{ code: string }> }) {
  const room = await findRoomByRawCode((await context.params).code)
  if (!room) return respondRoomNotFound()
  const player = await authenticateRoomPlayer(request, room.code)
  if (!player) return respondUnauthorized()
  if (!player.objectiveId) return respondError('Os objetivos são sorteados quando a partida começa.', 409)
  return NextResponse.json({ objectiveId: player.objectiveId })
}
