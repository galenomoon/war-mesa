import { describe, expect, it } from 'vitest'
import { compareBattleDice } from './compare-battle-dice'
import { countAttackerDice, countDefenderDice } from './count-battle-dice'
import { calculateMaxArmiesToMove, explainInvalidBattle, fightBattle } from './fight-battle'
import { rollDice } from './roll-dice'
import { calculateConquestProbability } from './calculate-conquest-probability'
import { createDiceRandom } from './test-random'

describe('dados por lado', () => {
  it('o ataque deixa sempre 1 exército para trás e rola no máximo 3', () => {
    expect([1, 2, 3, 4, 10].map(countAttackerDice)).toEqual([0, 1, 2, 3, 3])
  })

  it('a defesa rola um dado por exército, até 3', () => {
    expect([0, 1, 2, 3, 8].map(countDefenderDice)).toEqual([0, 1, 2, 3, 3])
  })
})

describe('rolagem', () => {
  it('devolve os dados do maior para o menor', () => {
    expect(rollDice(3, createDiceRandom([2, 6, 4]))).toEqual([6, 4, 2])
  })
})

describe('comparação dos dados', () => {
  it('compara maior com maior e o empate fica com a defesa', () => {
    expect(compareBattleDice([6, 4, 3], [5, 4])).toEqual({ attackerLosses: 1, defenderLosses: 1 })
  })

  it('ordena dados que chegam fora de ordem', () => {
    expect(compareBattleDice([1, 6], [5, 2])).toEqual({ attackerLosses: 1, defenderLosses: 1 })
  })

  it('só compara a quantidade do lado com menos dados', () => {
    expect(compareBattleDice([6], [1, 1, 1])).toEqual({ attackerLosses: 0, defenderLosses: 1 })
  })
})

describe('batalha', () => {
  it('explica por que não dá para atacar', () => {
    expect(explainInvalidBattle(1, 3)).toMatch(/pelo menos 2/)
    expect(explainInvalidBattle(4, 0)).toMatch(/defensor/)
    expect(explainInvalidBattle(2.5, 1)).toMatch(/inteiro/)
    expect(explainInvalidBattle(2, 1)).toBeNull()
  })

  it('recusa uma batalha impossível', () => {
    expect(() => fightBattle(1, 1, 'single-roll', Math.random)).toThrow(/pelo menos 2/)
  })

  it('rola uma vez no modo de rolagem única', () => {
    const outcome = fightBattle(4, 2, 'single-roll', createDiceRandom([6, 5, 1, 4, 4]))
    expect(outcome).toEqual({
      rounds: [{ attackerDice: [6, 5, 1], defenderDice: [4, 4], attackerLosses: 0, defenderLosses: 2 }],
      attackerArmiesBefore: 4,
      defenderArmiesBefore: 2,
      attackerArmiesAfter: 4,
      defenderArmiesAfter: 0,
      conquered: true,
    })
  })

  it('no modo até o fim, para quando o ataque fica com 1 exército', () => {
    const outcome = fightBattle(3, 5, 'until-end', createDiceRandom([1]))
    expect(outcome.attackerArmiesAfter).toBe(1)
    expect(outcome.defenderArmiesAfter).toBe(5)
    expect(outcome.conquered).toBe(false)
    expect(outcome.rounds).toHaveLength(1)
  })

  it('no modo até o fim, segue rolando até conquistar', () => {
    const outcome = fightBattle(10, 6, 'until-end', createDiceRandom([6, 6, 6, 1, 1, 1]))
    expect(outcome.rounds).toHaveLength(2)
    expect(outcome.conquered).toBe(true)
    expect(outcome.attackerArmiesAfter).toBe(10)
  })
})

describe('chance de conquista', () => {
  it('é certa quando a defesa já não tem exércitos e nula quando o ataque não pode atacar', () => {
    expect(calculateConquestProbability(5, 0)).toBe(1)
    expect(calculateConquestProbability(1, 3)).toBe(0)
  })

  it('bate com a conta exata de 1 dado contra 1 dado', () => {
    expect(calculateConquestProbability(2, 1)).toBeCloseTo(15 / 36, 10)
  })

  it('cresce com mais atacantes', () => {
    const fewer = calculateConquestProbability(4, 3)
    const more = calculateConquestProbability(10, 3)
    expect(more).toBeGreaterThan(fewer)
    expect(more).toBeLessThan(1)
  })
})

describe('exércitos a mover depois de conquistar', () => {
  it('é no máximo o número de dados do último ataque', () => {
    expect(calculateMaxArmiesToMove(fightBattle(8, 1, 'single-roll', createDiceRandom([6, 6, 6, 1])))).toBe(3)
  })

  it('nunca deixa o território de origem vazio', () => {
    expect(calculateMaxArmiesToMove(fightBattle(2, 1, 'single-roll', createDiceRandom([6, 1])))).toBe(1)
  })
})
