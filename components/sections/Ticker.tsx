import { honors } from '@/lib/content'

/** A slow band of distinctions between the hero and the first section. Pauses on hover. */
export default function Ticker() {
  const items = honors.flatMap((g) => g.items).slice(0, 12)
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((h) => (
        <li key={h.title} className="flex items-center whitespace-nowrap">
          <span className="font-serif text-3xl italic text-paper md:text-5xl">{h.rank}</span>
          <span className="ml-4 text-sm text-paper-dim md:text-base">{h.title}</span>
          <span aria-hidden className="mx-10 inline-block h-1.5 w-1.5 rotate-45 bg-accent md:mx-14" />
        </li>
      ))}
    </ul>
  )
  return (
    <div className="ticker-wrap relative overflow-hidden border-y border-rule py-7 md:py-9" aria-label="Selected distinctions">
      <div className="ticker flex w-max" style={{ ['--ticker-speed' as string]: '70s' }}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}
