import { NextResponse } from 'next/server'

export function respondError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status })
}

export function respondUnauthorized() {
  return respondError('Este aparelho não está mais registrado nesta sala: entre de novo pelo código.', 401)
}

export function respondRoomNotFound() {
  return respondError('Nenhuma sala com esse código. Confira as 4 letras na TV.', 404)
}

export function respondOutdatedApp() {
  return respondError('O aparelho enviou dados num formato inesperado. Atualize o app.', 400)
}
