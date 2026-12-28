'use client'
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { apiFetch } from '@/lib/api-client'
import RecruiterNav from '@/app/components/RecruiterNav'
import ProfilePanel from '@/app/components/ProfilePanel'

const CATS = [['tech', 'Technique'], ['soft', 'Soft skills'], ['lang', 'Langue'], ['metier', 'Métier']]

function Bar({ label, pct }) {
  return (
    <div>
      <div className="flex justify-between text-sm mb-1"><span className="text-gray-700">{label}</span><span className="font-semibold text-gray-900">{pct}%</span></div>
      <div className="h-2 rounded-full bg-gray-100"><div className="h-2 rounded-full" style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#B45309,#FBBF24)' }} /></div>
    </div>
  )
}

export default function EquipeDetail() {
  const { id } = useParams()
  const [d, setD] = useState(null)
  const [error, setError] = useState('')
  const [count, setCount] = useState(5)
  const [links, setLinks] = useState([])
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  async function load() {
    const { ok, data } = await apiFetch(`/api/recruteur/equipes/${id}`)
    if (!ok) setError(data.error || 'Erreur de chargement'); else setD(data)
  }
  useEffect(() => { load() }, [id])

  async function generate() {
    setBusy(true); setError('')
    const { ok, data } = await apiFetch(`/api/recruteur/equipes/${id}`, { method: 'POST', body: JSON.stringify({ count }) })
    setBusy(false)
    if (!ok) { setError(data.error || 'Impossible de générer les liens'); return }
    setLinks(data.tokens.map(t => `${window.location.origin}/equipe/${t}`))
    load()
  }

  async function copyAll() {
    try { await navigator.clipboard.writeText(links.join('\n')); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch (e) {}
  }

  const a = d?.aggregate
  return (
    <main className="rec-scope min-h-screen bg-gray-50">
      <RecruiterNav active="/recruteur/equipes" subtitle={d?.team?.name || 'Équipe'} />
      <div className="max-w-3xl mx-auto p-8 space-y-6">
        <Link href="/recruteur/equipes" className="text-sm text-gray-500 hover:text-gray-800">← Équipes</Link>
        {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3">{error}</div>}
        {d && (<>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{d.team.name}</h1>
            <p className="text-sm text-gray-500 mt-1">{d.counts.invited} lien{d.counts.invited > 1 ? 's' : ''} créé{d.counts.invited > 1 ? 's' : ''} · {d.counts.completed} réponse{d.counts.completed > 1 ? 's' : ''}</p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-1">Inviter l’équipe</h2>
            <p className="text-sm text-gray-500 mb-4">Chaque lien est anonyme et à usage unique. Transmettez-les vous-même (email, messagerie). Aucun nom ni email n’est conservé, et vous ne pouvez pas savoir qui a répondu.</p>
            <div className="flex items-center gap-3">
              <input type="number" min={1} max={50} value={count} onChange={e => setCount(e.target.value)} className="w-20 border border-gray-200 rounded-xl px-3 py-2 text-sm" />
              <button onClick={generate} disabled={busy} className="px-4 py-2 rounded-xl font-semibold text-sm disabled:opacity-40" style={{ background: 'linear-gradient(135deg,#FBBF24,#F59E0B)', color: '#0F172A' }}>Générer des liens</button>
            </div>
            {links.length > 0 && (
              <div className="mt-4">
                <textarea readOnly value={links.join('\n')} rows={Math.min(links.length, 8)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs font-mono bg-gray-50" />
                <button onClick={copyAll} className="mt-2 text-sm text-yellow-700 font-semibold">{copied ? 'Copié ✓' : 'Copier tous les liens'}</button>
                <p className="text-xs text-gray-400 mt-1">Ces liens ne seront plus affichés après avoir quitté la page.</p>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Compétences de l’équipe</h2>
            {!a ? (
              <p className="text-sm text-gray-600">Les moyennes s’affichent à partir de {d.min} réponses, pour qu’aucun résultat individuel ne puisse être deviné. Réponses reçues : {d.counts.completed}.</p>
            ) : (<>
              <div className="space-y-3 mb-6">{CATS.filter(([k]) => typeof a.categories[k] === 'number').map(([k, l]) => <Bar key={k} label={l} pct={a.categories[k]} />)}</div>
              {a.skills.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-gray-900 mb-3">Arbre de compétences de l’équipe</h3>
                  <ProfilePanel profile={{ skills: a.skills, strengths: [], toDevelop: [] }} />
                </div>
              )}
              <div className="rounded-xl p-5" style={{ background: 'linear-gradient(150deg,#0F172A,#1E293B)', border: '1px solid rgba(251,191,36,.25)' }}>
                <div className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: '#FBBF24' }}>Axes d’amélioration de l’équipe</div>
                {a.gaps.length === 0 ? (
                  <p className="text-sm" style={{ color: 'rgba(255,255,255,.75)' }}>Aucune compétence mesurée n’est sous 60 % : pas de point faible net sur ce test.</p>
                ) : (
                  <ol className="space-y-2 list-decimal pl-5">
                    {a.gaps.map(g => (
                      <li key={g.name} className="text-sm" style={{ color: 'rgba(255,255,255,.85)' }}>
                        <b className="text-white">{g.name}</b> ({g.pct}%) : à renforcer par la formation, le partage de pratiques ou un futur recrutement.
                      </li>
                    ))}
                  </ol>
                )}
                {a.strengths.length > 0 && (
                  <p className="text-xs mt-4" style={{ color: 'rgba(255,255,255,.55)' }}>À capitaliser : {a.strengths.map(s => `${s.name} (${s.pct}%)`).join(', ')}.</p>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-4">Ces moyennes décrivent un test à un moment donné. Elles ne remplacent ni un entretien ni un jugement humain, et ne servent pas à évaluer des personnes.</p>
            </>)}
          </div>
        </>)}
      </div>
    </main>
  )
}
