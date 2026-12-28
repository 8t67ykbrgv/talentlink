'use client'
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import ProfilePanel from '@/app/components/ProfilePanel'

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
    <main className="min-h-screen flex flex-col items-center p-6 gap-5" style={{ background: 'radial-gradient(ellipse at top, #1E293B 0%, #0F172A 60%)' }}>
      <div className="w-full max-w-md rounded-3xl p-8 mt-6" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.12)' }}>
        <h1 className="text-xl font-extrabold text-white mb-1">Merci d’avoir participé</h1>
        <p className="text-sm mb-6" style={{ color: 'rgba(255,255,255,0.6)' }}>Voici votre profil. Il n’est visible que par vous : gardez ce lien si vous voulez le revoir.</p>
        {err && <p className="text-red-300 text-sm">{err}</p>}
        {!r && !err && <p style={{ color: 'rgba(255,255,255,0.5)' }}>Chargement…</p>}
        {r && (
          <div className="space-y-4">
            {CATS.filter(([k]) => typeof r.categories?.[k] === 'number').map(([k, label]) => (
              <div key={k}>
                <div className="flex justify-between text-sm mb-1.5"><span style={{ color: 'rgba(255,255,255,0.65)' }}>{label}</span><span className="font-semibold text-white">{r.categories[k]}%</span></div>
                <div className="h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}><div className="h-2 rounded-full" style={{ width: `${r.categories[k]}%`, background: 'linear-gradient(90deg,#B45309,#FBBF24)' }} /></div>
              </div>
            ))}
          </div>
        )}
      </div>
      {r?.profile?.skills?.length > 0 && (
        <div className="w-full max-w-md rounded-3xl p-8" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.12)' }}>
          <h2 className="text-lg font-extrabold text-white mb-5">Votre profil de compétences</h2>
          <ProfilePanel profile={r.profile} dark />
        </div>
      )}
    </main>
  )
}
