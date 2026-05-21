'use client'

export default function Research() {
  return (
    <section id="research" className="py-16 bg-white dark:bg-gray-800">
      <div className="max-w-5xl mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-8">Published Research</h2>

        <div className="bg-white dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-lg">
          <p className="text-xs uppercase tracking-[0.3em] text-gray-500 dark:text-gray-400">
            Journal of Computational Biomedicine
          </p>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            Atharv Dhore · 2025 · Independent Research
          </p>
          <h3 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
            Angiopoietin-1-Based Therapeutic Strategy to Counteract Hantavirus-Induced Vascular Permeability
          </h3>
          <p className="mt-4 text-gray-700 dark:text-gray-300">
            This paper proposes targeting the Ang-1/Tie2 signaling pathway to restore endothelial
            barrier function in hantavirus patients. The analysis highlights VEGF-mediated permeability,
            glycocalyx degradation, and bradykinin pathway involvement as key drivers of leakage, then
            evaluates how Ang-1 therapy could stabilize Tie2 activation and reduce vascular leakage.
          </p>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Referenced Studies</p>
              <p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white">14+</p>
            </div>
            <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Pathways Analyzed</p>
              <p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white">3</p>
            </div>
            <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Targets Identified</p>
              <p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white">2</p>
            </div>
          </div>
          <p className="mt-6 text-xs text-gray-500 dark:text-gray-400">
            Peer review pending; internal scoring indicates strong clarity and actionable therapy design.
          </p>
        </div>

        <div className="mt-8 bg-white dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-lg">
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white">Computational Biology Deep Learning</h4>
          <p className="mt-3 text-gray-700 dark:text-gray-300">
            Cancer protein inhibitor prediction using a deep learning model with 526K+ parameters.
            Focused on reducing experimental screening time through high-accuracy virtual screening.
          </p>
        </div>
      </div>
    </section>
  )
}

