import type { ReactNode } from 'react'
import { MaskText, Rule } from './Motion'

/**
 * Editorial section shell: a hairline, a running number, a large serif title and a side note.
 * Spacing between sections is deliberately much larger than spacing inside them.
 */
export default function Section({
  id,
  number,
  label,
  title,
  aside,
  children,
  className = '',
}: {
  id: string
  number: string
  label: string
  title: string
  aside?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`relative py-28 md:py-40 ${className}`}>
      <div className="wrap">
        <Rule />
        <div className="mt-5 grid grid-cols-12 gap-x-6 gap-y-6">
          <p className="meta col-span-6 md:col-span-3">
            <span className="text-paper">{number}</span>
            <span className="mx-2 text-paper-faint">/</span>
            {label}
          </p>
          {aside && <div className="meta col-span-6 text-right md:order-last md:col-span-3">{aside}</div>}
          <h2 id={`${id}-title`} className="display col-span-12 text-[clamp(2.9rem,7.2vw,7.5rem)] text-paper md:col-span-6">
            <MaskText text={title} />
          </h2>
        </div>
        <div className="mt-16 md:mt-24">{children}</div>
      </div>
    </section>
  )
}
