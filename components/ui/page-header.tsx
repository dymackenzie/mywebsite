import type { ReactNode } from 'react'
import { Words } from '@/components/ui/words'

type PageHeaderProps = {
  /** Large serif page title. */
  title: string
  /** Optional quiet line beneath the title. */
  lead?: string
  /** Optional right-aligned mono meta (e.g. a count). */
  meta?: ReactNode
  /** Optional control after the meta (e.g. search). */
  action?: ReactNode
}

/**
 * The shared editorial masthead for inner pages: an oversized serif title,
 * and an optional lead/meta. Keeps every route in the same "field notes"
 * voice as the home page.
 */
export function PageHeader({ title, lead, meta, action }: PageHeaderProps) {
  return (
    <header className="mb-16">
      <div className="flex items-end justify-between gap-4">
        <h1 className="font-serif text-4xl font-semibold leading-none text-ink sm:text-5xl">
          <Words text={title} />
        </h1>
        {(meta || action) && (
          <div className="flex shrink-0 items-center gap-5 pb-1">
            {meta && <span className="field-note text-ink-faint">{meta}</span>}
            {action}
          </div>
        )}
      </div>

      {lead && (
        <p className="mt-4 max-w-xl text-ink-muted">
          <Words text={lead} />
        </p>
      )}
    </header>
  )
}
