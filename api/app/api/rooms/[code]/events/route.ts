import { NextRequest, NextResponse } from 'next/server'
import { respondError, respondOutdatedApp, respondRoomNotFound, respondUnauthorized } from '@/lib/api-responses'
import { authenticateRoomPlayer } from '@/lib/player-token'
import { findRoomByRawCode } from '@/lib/read-room-code'
import { respondWithAppendedEvent } from '@/lib/respond-with-appended-event'
import { listRoomEventsAfter } from '@/lib/room-events-repository'
import { playerSubmittedEventSchema } from '@/lib/room-request-schemas'

type RoomRouteContext = { params: Promise<{ code: string }> }

export async function GET(request: NextRequest, context: RoomRouteContext) {
  const room = await findRoomByRawCode((await context.params).code)
  if (!room) return respondRoomNotFound()
  const afterSequence = Number(request.nextUrl.searchParams.get('after') ?? 0)
  const events = await listRoomEventsAfter(room.code, Number.isFinite(afterSequence) ? afterSequence : 0)
  return NextResponse.json({ events })
}

export async function POST(request: NextRequest, context: RoomRouteContext) {
  const room = await findRoomByRawCode((await context.params).code)
  if (!room) return respondRoomNotFound()
  const player = await authenticateRoomPlayer(request, room.code)
  if (!player) return respondUnauthorized()
  const parsed = playerSubmittedEventSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return respondOutdatedApp()
  if (parsed.data.playerId !== player.id) return respondError('Só dá para registrar jogadas em seu próprio nome.', 403)
  if (parsed.data.type === 'game-won' && parsed.data.objectiveId !== player.objectiveId) {
    return respondError('A vitória precisa ser pelo seu próprio objetivo.', 403)
  }
  return respondWithAppendedEvent(room.code, () => parsed.data)
}
