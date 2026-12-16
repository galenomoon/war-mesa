import { NextResponse } from 'next/server'
import { respondError } from './api-responses'
import { appendRoomEvent, RejectedRoomEventError, type SequencedRoomEvent } from './room-events-repository'

export async function respondWithAppendedEvent(
  roomCode: string,
  buildEvent: Parameters<typeof appendRoomEvent>[1],
  buildBody: (sequencedEvent: SequencedRoomEvent) => object = (sequencedEvent) => sequencedEvent,
) {
  try {
    const sequencedEvent = await appendRoomEvent(roomCode, buildEvent)
    return NextResponse.json(buildBody(sequencedEvent), { status: 201 })
  } catch (error) {
    if (error instanceof RejectedRoomEventError) return respondError(error.message, 409)
    throw error
  }
}
