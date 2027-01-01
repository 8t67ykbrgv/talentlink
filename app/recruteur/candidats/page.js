'use client'
import { catLabel } from '@/lib/pending'
import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import RecruiterNav from '@/app/components/RecruiterNav'
import { apiFetch } from '@/lib/api-client'
import ProfilePanel from '@/app/components/ProfilePanel'

function Candidats() {
  const offerId = useSearchParams().get('offer')
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [needLogin, setNeedLogin] = useState(false)
  const [open, setOpen] = useState('')
  const [openW, setOpenW] = useState('')
  const [revealing, setRevealing] = useState(false)
  const [notice, setNotice] = useState('')
  const [fixing, setFixing] = useState('')
  const [accs, setAccs] = useState([])
  const [accEmail, setAccEmail] = useState('')
  const [accFactor, setAccFactor] = useState('1.5')

  async function reveal() {
    const n = data.offer.shortlistSize
    if (!window.confirm(`Dévoiler l'identité des ${n} meilleurs candidats au-dessus du seuil de ${data.offer.threshold}% ? Cette action est définitive.`)) return
    setRevealing(true); setError(''); setNotice('')
    const { ok, data: d } = await apiFetch(`/api/recruteur/offers/${offerId}/reveal`, { method: 'POST' })
    setRevealing(false)
    if (!ok) { setError(d.error || 'Action impossible'); return }
    setNotice(d.total === 0 ? 'Aucun candidat au-dessus du seuil pour le moment.' : `${d.revealed} identité${d.revealed > 1 ? 's' : ''} dévoilée${d.revealed > 1 ? 's' : ''} (liste finale : ${d.total}).`)
    load()
  }

  async function correct(w, percent, confirmRevoke = false) {
    setFixing(w.answerId); setError(''); setNotice('')
    const { ok, status, data: d } = await apiFetch(`/api/recruteur/answers/${w.answerId}`, { method: 'PATCH', body: JSON.stringify({ percent, confirmRevoke }) })
    setFixing('')
    if (status === 409 && d.needConfirm) {
      if (window.confirm(`${d.error} Confirmer la correction ?`)) return correct(w, percent, true)
      return
    }
    if (!ok) { setError(d.error || 'Correction impossible'); return }
    setNotice(`Note enregistrée : score global ${d.global} %${d.certificate === 'revoque' ? ' (certificat révoqué)' : d.certificate === 'emis' ? ' (certificat émis)' : ''}.`)
    load()
  }

  function loadAccs() {
    if (!offerId) return
    apiFetch(`/api/recruteur/accommodations?offer=${offerId}`).then(({ ok, data }) => { if (ok) setAccs(data.items || []) })
  }
  async function addAcc() {
    setError('')
    const { ok, data: d } = await apiFetch('/api/recruteur/accommodations', { method: 'POST', body: JSON.stringify({ offerId, email: accEmail, factor: Number(accFactor) }) })
    if (!ok) { setError(d.error || 'Enregistrement impossible'); return }
    setAccEmail(''); loadAccs()
  }
  async function removeAcc(id) {
    await apiFetch(`/api/recruteur/accommodations?id=${id}`, { method: 'DELETE' }); loadAccs()
  }

  function load() {
    if (!offerId) { setError('Offre non précisée'); return }
    apiFetch(`/api/recruteur/offers/${offerId}/candidates`).then(({ ok, status, data }) => {
      if (status === 401) setNeedLogin(true)
      else if (!ok) setError(data.error || 'Erreur de chargement')
      else setData(data)
    })
  }
  useEffect(() => { load(); loadAccs() }, [offerId])

  const rows = data?.candidates || []
  const done = rows.filter(c => c.scores).sort((a, b) => b.scores.global - a.scores.global)
  const pending = rows.filter(c => !c.scores)

  return (
    <main className="rec-scope min-h-screen bg-gray-50">
      <RecruiterNav active="/recruteur" subtitle="Candidats" />
      <div className="max-w-4xl mx-auto p-8">
        {needLogin ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
            <p className="text-gray-700 mb-3">Réservé aux recruteurs connectés.</p>
            <Link href="/login" className="inline-block bg-yellow-500 text-white px-5 py-2.5 rounded-xl text-sm font-medium">Se connecter</Link>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3">{error}</div>
        ) : !data ? (
          <div className="text-center py-12 text-gray-400">Chargement...</div>
        ) : (<>
          <h1 className="text-2xl font-bold text-gray-900">{data.offer.title}</h1>
          <p className="text-gray-500 mt-1 mb-6">{done.length} test{done.length > 1 ? 's' : ''} passé{done.length > 1 ? 's' : ''} · seuil d'admission {data.offer.threshold}%</p>
          <p className="-mt-4 mb-4"><Link href={`/recruteur/transparence?offer=${offerId}`} className="text-sm text-yellow-600 font-medium hover:underline">Dossier de transparence (PDF) →</Link></p>

          <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 mb-6">
            <p className="text-sm text-gray-800 mb-1"><span className="font-semibold">Candidats anonymes.</span> Les identités ne sont dévoilées que pour la liste finale : les {data.offer.shortlistSize} meilleurs scores au-dessus du seuil de {data.offer.threshold}% (à égalité de score avec le dernier retenu, tous sont retenus).</p>
            <p className="text-xs text-gray-500 mb-3">Le dévoilement est définitif et n'est jamais automatique : vous choisissez le moment.</p>
            {done.some(c => c.pending?.count > 0) && <p className="text-sm text-orange-700 mb-3">Avant de dévoiler, notez les réponses rédigées : {done.filter(c => c.pending?.count > 0).length} candidat(s) ont encore un score provisoire, et la liste finale en dépend.</p>}
            <button onClick={reveal} disabled={revealing} className="bg-yellow-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-yellow-600 transition disabled:opacity-50">{revealing ? 'Dévoilement...' : 'Dévoiler la liste finale'}</button>
            {notice && <p className="text-sm text-green-700 mt-2">{notice}</p>}
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-6">
            <p className="text-sm font-semibold text-gray-900">Temps supplémentaire (aménagement)</p>
            <p className="text-xs text-gray-500 mt-1 mb-3">Pour un candidat qui en a besoin, saisissez son email et un coefficient : chaque minuteur est allongé à due proportion, uniquement pour lui. On ne conserve que l’email et le coefficient, jamais le motif. Le candidat doit utiliser cet email pour passer le test.</p>
            <div className="flex flex-wrap gap-2">
              <input value={accEmail} onChange={e => setAccEmail(e.target.value)} placeholder="email du candidat" className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm flex-1 min-w-[200px]" />
              <select value={accFactor} onChange={e => setAccFactor(e.target.value)} className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm">
                <option value="1.25">×1,25</option><option value="1.5">×1,5</option><option value="2">×2</option>
              </select>
              <button onClick={addAcc} className="bg-yellow-500 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-yellow-600">Ajouter</button>
            </div>
            {accs.length > 0 && (
              <ul className="mt-3 divide-y divide-gray-100 text-sm">
                {accs.map(a => (
                  <li key={a.id} className="py-1.5 flex items-center justify-between"><span className="text-gray-800">{a.email} · ×{String(Number(a.factor)).replace('.', ',')}</span><button onClick={() => removeAcc(a.id)} className="text-xs text-gray-500 hover:underline">Retirer</button></li>
                ))}
              </ul>
            )}
          </div>

          {done.length === 0 && (
            <div className="text-center py-12 bg-white rounded-2xl border border-gray-200 text-gray-400">Aucun test passé pour le moment</div>
          )}
          <div className="space-y-3">
            {done.map(c => (
              <div key={c.id} className="bg-white rounded-2xl border border-gray-200 p-5">
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-gray-900">{c.name}</span>
                      {c.scores.admitted && <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-medium">Admis</span>}
                      {c.session?.integrity?.level === 'ok' && <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-medium">Confiance : aucun signal</span>}
                      {c.session?.integrity?.level === 'attention' && <span className="text-xs bg-yellow-50 text-yellow-800 px-2 py-0.5 rounded-full font-medium">Confiance : à confirmer</span>}
                      {c.session?.integrity?.level === 'alerte' && <span className="text-xs bg-orange-50 text-orange-700 px-2 py-0.5 rounded-full font-medium">Confiance : signaux forts</span>}
                    </div>
                    <div className="text-sm text-gray-500">{c.revealed ? c.email : 'Identité masquée'}</div>
                    {c.session?.integrity?.reasons?.length > 0 && <div className="text-xs text-gray-500 mt-1">Signaux relevés : {c.session.integrity.reasons.join(' · ')}. Ils ne changent pas le score : un échange de 10 minutes en visio permet de confirmer le niveau.</div>}
                    {c.session?.integrity?.reasons?.length === 0 && c.scores.admitted && <div className="text-xs text-gray-400 mt-1">Test passé à distance, sans surveillance. Pour les finalistes, un échange de 10 minutes en visio confirme le niveau (le profil détaillé propose des questions).</div>}
                  </div>
                  {c.revealed && <span className="text-xs bg-yellow-50 text-yellow-800 px-2 py-0.5 rounded-full font-medium">Liste finale</span>}
                  <div className="text-right"><div className="text-2xl font-bold text-gray-900">{c.pending?.none ? '—' : `${c.scores.global}%`}</div>{c.pending?.count > 0 && <div className="text-xs text-orange-700">{c.pending.none ? 'à noter' : 'provisoire'}</div>}</div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-gray-100">
                  {[['Technique', c.scores.tech, '#0B1530', 'tech'], ['Soft skills', c.scores.soft, '#F5A524', 'soft'], ['Langue', c.scores.lang, '#8A97B2', 'lang'], ['Métier', c.scores.metier, '#C77D0A', 'metier']].map(([label, val, color, k]) => (
                    <div key={label}>
                      <div className="flex justify-between text-xs text-gray-500 mb-1"><span>{label}</span><span>{catLabel(c.pending, k, val, '%')}</span></div>
                      <div className="h-1.5 bg-gray-100 rounded-full"><div className="h-1.5 rounded-full" style={{ width: `${val}%`, background: color }}></div></div>
                    </div>
                  ))}
                </div>
                {c.written?.length > 0 && (
                  <div className="mt-4">
                    <button onClick={() => setOpenW(openW === c.id ? '' : c.id)} className="text-sm font-medium text-yellow-700 hover:underline">
                      {openW === c.id ? 'Masquer les réponses rédigées ▴' : `Réponses rédigées et correction (${c.written.length}) ▾`}
                    </button>
                    {c.pending?.count > 0 && <div className="text-xs text-orange-700 mt-1">{c.pending.count > 1 ? `${c.pending.count} réponses sont à noter : elles ne comptent` : 'Une réponse est à noter : elle ne compte'} pas encore dans le score.</div>}
                    {openW === c.id && (
                      <div className="mt-3 pt-3 border-t border-gray-100 space-y-4">
                        <p className="text-xs text-gray-500">Lisez la réponse, puis choisissez une note : le score se met à jour aussitôt. Quand une IA propose une note, c’est une aide à la lecture, pas un verdict.{!c.revealed && ' Le nom du candidat, les emails, téléphones et liens sont masqués dans le texte ; d’autres détails peuvent rester reconnaissables.'}</p>
                        {c.written.map((w, k) => (
                          <div key={k} className="text-sm">
                            <div className="font-medium text-gray-900">{w.question}</div>
                            <div className="flex items-center gap-2 flex-wrap mt-1">
                              <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full font-medium">{w.pending ? `${w.max} pts possibles` : `${w.points}/${w.max} pts`}</span>
                              {w.feedback?.mode === 'ia'
                                ? <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-medium">Notée par l’IA{w.feedback.grille === 'generique' ? ' · sans grille spécifique, à relire' : ''}</span>
                                : <span className="text-xs bg-orange-50 text-orange-700 px-2 py-0.5 rounded-full font-medium">{w.pending ? 'À noter' : w.feedback?.override ? 'Notée par un recruteur' : w.feedback?.raison === 'trop_court' ? 'Réponse trop courte' : !w.answer ? 'Sans réponse' : 'Ancienne note automatique, à relire'}</span>}
                              {w.feedback?.manipulation && <span className="text-xs bg-red-50 text-red-700 px-2 py-0.5 rounded-full font-medium">Tentative d’influencer la correction</span>}
                            </div>
                            {w.answer ? <blockquote className="mt-2 text-gray-700 border-l-2 border-gray-200 pl-3 whitespace-pre-wrap">{w.answer}</blockquote>
                              : <p className="text-xs text-gray-400 mt-2">Le candidat n’a pas répondu.</p>}
                            {w.feedback?.override && w.feedback.override.previous !== null && <p className="text-xs text-gray-600 mt-1">Corrigée par un recruteur (note initiale : {w.feedback.override.previous}/{w.max}).</p>}
                            <div className="flex items-center gap-1.5 flex-wrap mt-2">
                              <span className="text-xs text-gray-500 mr-1">{w.pending ? 'Noter :' : 'Corriger la note :'}</span>
                              {[0, 25, 50, 75, 100].map(pc => (
                                <button key={pc} disabled={fixing === w.answerId} onClick={() => correct(w, pc)} className={`text-xs px-2 py-1 rounded-lg border ${!w.pending && (w.feedback?.override ? w.feedback.override.percent : Math.round(w.points / (w.max || 1) * 100)) === pc ? 'bg-yellow-100 border-yellow-300 text-yellow-900 font-medium' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'} disabled:opacity-50`}>{pc} %</button>
                              ))}
                            </div>
                            {w.feedback?.justification && <p className="text-gray-600 mt-1">{w.feedback.justification}</p>}
                            {w.feedback?.couverts?.length > 0 && <p className="text-xs text-gray-500 mt-1">Couvert : {w.feedback.couverts.join(' · ')}</p>}
                            {w.feedback?.manquants?.length > 0 && <p className="text-xs text-gray-500">Manquant : {w.feedback.manquants.join(' · ')}</p>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                {c.profile?.skills?.length > 0 && (
                  <div className="mt-4">
                    <button onClick={() => setOpen(open === c.id ? '' : c.id)} className="text-sm font-medium text-yellow-700 hover:underline">
                      {open === c.id ? 'Masquer le profil détaillé ▴' : 'Voir le profil détaillé ▾'}
                    </button>
                    {open === c.id && <div className="mt-4 pt-4 border-t border-gray-100"><ProfilePanel profile={c.profile} forRecruiter /></div>}
                  </div>
                )}
              </div>
            ))}
          </div>
          {pending.length > 0 && (
            <div className="mt-8">
              <h2 className="text-sm font-semibold text-gray-700 mb-2">Invités, test pas encore passé ({pending.length})</h2>
              <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100">
                {pending.map(c => (
                  <div key={c.id} className="px-5 py-3 text-sm flex justify-between"><span className="text-gray-800">{c.name}</span><span className="text-gray-400">{c.revealed ? c.email : ''}</span></div>
                ))}
              </div>
            </div>
          )}
        </>)}
      </div>
    </main>
  )
}

export default function Page() { return <Suspense><Candidats /></Suspense> }
