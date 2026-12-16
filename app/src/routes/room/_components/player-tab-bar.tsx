import { Crosshair, Flag, Shield } from 'lucide-react'
import type { PlayerTab } from '../_constants/player-tabs'

const TAB_ITEMS = [
  { tab: 'battle', label: 'Batalha', Icon: Crosshair },
  { tab: 'reinforcements', label: 'Reforço', Icon: Shield },
  { tab: 'objective', label: 'Objetivo', Icon: Flag },
] as const

type PlayerTabBarProps = { activeTab: PlayerTab; onSelectTab: (tab: PlayerTab) => void }

export function PlayerTabBar({ activeTab, onSelectTab }: PlayerTabBarProps) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-3 border-t border-line bg-panel pb-[env(safe-area-inset-bottom)]">
      {TAB_ITEMS.map(({ tab, label, Icon }) => (
        <button
          key={tab}
          type="button"
          aria-current={activeTab === tab ? 'page' : undefined}
          onClick={() => onSelectTab(tab)}
          className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium ${activeTab === tab ? 'text-brass' : 'text-ink-faint'}`}
        >
          <Icon size={22} />
          {label}
        </button>
      ))}
    </nav>
  )
}
