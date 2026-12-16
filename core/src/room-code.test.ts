import { describe, expect, it } from 'vitest'
import { generateRoomCode, isValidRoomCode, normalizeRoomCode } from './generate-room-code'

describe('código da sala', () => {
  it('gera 4 caracteres sem letras confusas', () => {
    const code = generateRoomCode(Math.random)
    expect(isValidRoomCode(code)).toBe(true)
  })

  it('normaliza o que a pessoa digita', () => {
    expect(normalizeRoomCode(' ab3k ')).toBe('AB3K')
  })

  it('recusa códigos com tamanho ou letras erradas', () => {
    expect(isValidRoomCode('ABC')).toBe(false)
    expect(isValidRoomCode('AB0K')).toBe(false)
  })
})
