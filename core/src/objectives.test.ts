import { describe, expect, it } from 'vitest'
import { dealObjectives, describeObjective, findObjectiveById, OBJECTIVES, resolveEffectiveObjective, shuffle } from './objectives'

describe('objetivos', () => {
  it('tem os 14 objetivos do jogo', () => {
    expect(OBJECTIVES).toHaveLength(14)
    expect(new Set(OBJECTIVES.map((objective) => objective.id)).size).toBe(14)
  })

  it('descreve cada tipo de objetivo', () => {
    expect(describeObjective(findObjectiveById('asia-africa'))).toBe('Conquistar na totalidade Ásia e África.')
    expect(describeObjective(findObjectiveById('europe-oceania-plus-one'))).toBe(
      'Conquistar na totalidade Europa, Oceania e mais um terceiro continente à sua escolha.',
    )
    expect(describeObjective(findObjectiveById('territories-24'))).toBe('Conquistar 24 territórios à sua escolha.')
    expect(describeObjective(findObjectiveById('territories-18-two-armies'))).toBe(
      'Conquistar 18 territórios e ocupar cada um deles com pelo menos 2 exércitos.',
    )
    expect(describeObjective(findObjectiveById('destroy-green'))).toBe('Destruir totalmente os exércitos verdes.')
  })

  it('recusa um objetivo desconhecido', () => {
    expect(() => findObjectiveById('nada')).toThrow(/desconhecido/)
  })

  it('distribui objetivos diferentes para cada jogador', () => {
    const dealt = dealObjectives(['a', 'b', 'c'], ['red', 'blue', 'green'], Math.random)
    expect(new Set(dealt.values()).size).toBe(3)
  })

  it('tira do sorteio os objetivos de destruir cores que não estão no jogo', () => {
    for (let attempt = 0; attempt < 50; attempt += 1) {
      const dealt = [...dealObjectives(['a', 'b', 'c'], ['red', 'blue', 'green'], Math.random).values()]
      expect(dealt.filter((id) => ['destroy-yellow', 'destroy-black', 'destroy-white'].includes(id))).toEqual([])
    }
  })

  it('embaralha sem perder itens', () => {
    expect(shuffle([1, 2, 3, 4], () => 0).sort()).toEqual([1, 2, 3, 4])
  })
})

describe('objetivo efetivo', () => {
  const destroyBlue = findObjectiveById('destroy-blue')
  const context = { ownColor: 'red' as const, colorsInGame: ['red', 'blue', 'green'] as const, eliminations: [] }

  it('mantém objetivos que não são de destruir', () => {
    const objective = findObjectiveById('asia-africa')
    expect(resolveEffectiveObjective(objective, context)).toEqual({ objective, replacedBecause: null })
  })

  it('mantém o destruir quando o alvo está vivo', () => {
    expect(resolveEffectiveObjective(destroyBlue, context).replacedBecause).toBeNull()
  })

  it('vira 24 territórios quando o alvo é você', () => {
    const resolved = resolveEffectiveObjective(destroyBlue, { ...context, ownColor: 'blue' })
    expect(resolved.objective.id).toBe('territories-24')
    expect(resolved.replacedBecause).toBe('Você é o Azul.')
  })

  it('vira 24 territórios quando ninguém joga com a cor', () => {
    expect(resolveEffectiveObjective(destroyBlue, { ...context, colorsInGame: ['red', 'green'] }).replacedBecause).toBe('Ninguém joga com o Azul.')
  })

  it('vira 24 territórios quando outro elimina o alvo, mas não quando é você', () => {
    const eliminatedByGreen = resolveEffectiveObjective(destroyBlue, {
      ...context,
      eliminations: [{ eliminatedColor: 'blue', eliminatedByColor: 'green' }],
    })
    expect(eliminatedByGreen.replacedBecause).toBe('O Azul foi eliminado pelo Verde.')
    const eliminatedByMe = resolveEffectiveObjective(destroyBlue, {
      ...context,
      eliminations: [{ eliminatedColor: 'blue', eliminatedByColor: 'red' }],
    })
    expect(eliminatedByMe.replacedBecause).toBeNull()
  })
})
