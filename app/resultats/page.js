'use client'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Suspense, useEffect, useState } from 'react'
import ProfilePanel from '@/app/components/ProfilePanel'
import ProgressPlan from '@/app/components/ProgressPlan'

function Ring({ value }) {
  const r = 70, c = 2 * Math.PI * r
  const offset = c * (1 - value / 100)
  return (
    <svg width="180" height="180" viewBox="0 0 180 180" style={{ '--tl-circ': c, '--tl-offset': offset }}>
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FBBF24" /><stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>
      <circle cx="90" cy="90" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="12" />
      <circle className="tl-ring" cx="90" cy="90" r={r} fill="none" stroke="url(#g)" strokeWidth="12" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={offset} transform="rotate(-90 90 90)" />
      <text x="90" y="100" textAnchor="middle" fill="white" fontSize="44" fontWeight="800">{value}%</text>
    </svg>
  )
}

function Resultats() {
  const sessionId = useSearchParams().get('s')
  const [r, setR] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!sessionId) { setError(true); return }
    fetch(`/api/result/${sessionId}`)
      .then(res => res.ok ? res.json() : Promise.reject())
      .then(setR)
      .catch(() => setError(true))
  }, [sessionId])

  const shell = (children) => (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 p-6 py-10" style={{ background: 'radial-gradient(ellipse at top, #1E293B 0%, #0F172A 60%)' }}>{children}</main>
  )
  if (error) return shell(<p className="text-white/50">Résultat introuvable</p>)
  if (!r) return shell(<p className="text-white/50">Calcul de votre résultat...</p>)

  const tone = r.admitted ? 'Félicitations !' : r.flagged ? 'Session signalée' : 'Test terminé'
  const sub = r.admitted ? "Vous avez passé le seuil d'admission."
    : r.flagged ? 'Une activité suspecte (changements d\'onglet ou copier-coller) a été signalée au recruteur.'
    : "Vous n'avez pas atteint le seuil d'admission cette fois."

  return shell(<>
    <div className="tl-rise w-full max-w-md rounded-3xl p-8" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(245,158,11,0.25)', boxShadow: '0 30px 80px rgba(0,0,0,0.45)' }}>
      <div className="text-center mb-6">
        <div className="inline-block rounded-lg px-3 py-1 mb-4" style={{ background: 'linear-gradient(135deg,#F59E0B,#FBBF24)' }}>
          <span className="text-xs font-extrabold" style={{ color: '#0F172A' }}>TalentLink</span>
        </div>
        <div className="flex justify-center mb-2"><Ring value={r.global} /></div>
        <h1 className="text-2xl font-extrabold text-white">{tone}</h1>
        <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.55)' }}>{sub}</p>
      </div>

      <div className="space-y-4 mb-6">
        {[['Technique', r.tech, 'linear-gradient(90deg,#B45309,#F59E0B)'], ['Soft skills', r.soft, 'linear-gradient(90deg,#94A3B8,#CBD5E1)'], ['Langue', r.lang, 'linear-gradient(90deg,#CD7C2F,#FBBF24)'], ['Métier', r.metier, 'linear-gradient(90deg,#64748B,#94A3B8)']].map(([label, val, bg]) => (
          <div key={label}>
            <div className="flex justify-between text-sm mb-1.5">
              <span style={{ color: 'rgba(255,255,255,0.65)' }}>{label}</span>
              <span className="font-semibold text-white">{val}%</span>
            </div>
            <div className="h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
              <div className="h-2 rounded-full" style={{ width: `${val}%`, background: bg, transition: 'width 1s ease' }}></div>
            </div>
          </div>
        ))}
      </div>

      {r.ranking && (
        <div className="rounded-xl p-4 mb-6" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)' }}>
          <div className="text-xs font-semibold tracking-wider uppercase mb-2" style={{ color: '#FBBF24' }}>Votre classement</div>
          {r.ranking.available ? (
            <div className="space-y-1.5 text-sm" style={{ color: 'rgba(255,255,255,0.8)' }}>
              {[['global', 'Général'], ['tech', 'Technique'], ['soft', 'Soft skills'], ['lang', 'Langue'], ['metier', 'Métier']].filter(([k]) => r.ranking[k]).map(([k, label]) => (
                <div key={k} className="flex justify-between">
                  <span>{label}</span>
                  <span className="font-semibold text-white">{r.ranking[k].rank === 1 ? '1er' : `${r.ranking[k].rank}e`} sur {r.ranking.total}{r.ranking[k].percentile !== null ? ` · mieux que ${r.ranking[k].percentile} %` : ''}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.6)' }}>Le classement s’affichera quand {r.ranking.min} personnes auront passé ce test ({r.ranking.total} pour l’instant). Il serait trompeur avant.</p>
          )}
        </div>
      )}

      {r.admitted && (
        <div className="rounded-xl p-3 mb-6 text-center text-sm font-medium" style={{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.3)', color: '#FBBF24' }}>
          🏆 Votre profil rejoint le Talent Pool certifié
        </div>
      )}

      <div className="flex gap-3">
        <Link href="/offres" className="flex-1 text-center py-3 rounded-xl text-sm font-medium" style={{ background: 'rgba(255,255,255,0.08)', color: 'white' }}>Voir les offres</Link>
        {r.code && (
          <Link href={`/certificat/${r.code}`} className="flex-1 text-center py-3 rounded-xl text-sm font-bold" style={{ background: 'linear-gradient(135deg,#F59E0B,#FBBF24)', color: '#0F172A', boxShadow: '0 6px 24px rgba(245,158,11,0.35)' }}>
            Mon certificat
          </Link>
        )}
      </div>
    </div>
    {r.profile?.skills?.length > 0 && (
      <div className="tl-rise w-full max-w-md rounded-3xl p-8" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.12)', boxShadow: '0 30px 80px rgba(0,0,0,0.35)' }}>
        <h2 className="text-lg font-extrabold text-white mb-5">Votre profil de compétences</h2>
        <ProfilePanel profile={r.profile} dark />
      </div>
    )}
    <ProgressPlan r={r} />
    {r.code && (
      <Link href={`/passeport/${r.code}`} className="tl-rise w-full max-w-md text-center py-3 rounded-xl text-sm font-bold" style={{ border: '1px solid rgba(251,191,36,0.5)', color: '#FBBF24' }}>
        Mon passeport de compétences (à partager)
      </Link>
    )}
    </>
  )
}

export default function Page() { return <Suspense><Resultats /></Suspense> }
