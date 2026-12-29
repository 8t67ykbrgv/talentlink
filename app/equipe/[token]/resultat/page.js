'use client'
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import ProfilePanel from '@/app/components/ProfilePanel'
import CandidateShell from '@/app/components/CandidateShell'

const CATS = [['tech', 'Technique'], ['soft', 'Soft skills'], ['lang', 'Langue'], ['metier', 'Métier']]

export default function ResultatSalarie() {
  const { token } = useParams()
  const [r, setR] = useState(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    fetch(`/api/equipe/${token}/resultat`).then(async res => {
      const d = await res.json()
      if (!res.ok) setErr(d.error || 'Résultat indisponible'); else setR(d)
    }).catch(() => setErr('Impossible de charger'))
  }, [token])

  return (
    <CandidateShell>
      <div className="tl-card p-7 sm:p-8" style={{ boxShadow: '0 24px 60px rgba(11,21,48,.08)' }}>
        <h1 className="text-2xl font-bold mb-1" style={{ fontFamily: 'var(--font-display), system-ui', letterSpacing: '-0.025em', color: 'var(--ink)' }}>Merci d’avoir participé</h1>
        <p className="text-sm mb-6" style={{ color: 'var(--ink-2)' }}>Voici votre profil. Il n’est visible que par vous : gardez ce lien si vous voulez le revoir.</p>
        {err && <p className="text-sm" style={{ color: '#B42318' }}>{err}</p>}
        {!r && !err && <p style={{ color: 'var(--ink-3)' }}>Chargement…</p>}
        {r && (
          <div className="space-y-4">
            {CATS.filter(([k]) => typeof r.categories?.[k] === 'number').map(([k, label]) => (
              <div key={k}>
                <div className="flex justify-between text-sm mb-1.5"><span style={{ color: 'var(--ink-2)' }}>{label}</span><span className="font-semibold" style={{ color: 'var(--ink)' }}>{r.categories[k]}%</span></div>
                <div className="h-2 rounded-full" style={{ background: 'var(--surface)' }}><div className="h-2 rounded-full" style={{ width: `${r.categories[k]}%`, background: 'linear-gradient(90deg,#F5A524,#FBBF24)' }} /></div>
              </div>
            ))}
          </div>
        )}
      </div>
      {r?.profile?.skills?.length > 0 && (
        <div className="tl-card p-7 sm:p-8">
          <h2 className="text-xl font-bold mb-5" style={{ fontFamily: 'var(--font-display), system-ui', letterSpacing: '-0.025em', color: 'var(--ink)' }}>Votre profil de compétences</h2>
          <ProfilePanel profile={r.profile} />
        </div>
      )}
    </CandidateShell>
  )
}
