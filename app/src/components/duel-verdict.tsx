import type { DiceDuel } from '@war-mesa/core'
import { ChevronLeft, ChevronRight } from 'lucide-react'

type DuelVerdictProps = { duel: DiceDuel | null; revealed: boolean; size: 'tv' | 'phone' }

const VERDICT_TEXT_CLASSES = { tv: 'text-[min(1.4vw,2.49vh)]', phone: 'text-xs' }
const ICON_SIZES = { tv: 40, phone: 20 }

export function DuelVerdict({ duel, revealed, size }: DuelVerdictProps) {
  if (!duel) return <span />
  if (!revealed) return <span className={`text-center font-display text-ink-faint ${VERDICT_TEXT_CLASSES[size]}`}>×</span>
  const attackerWon = duel.winner === 'attacker'
  return (
    <span className={`animate-loss-pop flex items-center justify-center gap-1 font-display font-bold uppercase ${attackerWon ? 'text-attack-die' : 'text-defense-die'} ${VERDICT_TEXT_CLASSES[size]}`}>
      {attackerWon && <ChevronLeft size={ICON_SIZES[size]} />}
      {attackerWon ? 'ataque' : duel.attackerDie === duel.defenderDie ? 'empate: defesa' : 'defesa'}
      {!attackerWon && <ChevronRight size={ICON_SIZES[size]} />}
    </span>
  )
}
