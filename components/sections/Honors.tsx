import Section from '@/components/ui/Section'
import { Rise } from '@/components/ui/Motion'
import { honors } from '@/lib/content'

export default function Honors() {
  const total = honors.reduce((n, g) => n + g.items.length, 0)
  return (
    <Section id="honors" number="06" label="Recognition" title="Rankings & results." aside={`${total} distinctions`}>
      <div className="grid grid-cols-1 gap-x-10 gap-y-16 md:grid-cols-2">
        {honors.map((g, gi) => (
          <Rise key={g.group} delay={(gi % 2) * 0.08}>
            <h3 className="meta flex items-baseline justify-between border-b border-rule-strong pb-3">
              <span className="text-paper">{g.group}</span>
              <span>{String(g.items.length).padStart(2, '0')}</span>
            </h3>
            <ul>
              {g.items.map((h) => (
                <li key={h.title} className="group grid grid-cols-[7.5rem_1fr] items-baseline gap-4 border-b border-rule py-5 md:grid-cols-[9rem_1fr]">
                  <span className="font-serif text-2xl italic text-paper transition-colors duration-500 group-hover:text-accent md:text-3xl">{h.rank}</span>
                  <span className="text-paper/80">{h.title}</span>
                </li>
              ))}
            </ul>
          </Rise>
        ))}
      </div>
    </Section>
  )
}
