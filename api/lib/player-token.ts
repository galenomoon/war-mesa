import { createHash, randomBytes } from 'node:crypto'
import type { NextRequest } from 'next/server'
import { prisma } from './prisma'

export function hashPlayerToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

export function generatePlayerToken() {
  return randomBytes(32).toString('base64url')
}

export async function authenticateRoomPlayer(request: NextRequest, roomCode: string) {
  const match = (request.headers.get('authorization') ?? '').match(/^Bearer (.+)$/)
  if (!match) return null
  const player = await prisma.roomPlayer.findUnique({ where: { tokenHash: hashPlayerToken(match[1]) } })
  if (!player || player.roomCode !== roomCode) return null
  return player
}
