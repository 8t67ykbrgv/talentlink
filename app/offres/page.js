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
      <h1 className="text-white text-3xl sm:text-4xl font-extrabold mb-3" style={display}>Offres disponibles</h1>
      <p className="mb-8 max-w-xl" style={{ color: 'rgba(255,255,255,.7)', lineHeight: 1.6 }}>
        Choisissez une offre et passez le test en ligne, tout de suite. Votre score est calculé sur vos réponses uniquement : ni votre CV, ni votre parcours n’entrent dans la note.
      </p>
      <label htmlFor="q" className="sr-only">Rechercher un poste</label>
      <input id="q" value={search} onChange={e => setSearch(e.target.value)}
        className="w-full rounded-xl px-4 py-3 text-sm mb-6 outline-none focus:ring-2 focus:ring-yellow-400"
        style={{ background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.14)', color: 'white' }}
        placeholder="Rechercher un poste" />
      {loading ? (
        <p className="text-center py-12" style={{ color: 'rgba(255,255,255,.5)' }}>Chargement…</p>
      ) : filtered.length === 0 ? (
        <div className="text-center py-14 rounded-2xl" style={{ background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.10)' }}>
          <p className="text-white font-semibold mb-1">{search ? 'Aucune offre ne correspond à votre recherche' : 'Aucune offre publiée pour le moment'}</p>
          <p className="text-sm" style={{ color: 'rgba(255,255,255,.55)' }}>{search ? 'Essayez un autre mot-clé.' : 'Revenez bientôt : les entreprises publient leurs offres ici.'}</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {filtered.map(offre => (
            <li key={offre.id} className="rounded-2xl p-6 transition hover:-translate-y-0.5" style={{ background: 'white', boxShadow: '0 18px 50px rgba(2,6,23,.35)', borderTop: '3px solid #FBBF24' }}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="text-lg font-bold text-slate-900" style={display}>{offre.title}</h2>
                  <p className="text-sm text-slate-500 mt-0.5">{offre.company || 'Entreprise'}</p>
                  {offre.description && <p className="text-sm text-slate-600 mt-3 leading-relaxed">{offre.description}</p>}
                  <div className="flex flex-wrap gap-2 mt-4">
                    <span className="text-xs font-medium px-2.5 py-1 rounded-full" style={{ background: '#FEF3C7', color: '#92400E' }}>Test en ligne{offre.duration ? ` · ${offre.duration} min` : ''}</span>
                    <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">Seuil d’admission : {offre.threshold} %</span>
                  </div>
                </div>
                <div className="flex sm:flex-col items-center sm:items-stretch gap-3 flex-shrink-0 text-center">
                  <Link href={`/test/${offre.testId}`} className="rounded-xl px-5 py-2.5 text-sm font-bold transition hover:brightness-105" style={{ background: 'linear-gradient(135deg,#F59E0B,#FBBF24)', color: '#0F172A' }}>Passer le test</Link>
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
