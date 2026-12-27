import Section from '@/components/ui/Section'
import { Rise } from '@/components/ui/Motion'
import { education, skills } from '@/lib/content'

export default function Skills() {
  return (
    <Section id="skills" number="07" label="Toolkit & schooling" title="What I work with." aside="Updated Dec 2026">
      <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-5">
        {skills.map((g, i) => (
          <Rise key={g.group} delay={i * 0.05}>
            <h3 className="meta border-b border-rule pb-3 text-paper">{g.group}</h3>
            <ul className="mt-4 space-y-2 text-paper/80">
              {g.items.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </Rise>
        ))}
      </div>

      <div id="education" className="mt-28 grid grid-cols-12 gap-x-6 gap-y-10 border-t border-rule-strong pt-10 md:mt-36">
        <div className="col-span-12 md:col-span-5">
          <p className="meta">Education</p>
          <h3 className="display mt-6 text-[clamp(2.4rem,4vw,4rem)] text-paper">{education.school}</h3>
          <p className="mt-4 text-paper/80">{education.program}</p>
          <p className="mt-1 text-paper-dim">{education.pathway}</p>
          <dl className="mt-10 flex gap-14">
            <div>
              <dt className="meta">GPA</dt>
              <dd className="mt-1 font-serif text-4xl text-paper">{education.gpa}</dd>
            </div>
            <div>
              <dt className="meta">Graduating</dt>
              <dd className="mt-1 font-serif text-4xl text-paper">{education.graduation}</dd>
            </div>
          </dl>
        </div>
        <div className="col-span-12 sm:col-span-6 md:col-span-3 md:col-start-7">
          <p className="meta border-b border-rule pb-3 text-paper">Coursework</p>
          <ul className="mt-4 space-y-2 text-paper/80">
            {education.coursework.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
        <div className="col-span-12 sm:col-span-6 md:col-span-3">
          <p className="meta border-b border-rule pb-3 text-paper">Certifications</p>
          <ul className="mt-4 space-y-2 text-paper/80">
            {education.certifications.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  )
}
