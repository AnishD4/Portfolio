import { SITE, SITE_URL } from './site'
import { education, experience, honors, leadership, projects, publications, skills } from './content'

/**
 * /llms.txt (https://llmstxt.org): a plain-Markdown summary of the site for AI assistants and answer
 * engines, built from the same content as the pages. `full` adds every detail for /llms-full.txt.
 */
export function llmsText(full = false) {
  const L: string[] = []
  L.push(`# ${SITE.name}`, '')
  L.push(`> ${SITE.description}`, '')
  L.push(
    `${SITE.name} (also known as Anish Dhore) is a student at ${education.school} in Aldie, Virginia, in the ${education.program} (${education.pathway}), GPA ${education.gpa}, graduating ${education.graduation}. Atharv works on machine learning for biology and medicine, publishes research, and competes in cybersecurity and programming.`,
    ''
  )
  L.push('## Key pages', '')
  L.push(`- [Portfolio home](${SITE_URL}/): profile, research, projects, experience, recognition and contact`)
  L.push(`- [Résumé (PDF)](${SITE_URL}${SITE.resume}): one-page résumé, updated December 2026`)
  L.push(`- [Full details for LLMs](${SITE_URL}/llms-full.txt): everything on this page, expanded`)
  L.push(`- [GitHub](${SITE.links.github}) · [LinkedIn](${SITE.links.linkedin})`, '')

  L.push('## Publications', '')
  for (const p of publications) {
    L.push(`- [${p.title}](${p.link.href}): ${p.venue}. ${p.role}.${full ? ` ${p.summary}` : ''}`)
  }
  L.push('')

  L.push('## Projects', '')
  for (const p of projects) {
    const figs = p.figures.map((f) => `${f.value} ${f.label}`).join(', ')
    L.push(`- **${p.title}** (${p.kind}, ${p.years})${figs ? ` — ${figs}` : ''}.${full ? ` ${p.summary}` : ''}`)
  }
  L.push('')

  L.push('## Experience', '')
  for (const r of experience) {
    L.push(`- **${r.role}**, ${r.org} (${r.years}, ${r.place})`)
    if (full) r.points.forEach((pt) => L.push(`  - ${pt}`))
  }
  for (const l of leadership) {
    L.push(`- **${l.title}**, ${l.org} (${l.years}) — ${l.figure.value} ${l.figure.label}`)
    if (full) l.points.forEach((pt) => L.push(`  - ${pt}`))
  }
  L.push('')

  L.push('## Recognition', '')
  for (const g of honors) L.push(`- ${g.group}: ${g.items.map((h) => `${h.rank} — ${h.title}`).join('; ')}`)
  L.push('')

  if (full) {
    L.push('## Skills', '')
    for (const g of skills) L.push(`- ${g.group}: ${g.items.join(', ')}`)
    L.push(`- Coursework: ${education.coursework.join(', ')}`)
    L.push(`- Certifications: ${education.certifications.join(', ')}`, '')
  }

  L.push('## Contact', '')
  L.push(`- Email: ${SITE.email}`)
  L.push(`- Location: ${SITE.location}, USA`, '')
  return L.join('\n')
}
