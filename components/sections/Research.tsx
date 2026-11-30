'use client'

import { FileText, Microscope } from 'lucide-react'
import SectionHeading from '@/components/ui/SectionHeading'
import Reveal from '@/components/ui/Reveal'

const METRICS = [
  { label: 'Referenced studies', value: '14+' },
  { label: 'Pathways analyzed', value: '3' },
  { label: 'Targets identified', value: '2' },
]

export default function Research() {
  return (
    <section id="research" className="section-container">
      <SectionHeading index="06" eyebrow="Research" title="Published research." />

      <div className="grid gap-5 lg:grid-cols-3">
        <Reveal clip className="glass-card relative overflow-hidden p-8 md:p-10 lg:col-span-2">
          <div
            aria-hidden
            data-parallax="-0.35"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(127,167,255,0.35),transparent_65%)]"
          />
          <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.25em] text-[#7fa7ff]">
            <FileText className="h-3.5 w-3.5" /> Journal of Computational Biomedicine
          </p>
          <p className="mt-2 text-sm text-white/50">Atharv Dhore · 2025 · Independent Research</p>
          <h3 className="mt-5 font-display text-2xl font-bold leading-snug text-white md:text-3xl">
            Angiopoietin-1-Based Therapeutic Strategy to Counteract Hantavirus-Induced Vascular Permeability
          </h3>
          <p className="mt-5 leading-relaxed text-white/65">
            This paper proposes targeting the Ang-1/Tie2 signaling pathway to restore endothelial barrier function in
            hantavirus patients. The analysis highlights VEGF-mediated permeability, glycocalyx degradation, and bradykinin
            pathway involvement as key drivers of leakage, then evaluates how Ang-1 therapy could stabilize Tie2 activation
            and reduce vascular leakage.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-3">
            {METRICS.map((m) => (
              <div key={m.label} className="rounded-2xl bg-white/[0.05] p-4 shadow-[inset_1px_1px_0_rgba(255,255,255,0.12)]">
                <p className="font-display text-3xl font-bold text-white">{m.value}</p>
                <p className="mt-1 text-xs text-white/50">{m.label}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs text-white/40">
            Peer review pending; internal scoring indicates strong clarity and actionable therapy design.
          </p>
        </Reveal>

        <Reveal clip delay={0.1} className="glass-card flex flex-col p-8">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#ff4655]/15 text-[#ff4655] shadow-[inset_1px_1px_0_rgba(255,70,85,0.4)]">
            <Microscope className="h-6 w-6" />
          </span>
          <h4 className="mt-6 font-display text-xl font-bold text-white">Computational Biology Deep Learning</h4>
          <p className="mt-3 leading-relaxed text-white/65">
            Cancer protein inhibitor prediction using a deep learning model with 526K+ parameters. Focused on reducing
            experimental screening time through high-accuracy virtual screening.
          </p>
          <div className="mt-auto flex flex-wrap gap-2 pt-6">
            <span className="chip">526K+ params</span>
            <span className="chip">~97% accuracy</span>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
