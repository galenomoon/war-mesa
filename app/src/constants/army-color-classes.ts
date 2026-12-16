import type { PlayerColor } from '@war-mesa/core'

export const ARMY_BACKGROUND_CLASSES: Record<PlayerColor, string> = {
  blue: 'bg-army-blue text-white',
  yellow: 'bg-army-yellow text-on-brass',
  red: 'bg-army-red text-white',
  black: 'bg-army-black text-white ring-1 ring-ink-faint',
  white: 'bg-army-white text-ground',
  green: 'bg-army-green text-white',
}

export const ARMY_TEXT_CLASSES: Record<PlayerColor, string> = {
  blue: 'text-army-blue',
  yellow: 'text-army-yellow',
  red: 'text-army-red',
  black: 'text-ink-muted',
  white: 'text-army-white',
  green: 'text-army-green',
}

export const ARMY_BORDER_CLASSES: Record<PlayerColor, string> = {
  blue: 'border-army-blue',
  yellow: 'border-army-yellow',
  red: 'border-army-red',
  black: 'border-ink-faint',
  white: 'border-army-white',
  green: 'border-army-green',
}
