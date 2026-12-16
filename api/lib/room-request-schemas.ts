import { CONTINENTS, PLAYER_COLORS, type ContinentId } from '@war-mesa/core'
import { z } from 'zod'

const continentIds = CONTINENTS.map((continent) => continent.id) as [ContinentId, ...ContinentId[]]

const battleRoundSchema = z.object({
  attackerDice: z.array(z.number().int()),
  defenderDice: z.array(z.number().int()),
  attackerLosses: z.number().int(),
  defenderLosses: z.number().int(),
})

const battleOutcomeSchema = z.object({
  rounds: z.array(battleRoundSchema).max(200),
  attackerArmiesBefore: z.number().int(),
  defenderArmiesBefore: z.number().int(),
  attackerArmiesAfter: z.number().int(),
  defenderArmiesAfter: z.number().int(),
  conquered: z.boolean(),
})

const eventIdSchema = z.uuid()

export const playerSubmittedEventSchema = z.discriminatedUnion('type', [
  z.object({ id: eventIdSchema, type: z.literal('turn-ended'), playerId: z.string() }),
  z.object({ id: eventIdSchema, type: z.literal('setup-completed'), playerId: z.string() }),
  z.object({ id: eventIdSchema, type: z.literal('attacks-finished'), playerId: z.string() }),
  z.object({ id: eventIdSchema, type: z.literal('game-won'), playerId: z.string(), objectiveId: z.string() }),
  z.object({ id: eventIdSchema, type: z.literal('player-eliminated'), playerId: z.string(), eliminatedPlayerId: z.string() }),
  z.object({
    id: eventIdSchema,
    type: z.literal('battle-fought'),
    playerId: z.string(),
    defenderPlayerId: z.string(),
    outcome: battleOutcomeSchema,
  }),
  z.object({
    id: eventIdSchema,
    type: z.literal('reinforcements-announced'),
    playerId: z.string(),
    territoryCount: z.number().int(),
    continentIds: z.array(z.enum(continentIds)).max(CONTINENTS.length),
    cardTrade: z.object({ ownedCardTerritories: z.number().int() }).nullable(),
  }),
])

export const joinRoomSchema = z.object({
  eventId: eventIdSchema,
  name: z.string(),
  color: z.enum(PLAYER_COLORS),
})

export const startGameSchema = z.object({ eventId: eventIdSchema })
