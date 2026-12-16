import type { ButtonHTMLAttributes } from 'react'

type ActionButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'brass' | 'quiet' | 'alert' }

const TONE_CLASSES = {
  brass: 'bg-brass text-on-brass active:brightness-90',
  quiet: 'bg-panel-raised text-ink active:bg-panel-active',
  alert: 'bg-alert text-white active:brightness-90',
}

export function ActionButton({ tone = 'brass', className = '', type = 'button', ...buttonProps }: ActionButtonProps) {
  return (
    <button
      type={type}
      className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 font-display text-lg font-bold tracking-wide uppercase transition disabled:opacity-40 ${TONE_CLASSES[tone]} ${className}`}
      {...buttonProps}
    />
  )
}
