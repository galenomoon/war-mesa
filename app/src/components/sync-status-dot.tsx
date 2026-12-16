import type { RoomSyncStatus } from '../hooks/use-room-sync'

const STATUS_LABELS: Record<RoomSyncStatus, string> = {
  connecting: 'Conectando',
  online: 'Sincronizado',
  offline: 'Sem conexão: jogadas ficam guardadas',
}

const STATUS_DOT_CLASSES: Record<RoomSyncStatus, string> = {
  connecting: 'bg-ink-faint',
  online: 'bg-ok',
  offline: 'bg-alert',
}

type SyncStatusDotProps = { status: RoomSyncStatus; pendingCount: number }

export function SyncStatusDot({ status, pendingCount }: SyncStatusDotProps) {
  const pendingLabel = pendingCount > 0 ? ` · ${pendingCount} na fila` : ''
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted" title={STATUS_LABELS[status]}>
      <span className={`size-2 rounded-full ${STATUS_DOT_CLASSES[status]}`} />
      {status === 'offline' ? 'Offline' : ''}
      {pendingLabel}
    </span>
  )
}
