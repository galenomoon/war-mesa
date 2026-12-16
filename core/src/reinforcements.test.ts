import { describe, expect, it } from 'vitest'
import { calculateReinforcements, explainInvalidTerritoryCount, sumContinentTerritories } from './calculate-reinforcements'
import {
  calculateCardTradeArmies,
  calculateOwnedCardTerritoryArmies,
  explainInvalidOwnedCardTerritories,
} from './calculate-card-trade-armies'

describe('reforço por territórios', () => {
  it('é metade dos territórios, com mínimo de 3', () => {
    expect(calculateReinforcements(4, []).totalArmies).toBe(3)
    expect(calculateReinforcements(15, []).totalArmies).toBe(7)
  })

  it('soma o bônus de cada continente dominado', () => {
    const reinforcements = calculateReinforcements(20, ['south-america', 'asia'])
    expect(reinforcements.territoryArmies).toBe(10)
    expect(reinforcements.continentBonuses).toEqual([
      { continentId: 'south-america', name: 'América do Sul', armies: 2 },
      { continentId: 'asia', name: 'Ásia', armies: 7 },
    ])
    expect(reinforcements.totalArmies).toBe(19)
  })

  it('explica um número de territórios impossível', () => {
    expect(explainInvalidTerritoryCount(0)).toMatch(/pelo menos 1/)
    expect(explainInvalidTerritoryCount(43)).toMatch(/42/)
    expect(explainInvalidTerritoryCount(1.5)).toMatch(/inteiro/)
    expect(explainInvalidTerritoryCount(12)).toBeNull()
  })

  it('soma os territórios dos continentes', () => {
    expect(sumContinentTerritories(['oceania', 'africa'])).toBe(10)
  })
})

describe('troca de cartas', () => {
  it('segue a tabela e depois sobe de 5 em 5', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8].map(calculateCardTradeArmies)).toEqual([4, 6, 8, 10, 12, 15, 20, 25])
  })

  it('dá 2 exércitos por carta com território seu', () => {
    expect(calculateOwnedCardTerritoryArmies(2)).toBe(4)
  })

  it('explica quantas cartas podem ter território seu', () => {
    expect(explainInvalidOwnedCardTerritories(4)).toMatch(/de 0 a 3/)
    expect(explainInvalidOwnedCardTerritories(-1)).toMatch(/de 0 a 3/)
    expect(explainInvalidOwnedCardTerritories(1)).toBeNull()
  })
})
