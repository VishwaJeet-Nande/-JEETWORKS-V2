'use client'

export default function ResearchSection() {
  return (
    <section
      id="research"
      className="relative py-32 px-8 md:px-12"
    >
      <div className="max-w-7xl mx-auto">

        {/* Header */}

        <div className="mb-16">
          <p className="text-purple-400 uppercase tracking-[0.3em] text-sm">
            Research & Publications
          </p>

          <h2 className="text-5xl font-bold mt-4 text-white">
            Research Portfolio
          </h2>

          <p className="mt-6 text-white/60 max-w-3xl text-lg">
            Researching AI Systems, Governance Intelligence,
            Agentic AI, Decision Intelligence and Real World Applications.
          </p>
        </div>

        {/* Research Cards */}

        <div className="grid md:grid-cols-3 gap-6">

          {/* CivicMind */}

          <div className="rounded-3xl border border-purple-500/20 bg-black/40 backdrop-blur-sm p-8 hover:border-purple-500/40 transition-all">
            <h3 className="text-2xl font-bold text-white">
              CivicMind AI
            </h3>

            <p className="mt-4 text-white/60">
              AI-Powered Governance Intelligence Framework
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <span className="px-3 py-1 rounded-full bg-purple-500/10 text-purple-300 text-sm">
                Governance AI
              </span>

              <span className="px-3 py-1 rounded-full bg-purple-500/10 text-purple-300 text-sm">
                NLP
              </span>

              <span className="px-3 py-1 rounded-full bg-purple-500/10 text-purple-300 text-sm">
                Decision Intelligence
              </span>
            </div>

            <p className="mt-6 text-cyan-400">
              DOI Indexed Publication • 2025
            </p>

            <div className="flex gap-3 mt-8">
              <button
                onClick={() =>
                  window.open(
                    'https://doi.org/10.5281/zenodo.20353318',
                    '_blank'
                  )
                }
                className="px-4 py-2 rounded-xl border border-purple-500/30 text-white hover:border-purple-400"
              >
                View DOI
              </button>
            </div>
          </div>

          {/* ORCID */}

          <div className="rounded-3xl border border-purple-500/20 bg-black/40 backdrop-blur-sm p-8 hover:border-purple-500/40 transition-all">
            <h3 className="text-2xl font-bold text-white">
              ORCID Research Profile
            </h3>

            <p className="mt-4 text-white/60">
              Verified Researcher Identity
            </p>

            <p className="mt-6 text-cyan-400">
              0009-0005-6617-2272
            </p>

            <div className="mt-6 space-y-2 text-white/60">
              <p>AI Systems</p>
              <p>Decision Intelligence</p>
              <p>Governance Technology</p>
              <p>Applied Artificial Intelligence</p>
            </div>

            <button
              className="mt-8 px-4 py-2 rounded-xl border border-purple-500/30 text-white hover:border-purple-400"
              onClick={() =>
                window.open(
                  'https://orcid.org/0009-0005-6617-2272',
                  '_blank'
                )
              }
            >
              View ORCID
            </button>
          </div>

          {/* Future Research */}

          <div className="rounded-3xl border border-purple-500/20 bg-black/40 backdrop-blur-sm p-8 hover:border-purple-500/40 transition-all">
            <h3 className="text-2xl font-bold text-white">
              Research Pipeline
            </h3>

            <p className="mt-4 text-white/60">
              Ongoing AI Research & Product Development
            </p>

            <ul className="mt-6 space-y-3 text-white/80">
              <li>UrbanMindX</li>
              <li>Rigel AI</li>
              <li>LifeLink</li>
              <li>Academic Communication System</li>
              <li>Aegis AI</li>
            </ul>

            <p className="mt-8 text-cyan-400">
              Active Research Initiatives
            </p>
          </div>

        </div>

        {/* Stats */}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20">

          <div className="rounded-2xl border border-purple-500/20 p-6 bg-black/30">
            <h3 className="text-4xl font-bold text-white">
              1+
            </h3>

            <p className="text-white/60 mt-2">
              Published Papers
            </p>
          </div>

          <div className="rounded-2xl border border-purple-500/20 p-6 bg-black/30">
            <h3 className="text-4xl font-bold text-white">
              1
            </h3>

            <p className="text-white/60 mt-2">
              DOI Indexed
            </p>
          </div>

          <div className="rounded-2xl border border-purple-500/20 p-6 bg-black/30">
            <h3 className="text-4xl font-bold text-white">
              1
            </h3>

            <p className="text-white/60 mt-2">
              ORCID Profile
            </p>
          </div>

          <div className="rounded-2xl border border-purple-500/20 p-6 bg-black/30">
            <h3 className="text-4xl font-bold text-white">
              5+
            </h3>

            <p className="text-white/60 mt-2">
              Research Initiatives
            </p>
          </div>

        </div>

      </div>
    </section>
  )
}