import { Minus, Plus } from 'lucide-react'

type NumberStepperProps = {
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}

export function NumberStepper({ label, value, min, max, onChange }: NumberStepperProps) {
  const buttonClass =
    'flex size-12 items-center justify-center rounded-xl bg-panel-raised text-ink active:bg-panel-active disabled:opacity-30'
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium tracking-wide text-ink-muted uppercase">{label}</span>
      <div className="flex items-center gap-2">
        <button type="button" aria-label={`Diminuir ${label}`} className={buttonClass} disabled={value <= min} onClick={() => onChange(value - 1)}>
          <Minus size={20} />
        </button>
        <output aria-label={label} className="min-w-12 text-center font-display text-4xl font-bold tabular-nums">
          {value}
        </output>
        <button type="button" aria-label={`Aumentar ${label}`} className={buttonClass} disabled={value >= max} onClick={() => onChange(value + 1)}>
          <Plus size={20} />
        </button>
      </div>
    </div>
  )
}
