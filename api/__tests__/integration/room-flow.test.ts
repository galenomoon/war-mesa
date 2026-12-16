import { randomUUID } from 'node:crypto'
import { NextRequest } from 'next/server'
import { fightBattle, type RoomEvent } from '@war-mesa/core'
import { POST as createRoom } from '@/app/api/rooms/route'
import { GET as listEvents, POST as submitEvent } from '@/app/api/rooms/[code]/events/route'
import { POST as joinRoom } from '@/app/api/rooms/[code]/players/route'
import { POST as startGame } from '@/app/api/rooms/[code]/start/route'
import { GET as readObjective } from '@/app/api/rooms/[code]/objective/route'

const hasDatabase = Boolean(process.env.TEST_DATABASE_URL)
if (!hasDatabase) console.warn('TEST_DATABASE_URL ausente: testes de integração da API pulados.')

function buildRequest(path: string, init: { method?: string; body?: unknown; token?: string } = {}) {
  const headers: Record<string, string> = { 'content-type': 'application/json' }
  if (init.token) headers.authorization = `Bearer ${init.token}`
  return new NextRequest(`http://localhost${path}`, {
    method: init.method ?? 'GET',
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  })
}

function withCode(code: string) {
  return { params: Promise.resolve({ code }) }
}

async function createRoomWithPlayers(colors: string[]) {
  const { code } = await (await createRoom()).json()
  const players: { playerId: string; playerToken: string }[] = []
  for (const [index, color] of colors.entries()) {
    const response = await joinRoom(
      buildRequest(`/api/rooms/${code}/players`, { method: 'POST', body: { eventId: randomUUID(), name: `Jogador ${index}`, color } }),
      withCode(code),
    )
    players.push(await response.json())
  }
  return { code: code as string, players }
}

describe.skipIf(!hasDatabase)('fluxo de uma sala', () => {
  it('recusa cor repetida e código inexistente', async () => {
    const { code } = await createRoomWithPlayers(['blue'])
    const repeated = await joinRoom(
      buildRequest(`/api/rooms/${code}/players`, { method: 'POST', body: { eventId: randomUUID(), name: 'Bia', color: 'blue' } }),
      withCode(code),
    )
    expect(repeated.status).toBe(409)
    expect((await repeated.json()).error).toBe('O Azul já foi escolhido por outro jogador.')
    const missing = await listEvents(buildRequest('/api/rooms/ZZZZ/events'), withCode('ZZZZ'))
    expect(missing.status).toBe(404)
  })

  it('começa a partida, sorteia objetivos secretos e só aceita jogadas de quem está na vez', async () => {
    const { code, players } = await createRoomWithPlayers(['blue', 'red', 'green'])
    const tooEarly = await readObjective(buildRequest(`/api/rooms/${code}/objective`, { token: players[0].playerToken }), withCode(code))
    expect(tooEarly.status).toBe(409)

    const started = await startGame(
      buildRequest(`/api/rooms/${code}/start`, { method: 'POST', body: { eventId: randomUUID() }, token: players[0].playerToken }),
      withCode(code),
    )
    expect(started.status).toBe(201)
    const turnOrder: string[] = (await started.json()).event.turnOrder

    const objectiveIds = await Promise.all(
      players.map(async (player) => {
        const response = await readObjective(buildRequest(`/api/rooms/${code}/objective`, { token: player.playerToken }), withCode(code))
        return (await response.json()).objectiveId
      }),
    )
    expect(new Set(objectiveIds).size).toBe(3)
    const anonymous = await readObjective(buildRequest(`/api/rooms/${code}/objective`), withCode(code))
    expect(anonymous.status).toBe(401)

    const current = players.find((player) => player.playerId === turnOrder[0])!
    const waiting = players.find((player) => player.playerId === turnOrder[1])!
    const post = (body: object, token: string) =>
      submitEvent(buildRequest(`/api/rooms/${code}/events`, { method: 'POST', body, token }), withCode(code))
    expect((await post({ id: randomUUID(), type: 'setup-completed', playerId: waiting.playerId }, waiting.playerToken)).status).toBe(201)
    const reinforce = (player: { playerId: string; playerToken: string }) =>
      post({ id: randomUUID(), type: 'reinforcements-announced', playerId: player.playerId, territoryCount: 14, continentIds: [], cardTrade: null }, player.playerToken)
    for (const playerId of turnOrder) {
      const player = players.find((candidate) => candidate.playerId === playerId)!
      expect((await reinforce(player)).status).toBe(201)
      expect((await post({ id: randomUUID(), type: 'turn-ended', playerId }, player.playerToken)).status).toBe(201)
    }
    expect((await reinforce(current)).status).toBe(201)
    const battle: RoomEvent = {
      id: randomUUID(),
      type: 'battle-fought',
      playerId: current.playerId,
      defenderPlayerId: waiting.playerId,
      outcome: fightBattle(5, 2, 'until-end', Math.random),
    }
    const accepted = await submitEvent(buildRequest(`/api/rooms/${code}/events`, { method: 'POST', body: battle, token: current.playerToken }), withCode(code))
    expect(accepted.status).toBe(201)
    const resent = await submitEvent(buildRequest(`/api/rooms/${code}/events`, { method: 'POST', body: battle, token: current.playerToken }), withCode(code))
    expect((await resent.json()).sequence).toBe((await accepted.json()).sequence)

    const impersonated = await submitEvent(
      buildRequest(`/api/rooms/${code}/events`, { method: 'POST', body: { ...battle, id: randomUUID() }, token: waiting.playerToken }),
      withCode(code),
    )
    expect(impersonated.status).toBe(403)
    const outOfTurn = await submitEvent(
      buildRequest(`/api/rooms/${code}/events`, {
        method: 'POST',
        body: { id: randomUUID(), type: 'turn-ended', playerId: waiting.playerId },
        token: waiting.playerToken,
      }),
      withCode(code),
    )
    expect(outOfTurn.status).toBe(409)

    const allEvents = await (await listEvents(buildRequest(`/api/rooms/${code}/events?after=0`), withCode(code))).json()
    expect(allEvents.events.map((entry: { event: RoomEvent }) => entry.event.type).slice(-2)).toEqual(['reinforcements-announced', 'battle-fought'])

    const wrongObjective = objectiveIds.find((objectiveId) => objectiveId !== objectiveIds[0])
    const falseVictory = await post({ id: randomUUID(), type: 'game-won', playerId: players[0].playerId, objectiveId: wrongObjective }, players[0].playerToken)
    expect(falseVictory.status).toBe(403)
    const victory = await post({ id: randomUUID(), type: 'game-won', playerId: players[0].playerId, objectiveId: objectiveIds[0] }, players[0].playerToken)
    expect(victory.status).toBe(201)
    const lastSequence = allEvents.events.at(-1).sequence
    const afterLast = await (await listEvents(buildRequest(`/api/rooms/${code}/events?after=${lastSequence}`), withCode(code))).json()
    expect(afterLast.events.map((entry: { event: RoomEvent }) => entry.event.type)).toEqual(['game-won'])
  })
})
