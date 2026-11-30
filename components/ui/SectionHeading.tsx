import Reveal from './Reveal'

export default function SectionHeading({
  index,
  eyebrow,
  title,
  intro,
}: {
  index: string
  eyebrow: string
  title: string
  intro?: string
}) {
  return (
    <Reveal className="mb-12 md:mb-16">
      <p className="eyebrow flex items-center gap-3">
        <span className="text-white/35">{index}</span>
        <span className="h-px w-8 bg-[#ff4655]/60" />
        {eyebrow}
      </p>
      <div data-parallax="0.07">
        <h2 className="section-title text-chrome mt-4">{title}</h2>
      </div>
      {intro && <p className="mt-4 max-w-2xl text-lg text-white/60">{intro}</p>}
    </Reveal>
  )
}
