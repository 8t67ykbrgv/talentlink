'use client'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Suspense, useEffect, useState } from 'react'
import ProfilePanel from '@/app/components/ProfilePanel'
import ProgressPlan from '@/app/components/ProgressPlan'
import { catLabel, hasScore } from '@/lib/pending'
import CandidateShell from '@/app/components/CandidateShell'

function Ring({ value, none }) {
  const r = 70, c = 2 * Math.PI * r
  const offset = c * (1 - (none ? 0 : value) / 100)
  return (
    <svg width="180" height="180" viewBox="0 0 180 180" style={{ '--tl-circ': c, '--tl-offset': offset }} role="img" aria-label={none ? 'Score en attente' : `Score global ${value} %`}>
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FBBF24" /><stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      <circle cx="90" cy="90" r={r} fill="none" stroke="#E9ECF3" strokeWidth="12" />
      <circle className="tl-ring" cx="90" cy="90" r={r} fill="none" stroke="url(#g)" strokeWidth="12" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={offset} transform="rotate(-90 90 90)" />
      <text x="90" y="101" textAnchor="middle" fill="#0B1530" fontSize="38" fontWeight="700" style={{ fontFamily: 'var(--font-display), system-ui' }}>{none ? '—' : `${value} %`}</text>
    </svg>
  )
}

