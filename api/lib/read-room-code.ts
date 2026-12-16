import { isValidRoomCode, normalizeRoomCode } from '@war-mesa/core'
import { prisma } from './prisma'

export async function findRoomByRawCode(rawCode: string) {
  const code = normalizeRoomCode(rawCode)
  if (!isValidRoomCode(code)) return null
  return prisma.room.findUnique({ where: { code } })
}
