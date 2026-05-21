import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Gaang Terminal',
  robots: { index: false, follow: false },
}

export default function GaangPage() {
  return (
    <main className="min-h-screen bg-[#0D1117] text-[#E8E6E1] px-6 py-16">
      <div className="mx-auto max-w-3xl rounded-2xl border border-white/10 bg-white/5 p-8 font-mono">
        <p className="text-sm uppercase tracking-[0.3em] text-[#4FC3F7]">secret terminal</p>
        <h1 className="mt-4 text-2xl font-semibold">Team Gaang = Atharv&apos;s Strengths</h1>
        <div className="mt-6 space-y-3 text-sm leading-7">
          <p><span className="text-[#81C784]">Aang</span> — Vision: big-picture research goals and experimentation.</p>
          <p><span className="text-[#81C784]">Katara</span> — Strategy: planning, iteration, and leading teams.</p>
          <p><span className="text-[#81C784]">Sokka</span> — Humor: creative problem solving under pressure.</p>
          <p><span className="text-[#81C784]">Zuko</span> — Grit: persistence through tough debugging and long projects.</p>
          <p><span className="text-[#81C784]">Toph</span> — Code: fearless building and shipping.</p>
        </div>
      </div>
    </main>
  )
}

