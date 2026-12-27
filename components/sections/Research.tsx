import Section from '@/components/ui/Section'
import { Rise } from '@/components/ui/Motion'
import { publications } from '@/lib/content'

export default function Research() {
  return (
    <Section id="research" number="02" label="Research" title="Published, with citations." aside={`${publications.length} papers · 2026`}>
      <ol className="border-t border-rule">
        {publications.map((p, i) => (
          <li key={p.title} className="group border-b border-rule">
            <Rise className="grid grid-cols-12 gap-x-6 gap-y-5 py-12 md:py-16">
              <p className="col-span-3 font-serif text-5xl italic leading-none text-paper-faint transition-colors duration-700 group-hover:text-accent md:col-span-2 md:text-7xl">
                {String(i + 1).padStart(2, '0')}
              </p>
              <div className="col-span-12 md:col-span-7">
                <p className="meta">{p.venue}</p>
                <h3 className="mt-4 font-serif text-[clamp(1.6rem,2.6vw,2.6rem)] leading-[1.08] tracking-[-0.01em] text-paper transition-transform duration-700 ease-out group-hover:translate-x-2">
                  {p.title}
                </h3>
                <p className="mt-3 text-sm text-paper-dim">{p.role}</p>
                <p className="mt-6 max-w-[62ch] leading-relaxed text-paper/80">{p.summary}</p>
              </div>
              <div className="col-span-12 flex flex-row flex-wrap items-end justify-between gap-4 md:col-span-3 md:flex-col md:items-end md:justify-between md:text-right">
                <ul className="meta flex flex-wrap gap-x-3 md:flex-col md:items-end md:gap-1">
                  {p.meta.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
                <a href={p.link.href} target="_blank" rel="noopener noreferrer" className="ulink text-sm text-paper" data-cursor="Read">
                  {p.link.label} ↗
                </a>
              </div>
            </Rise>
          </li>
        ))}
      </ol>
    </Section>
  )
}
