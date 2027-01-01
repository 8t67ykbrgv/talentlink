'use client'
import { catLabel, hasScore } from '@/lib/pending'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import RecruiterNav from '@/app/components/RecruiterNav'
import RadarChart from '@/app/components/RadarChart'
import { apiFetch } from '@/lib/api-client'

async function authHeaders() {
  const { data: { session } } = await supabase.auth.getSession()
  return session ? { Authorization: `Bearer ${session.access_token}` } : null
}

export default function TalentPool() {
  const [candidates, setCandidates] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ minScore: 0, metier: '', specialite: '', hardSkill: '', hardMin: 60, softSkill: '', softMin: 60 })
  const [sending, setSending] = useState(null)
  const [sent, setSent] = useState({})
  const [offers, setOffers] = useState([])
  const [selectedOffer, setSelectedOffer] = useState('')
  const [error, setError] = useState('')
  const [needLogin, setNeedLogin] = useState(false)

  useEffect(() => { fetchCandidates(); fetchOffers() }, [])

  async function fetchOffers() {
    const { ok, data } = await apiFetch('/api/recruteur/offers')
    if (!ok) return
    const active = (data.offers || []).filter(o => o.status === 'active' && o.tests.length > 0)
    setOffers(active)
    if (active.length > 0) setSelectedOffer(active[0].id)
  }

  async function fetchCandidates() {
    const headers = await authHeaders()
    if (!headers) { setNeedLogin(true); setLoading(false); return }
    const res = await fetch('/api/talent-pool', { headers })
    const data = await res.json().catch(() => ({}))
    if (res.status === 401) setNeedLogin(true)
    else if (!res.ok) setError(data.error || 'Erreur de chargement')
    else setCandidates(data.candidates || [])
    setLoading(false)
  }

  async function inviteCandidate(candidate) {
    setSending(candidate.id)
    setError('')
    const headers = await authHeaders()
    if (!headers || !selectedOffer) { setSending(null); return }
    const res = await fetch('/api/talent-pool/invite', {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ scoreId: candidate.id, offerId: selectedOffer }),
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok) setSent({ ...sent, [candidate.id]: true })
    else setError(data.error || "Impossible d'envoyer l'invitation")
    setSending(null)
  }

  const off = c => c.test_sessions?.invitations?.job_offers
  const metiers = [...new Set(candidates.map(c => off(c)?.metier).filter(Boolean))].sort()
  const specialites = [...new Set(candidates.filter(c => !filters.metier || off(c)?.metier === filters.metier).map(c => off(c)?.specialite).filter(Boolean))].sort()
  const skillNames = (group) => [...new Set(candidates.flatMap(c => (c.skills || []).filter(s => (group === 'soft' ? s.group === 'soft' : s.group !== 'soft')).map(s => s.name)))].sort()
  const hardNames = skillNames('hard'), softNames = skillNames('soft')
  const hasSkill = (c, name, min) => (c.skills || []).some(s => s.name === name && s.pct >= min)

  const filtered = candidates.filter(c => {
    if (filters.minScore > 0 && c.score_global < filters.minScore) return false
    if (filters.metier && off(c)?.metier !== filters.metier) return false
    if (filters.specialite && off(c)?.specialite !== filters.specialite) return false
    if (filters.hardSkill && !hasSkill(c, filters.hardSkill, filters.hardMin)) return false
    if (filters.softSkill && !hasSkill(c, filters.softSkill, filters.softMin)) return false
    return true
  })

  return (
    <main className="rec-scope min-h-screen bg-gray-50">
      <RecruiterNav active="/talent-pool" subtitle="Talent Pool" />

      <div className="max-w-4xl mx-auto p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Talent Pool</h1>
          <p className="text-gray-500 mt-1">{filtered.length} candidat{filtered.length > 1 ? 's' : ''} certifié{filtered.length > 1 ? 's' : ''}</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Famille de métier</label>
              <select value={filters.metier} onChange={e => setFilters({ ...filters, metier: e.target.value, specialite: '' })} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm">
                <option value="">Tous les métiers</option>
                {metiers.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Spécialité</label>
              <select value={filters.specialite} onChange={e => setFilters({ ...filters, specialite: e.target.value })} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm">
                <option value="">Toutes les spécialités</option>
                {specialites.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Compétence technique ou métier</label>
              <div className="flex gap-2">
                <select value={filters.hardSkill} onChange={e => setFilters({ ...filters, hardSkill: e.target.value })} className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm">
                  <option value="">Aucune</option>
                  {hardNames.map(n => <option key={n} value={n}>{n}</option>)}
                </select>
                <select value={filters.hardMin} onChange={e => setFilters({ ...filters, hardMin: parseInt(e.target.value) })} className="border border-gray-200 rounded-xl px-2 py-2 text-sm">
                  {[40, 60, 80].map(v => <option key={v} value={v}>≥ {v}%</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Soft skill</label>
              <div className="flex gap-2">
                <select value={filters.softSkill} onChange={e => setFilters({ ...filters, softSkill: e.target.value })} className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm">
                  <option value="">Aucun</option>
                  {softNames.map(n => <option key={n} value={n}>{n}</option>)}
                </select>
                <select value={filters.softMin} onChange={e => setFilters({ ...filters, softMin: parseInt(e.target.value) })} className="border border-gray-200 rounded-xl px-2 py-2 text-sm">
                  {[40, 60, 80].map(v => <option key={v} value={v}>≥ {v}%</option>)}
                </select>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-sm text-gray-500">Score global min : {filters.minScore}%</span>
            <input type="range" min="0" max="100" step="10" value={filters.minScore} onChange={e => setFilters({ ...filters, minScore: parseInt(e.target.value) })} className="w-40" />
            <button onClick={() => setFilters({ minScore: 0, metier: '', specialite: '', hardSkill: '', hardMin: 60, softSkill: '', softMin: 60 })} className="ml-auto text-sm text-yellow-700 font-semibold">Réinitialiser</button>
          </div>
        </div>

        {offers.length > 0 && (
          <div className="bg-blue-50 rounded-2xl border border-blue-100 p-4 mb-6 flex items-center gap-4">
            <span className="text-sm text-blue-700 font-medium">Inviter pour :</span>
            <select value={selectedOffer} onChange={e => setSelectedOffer(e.target.value)}
              className="flex-1 border border-blue-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              {offers.map(o => <option key={o.id} value={o.id}>{o.title}</option>)}
            </select>
          </div>
        )}

        {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3 mb-4">{error}</div>}

        {needLogin ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
            <p className="text-gray-700 mb-3">Le Talent Pool est réservé aux recruteurs connectés.</p>
            <Link href="/login" className="inline-block bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 transition">Se connecter</Link>
          </div>
        ) : loading ? (
          <div className="text-center py-12 text-gray-400">Chargement...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
            <p className="text-gray-400 mb-2">Aucun candidat certifié pour le moment</p>
            <p className="text-sm text-gray-300">Les candidats apparaissent ici après avoir validé un test</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(c => {
              const user = c.test_sessions?.invitations?.users
              const offer = c.test_sessions?.invitations?.job_offers
              const axes = [['Technique', c.score_tech, 'tech'], ['Soft skills', c.score_soft, 'soft'], ['Langue', c.score_lang, 'lang'], ['Métier', c.score_metier, 'metier']].filter(([, , k]) => hasScore(c.pending, k))
              const initials = user?.full_name?.split(' ').pop()?.slice(0, 2) || '?'
              return (
                <div key={c.id} className="bg-white rounded-2xl border border-gray-200 p-6 hover:border-yellow-300 hover:shadow-lg transition">
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center text-blue-700 font-medium flex-shrink-0">
                      {initials}
                    </div>
                    <div className="flex-1 min-w-[60%]">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="font-semibold text-gray-900">{user?.full_name || 'Candidat'}</span>
                        <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-medium">Certifié</span>
                        {c.pending?.count > 0 && <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full font-medium" title="Des réponses rédigées ne sont pas encore notées : elles ne comptent pas dans ce score.">Score provisoire</span>}
                        {c.integrity === 'attention' && <span className="text-xs bg-yellow-50 text-yellow-800 px-2 py-0.5 rounded-full font-medium" title="Quelques signaux notés pendant le test (onglets, collages, rapidité). Confirmer par un court échange.">À confirmer en visio</span>}
                        {c.integrity === 'alerte' && <span className="text-xs bg-orange-50 text-orange-700 px-2 py-0.5 rounded-full font-medium" title="Plusieurs signaux notés pendant le test. Confirmer par un échange avant de décider.">Signaux forts : confirmer en visio</span>}
                      </div>
                      <div className="text-sm text-gray-500 mt-0.5">Évalué pour : {offer?.title || 'Poste non spécifié'}{offer?.metier ? ` · ${offer.metier}` : ''}{offer?.specialite ? ` › ${offer.specialite}` : ''}</div>
                      {c.ranking?.available && c.ranking.global && (
                        <div className="text-xs text-yellow-800 font-semibold mt-1.5">
                          {c.ranking.global.rank === 1 ? '1er' : `${c.ranking.global.rank}e`} sur {c.ranking.total} pour ce test
                          {c.ranking.soft && c.ranking.soft.rank <= 3 ? ` · ${c.ranking.soft.rank === 1 ? '1er' : `${c.ranking.soft.rank}e`} en soft skills` : ''}
                          {c.ranking.tech && c.ranking.tech.rank <= 3 ? ` · ${c.ranking.tech.rank === 1 ? '1er' : `${c.ranking.tech.rank}e`} en technique` : ''}
                        </div>
                      )}
                      {(c.skills || []).length > 0 && (
                        <div className="flex gap-1.5 flex-wrap mt-2">
                          {[...c.skills].sort((x, y) => y.pct - x.pct).slice(0, 4).map(sk => (
                            <span key={sk.name} className="text-xs px-2 py-0.5 rounded-full" style={{ background: sk.group === 'soft' ? '#F1F5F9' : '#FEF3C7', color: sk.group === 'soft' ? '#334155' : '#92400E' }}>{sk.name} {sk.pct}%</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 max-w-full overflow-hidden mx-auto sm:mx-0"><div className="text-2xl font-bold text-gray-900">{c.score_global}%</div>{axes.length >= 3 && <RadarChart scores={Object.fromEntries(axes.map(([l, v]) => [l, v]))} size={160} />}</div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-gray-100">
                    {[['Technique', c.score_tech, '#0B1530', 'tech'], ['Soft skills', c.score_soft, '#F5A524', 'soft'], ['Langue', c.score_lang, '#8A97B2', 'lang'], ['Métier', c.score_metier, '#C77D0A', 'metier']].map(([label, val, color, k]) => (
                      <div key={label}>
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                          <span>{label}</span><span>{catLabel(c.pending, k, val, '%')}</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full">
                          <div className="h-1.5 rounded-full" style={{ width: `${val}%`, background: color }}></div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-100 flex gap-3">
                    <button
                      onClick={() => inviteCandidate(c)}
                      disabled={sending === c.id || sent[c.id]}
                      className={`text-sm px-4 py-2 rounded-xl font-medium transition ${sent[c.id] ? 'bg-green-50 text-green-700' : 'bg-blue-600 text-white hover:bg-blue-700'} disabled:opacity-50`}>
                      {sent[c.id] ? '✓ Invitation envoyée' : sending === c.id ? 'Envoi...' : 'Contacter par email'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
