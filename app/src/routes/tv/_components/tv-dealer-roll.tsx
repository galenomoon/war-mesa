import { findPlayerById, type RoomState } from '@war-mesa/core'
import { useEffect, useState } from 'react'
import { DieFace } from '../../../components/die-face'
import { ARMY_TEXT_CLASSES } from '../../../constants/army-color-classes'
import { useShufflingFaces } from '../../../hooks/use-shuffling-faces'

const SHUFFLE_DURATION_MS = 1800

export function TvDealerRoll({ state }: { state: RoomState }) {
  const finalRound = state.dealerRolls.at(-1)!
  const [rolling, setRolling] = useState(true)
  const shufflingFaces = useShufflingFaces(finalRound.length, rolling)

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setRolling(false), SHUFFLE_DURATION_MS)
    return () => window.clearTimeout(timeoutId)
  }, [])

  return (
    <div className="flex flex-col items-center gap-[1.5vh]">
      <p className="font-display text-[min(1.8vw,3.2vh)] tracking-widest text-ink-muted uppercase">
        Maior dado distribui{state.dealerRolls.length > 1 ? ' · deu empate, rolaram de novo' : ''}
      </p>
      <ul className="flex flex-wrap justify-center gap-[2.5vw]">
        {finalRound.map((roll, index) => {
          const player = findPlayerById(state, roll.playerId)!
          const isDealer = !rolling && roll.playerId === state.dealerPlayerId
          return (
            <li key={roll.playerId} className={`flex flex-col items-center gap-[0.8vh] transition ${!rolling && !isDealer ? 'opacity-40' : ''}`}>
              <DieFace
                value={rolling ? shufflingFaces[index] : roll.value}
                side={isDealer ? 'defense' : 'attack'}
                className={`size-[min(6vw,10.7vh)] ${rolling ? 'animate-die-shake' : ''} ${isDealer ? 'animate-pulse-ring rounded-[22%]' : ''}`}
              />
              <span className={`font-display text-[min(2vw,3.6vh)] font-bold uppercase ${ARMY_TEXT_CLASSES[player.color]}`}>{player.name}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
