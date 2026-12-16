import { generateRoomCode } from '@war-mesa/core'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

const MAX_CODE_ATTEMPTS = 10

export async function POST() {
  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt++) {
    const code = generateRoomCode(Math.random)
    const created = await prisma.room.createMany({ data: [{ code }], skipDuplicates: true })
    if (created.count === 1) return NextResponse.json({ code }, { status: 201 })
  }
  return NextResponse.json({ error: 'Não achei um código livre agora. Tente de novo.' }, { status: 503 })
}
