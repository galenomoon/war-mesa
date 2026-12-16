export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const ROOM_CODE_LENGTH = 4

export function generateRoomCode(random: () => number) {
  return Array.from({ length: ROOM_CODE_LENGTH }, () => ROOM_CODE_ALPHABET[Math.floor(random() * ROOM_CODE_ALPHABET.length)]).join('')
}

export function normalizeRoomCode(rawCode: string) {
  return rawCode.trim().toUpperCase()
}

export function isValidRoomCode(code: string) {
  return code.length === ROOM_CODE_LENGTH && [...code].every((character) => ROOM_CODE_ALPHABET.includes(character))
}
