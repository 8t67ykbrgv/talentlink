'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import SiteShell, { display } from '@/app/components/SiteShell'

export default function Offres() {
  const [offres, setOffres] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  useEffect(() => { fetchOffres() }, [])
  async function fetchOffres() {
    try {
      const res = await fetch('/api/offres')
      if (res.ok) setOffres((await res.json()).offres || [])
    } catch {}
    setLoading(false)
  }
  const filtered = offres.filter(o => o.title.toLowerCase().includes(search.toLowerCase()))
  return (
    <SiteShell active="/offres">
      <h1 className="tl-h2 mb-3" style={{ fontSize: "clamp(30px,4vw,44px)" }}>Offres disponibles</h1>
      <p className="mb-8 max-w-xl" style={{ color: 'var(--ink-2)', lineHeight: 1.6 }}>
        Choisissez une offre et passez le test en ligne, tout de suite. Votre score est calculé sur vos réponses uniquement : ni votre CV, ni votre parcours n’entrent dans la note.
      </p>
      <label htmlFor="q" className="sr-only">Rechercher un poste</label>
      <input id="q" value={search} onChange={e => setSearch(e.target.value)}
        className="w-full rounded-xl px-4 py-3 text-sm mb-6 outline-none focus:ring-2 focus:ring-amber-400"
        style={{ background: '#fff', border: '1px solid var(--line)', color: 'var(--ink)' }}
        placeholder="Rechercher un poste" />
      {loading ? (
        <p className="text-center py-12" style={{ color: 'var(--ink-3)' }}>Chargement…</p>
      ) : filtered.length === 0 ? (
        <div className="text-center py-14 rounded-2xl" style={{ background: '#fff', border: '1px solid var(--line)' }}>
          <p className="font-semibold mb-1" style={{ color: "var(--ink)" }}>{search ? 'Aucune offre ne correspond à votre recherche' : 'Aucune offre publiée pour le moment'}</p>
          <p className="text-sm" style={{ color: 'var(--ink-3)' }}>{search ? 'Essayez un autre mot-clé.' : 'Revenez bientôt : les entreprises publient leurs offres ici.'}</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {filtered.map(offre => (
            <li key={offre.id} className="tl-card p-6 transition hover:border-slate-400">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="text-lg font-bold text-slate-900" style={display}>{offre.title}</h2>
                  <p className="text-sm text-slate-500 mt-0.5">{offre.company || 'Entreprise'}</p>
                  {offre.description && <p className="text-sm text-slate-600 mt-3 leading-relaxed">{offre.description}</p>}
                  <div className="flex flex-wrap gap-2 mt-4">
                    <span className="tl-chip tl-chip-gold" >Test en ligne{offre.duration ? ` · ${offre.duration} min` : ''}</span>
                    <span className="tl-chip">Seuil d’admission : {offre.threshold} %</span>
                  </div>
                </div>
                <div className="flex sm:flex-col items-center sm:items-stretch gap-3 flex-shrink-0 text-center">
                  <Link href={`/test/${offre.testId}`} className="tl-btn tl-btn-gold" style={{ padding: "11px 20px", fontSize: 14 }}>Passer le test</Link>
                  <Link href={`/offres/${offre.id}`} className="text-sm text-slate-500 hover:text-slate-900 underline-offset-2 hover:underline">Voir le détail</Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </SiteShell>
  )
}
