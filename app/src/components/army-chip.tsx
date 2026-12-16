import { PLAYER_COLOR_NAMES, type PlayerColor } from '@war-mesa/core'
import { ARMY_BACKGROUND_CLASSES } from '../constants/army-color-classes'

type ArmyChipProps = { color: PlayerColor; name?: string; className?: string }

export function ArmyChip({ color, name, className = 'text-sm' }: ArmyChipProps) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-medium ${ARMY_BACKGROUND_CLASSES[color]} ${className}`}>
      {name ?? PLAYER_COLOR_NAMES[color]}
    </span>
  )
}
