import type { ReactNode } from 'react'

type StepShellProps = { title: string; hint?: string | null; children: ReactNode; footer: ReactNode }

export function StepShell({ title, hint, children, footer }: StepShellProps) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-5 p-4 pb-32">
        <div>
          <h1 className="font-display text-4xl leading-none font-bold uppercase">{title}</h1>
          {hint && <p className="mt-1 text-sm text-brass">{hint}</p>}
        </div>
        {children}
      </div>
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-ground/95 p-4 pb-[max(env(safe-area-inset-bottom),16px)] backdrop-blur">
        <div className="mx-auto flex max-w-md flex-col gap-2">{footer}</div>
      </div>
    </div>
  )
}