function Resultats() {
  const sessionId = useSearchParams().get('s')
  const [r, setR] = useState(null)
  const [error, setError] = useState(false)
  const [erased, setErased] = useState(false)
  const [optOut, setOptOut] = useState(false)
  const [eraseError, setEraseError] = useState('')

  useEffect(() => {
    if (!sessionId) { setError(true); return }
    fetch(`/api/result/${sessionId}`)
      .then(res => res.ok ? res.json() : Promise.reject())
      .then(d => { setR(d); setOptOut(!!d.poolOptOut) })
      .catch(() => setError(true))
  }, [sessionId])

  async function togglePool() {
    const next = !optOut
    const res = await fetch(`/api/result/${sessionId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ poolOptOut: next }) })
    if (res.ok) setOptOut(next)
    else setEraseError('Modification impossible, réessayez.')
  }

  async function erase() {
    if (!window.confirm('Supprimer définitivement vos réponses, vos scores, votre certificat et votre passeport ? Cette action est irréversible. Elle ne permet pas de repasser ce test : une empreinte chiffrée de votre email, sans vos réponses ni vos scores, est conservée jusqu’à 6 mois après le test.')) return
    setEraseError('')
    const res = await fetch(`/api/result/${sessionId}`, { method: 'DELETE' })
    if (res.ok) setErased(true)
    else setEraseError((await res.json().catch(() => ({}))).error || 'Suppression impossible.')
  }

  const shell = (children) => <CandidateShell>{children}</CandidateShell>
  if (error) return shell(<p className="text-center" style={{ color: 'var(--ink-3)' }}>Résultat introuvable</p>)
  if (erased) return shell(<p className="text-center" style={{ color: 'var(--ink-2)' }}>Vos données ont été supprimées. Seule une empreinte chiffrée de votre email est conservée, jusqu’à 6 mois après le test, pour éviter une deuxième tentative. Merci d’avoir passé ce test.</p>)
  if (!r) return shell(<p className="text-center" style={{ color: 'var(--ink-3)' }}>Calcul de votre résultat…</p>)

  const tone = r.admitted ? 'Félicitations !' : 'Test terminé'
  const wait = r.pending
  const sub = wait?.none ? 'Vos réponses doivent être lues par le recruteur avant qu’un score soit calculé.'
    : r.admitted ? "Vous avez passé le seuil d'admission."
    : wait?.count > 0 ? "Votre score provisoire est sous le seuil d'admission."
    : "Vous n'avez pas atteint le seuil d'admission cette fois."
  const display = { fontFamily: 'var(--font-display), system-ui', letterSpacing: '-0.025em' }

  return shell(<>
    <div className="tl-rise tl-card p-7 sm:p-8" style={{ boxShadow: '0 24px 60px rgba(11,21,48,.08)' }}>
      <div className="text-center mb-7">
        <div className="flex justify-center mb-3"><Ring value={r.global} none={wait?.none} /></div>
        <h1 className="text-3xl font-bold" style={{ ...display, color: 'var(--ink)' }}>{tone}</h1>
        <p className="text-sm mt-1.5" style={{ color: 'var(--ink-2)' }}>{sub}</p>
      </div>

      {wait?.count > 0 && (
        <p className="text-sm rounded-xl px-4 py-3 mb-6" style={{ background: 'var(--surface)', border: '1px solid var(--line)', color: 'var(--ink-2)' }}>
          <b>Score provisoire.</b> {wait.count > 1 ? `${wait.count} de vos réponses rédigées ne sont pas encore notées : elles ne comptent` : 'Une de vos réponses rédigées n’est pas encore notée : elle ne compte'} pas dans ce score. Il pourra monter ou descendre quand le recruteur les aura lues{r.code ? ', et votre certificat avec lui' : ''}. Gardez le lien de cette page pour suivre la mise à jour.
        </p>
      )}

      {r.integrity && r.integrity !== 'ok' && (
        <p className="text-sm rounded-xl px-4 py-3 mb-6" style={{ background: 'var(--gold-soft)', color: 'var(--gold-deep)' }}>
          Quelques signaux inhabituels ont été notés pendant votre test (changements d’onglet, collages ou réponses très rapides). Ce n’est pas une sanction : votre score reste valable, et le recruteur pourra simplement vous proposer un court échange pour confirmer vos réponses.
        </p>
      )}

      <div className="space-y-4 mb-6">
        {[['Technique', r.tech, 'tech'], ['Soft skills', r.soft, 'soft'], ['Langue', r.lang, 'lang'], ['Métier', r.metier, 'metier']].map(([label, val, k]) => (
          <div key={label}>
            <div className="flex justify-between text-sm mb-1.5">
              <span style={{ color: 'var(--ink-2)' }}>{label}</span>
              <span className="font-semibold" style={{ color: hasScore(wait, k) ? 'var(--ink)' : 'var(--ink-3)' }}>{catLabel(wait, k, val)}</span>
            </div>
            <div className="h-2 rounded-full" style={{ background: 'var(--surface)' }}>
              <div className="h-2 rounded-full" style={{ width: `${val}%`, background: 'linear-gradient(90deg,#F5A524,#FBBF24)', transition: 'width 1s ease' }}></div>
            </div>
          </div>
        ))}
      </div>

      {r.ranking && (
        <div className="rounded-xl p-4 mb-6" style={{ background: 'var(--surface)', border: '1px solid var(--line)' }}>
          <div className="text-sm font-semibold mb-2" style={{ color: 'var(--gold-deep)' }}>Votre classement</div>
          {r.ranking.available ? (
            <div className="space-y-1.5 text-sm" style={{ color: 'var(--ink-2)' }}>
              {[['global', 'Général'], ['tech', 'Technique'], ['soft', 'Soft skills'], ['lang', 'Langue'], ['metier', 'Métier']].filter(([k]) => r.ranking[k] && (k === 'global' || hasScore(wait, k))).map(([k, label]) => (
                <div key={k} className="flex justify-between gap-3">
                  <span>{label}</span>
                  <span className="font-semibold text-right" style={{ color: 'var(--ink)' }}>{r.ranking[k].rank === 1 ? '1er' : `${r.ranking[k].rank}e`} sur {r.ranking.total}{r.ranking[k].percentile !== null ? ` · mieux que ${r.ranking[k].percentile}\u00A0%` : ''}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm" style={{ color: 'var(--ink-2)' }}>Le classement s’affichera quand {r.ranking.min} personnes auront passé ce test ({r.ranking.total} pour l’instant). Il serait trompeur avant.</p>
          )}
        </div>
      )}

      {r.admitted && (
        <div className="rounded-xl p-3 mb-6 text-center text-sm font-medium" style={{ background: 'var(--gold-soft)', border: '1px solid #F6DDA6', color: 'var(--gold-deep)' }}>
          Votre profil rejoint le Talent Pool certifié
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <Link href="/offres" className="tl-btn tl-btn-line flex-1">Voir les offres</Link>
        {r.code && <Link href={`/certificat/${r.code}`} className="tl-btn tl-btn-gold flex-1">Mon certificat</Link>}
      </div>
    </div>
    {r.profile?.skills?.length > 0 && (
      <div className="tl-rise tl-card p-7 sm:p-8">
        <h2 className="text-xl font-bold mb-5" style={{ ...display, color: 'var(--ink)' }}>Votre profil de compétences</h2>
        <ProfilePanel profile={r.profile} />
      </div>
    )}
    <ProgressPlan r={r} />
    {r.code && (
      <Link href={`/passeport/${r.code}`} className="tl-rise tl-btn tl-btn-line">
        Mon passeport de compétences (à partager)
      </Link>
    )}
    <div className="tl-rise tl-card p-6 text-sm" style={{ color: 'var(--ink-2)' }}>
      <h2 className="font-semibold mb-2" style={{ color: 'var(--ink)' }}>Vos données</h2>
      <p className="mb-3" style={{ color: 'var(--ink-3)' }}>Vous pouvez à tout moment télécharger les données conservées sur cette tentative, les supprimer définitivement, ou ne plus apparaître dans le Talent Pool (votre score et votre certificat restent valables).</p>
      <div className="flex flex-wrap gap-3">
        <a href={`/api/result/${sessionId}/donnees`} className="tl-btn tl-btn-line">Télécharger mes données</a>
        {r.admitted && <button onClick={togglePool} className="tl-btn tl-btn-line">{optOut ? 'Réapparaître dans le Talent Pool' : 'Ne plus apparaître dans le Talent Pool'}</button>}
        <button onClick={erase} className="tl-btn tl-btn-line" style={{ color: '#B42318' }}>Supprimer mes données</button>
      </div>
      {eraseError && <p className="mt-3" style={{ color: '#B42318' }}>{eraseError}</p>}
    </div>
    </>
  )
}

export default function Page() { return <Suspense><Resultats /></Suspense> }
