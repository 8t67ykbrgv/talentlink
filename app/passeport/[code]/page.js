'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import ProfilePanel from '@/app/components/ProfilePanel'

export default function Passeport() {
  const { code } = useParams()
  const [p, setP] = useState(null)
  const [error, setError] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetch(`/api/passeport/${code}`).then(r => r.ok ? r.json() : Promise.reject()).then(setP).catch(() => setError(true))
  }, [code])

  const shell = (c) => <main className="min-h-screen flex flex-col items-center gap-6 p-6 py-10" style={{ background: 'radial-gradient(ellipse at top, #1E293B 0%, #0F172A 60%)' }}>{c}</main>
  if (error) return shell(<p className="text-white/50 mt-20">Passeport introuvable</p>)
  if (!p) return shell(<p className="text-white/50 mt-20">Chargement...</p>)

  const date = new Date(p.issued_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
  async function copy() {
    try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch {}
  }
  const cats = [['Technique', p.tech], ['Soft skills', p.soft], ['Langue', p.lang], ['Métier', p.metier]].filter(([, v]) => v > 0)

  return shell(<>
    <div className="w-full max-w-lg rounded-3xl p-8" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(245,158,11,0.28)', boxShadow: '0 30px 80px rgba(0,0,0,0.45)' }}>
      <div className="flex items-center justify-between mb-6">
        <div className="inline-block rounded-lg px-3 py-1" style={{ background: 'linear-gradient(135deg,#F59E0B,#FBBF24)' }}>
          <span className="text-xs font-extrabold" style={{ color: '#0F172A' }}>TalentLink</span>
        </div>
        <span className="text-xs uppercase tracking-widest" style={{ color: '#FBBF24' }}>Passeport de compétences</span>
      </div>
      <h1 className="text-3xl font-extrabold text-white">{p.name}</h1>
      <p className="text-sm mt-1 mb-6" style={{ color: 'rgba(255,255,255,0.5)' }}>Évalué le {date}</p>
      <div className="flex items-end gap-3 mb-5">
        <span className="text-5xl font-extrabold" style={{ color: '#FBBF24' }}>{p.global}%</span>
        <span className="text-sm pb-2" style={{ color: 'rgba(255,255,255,0.55)' }}>score global</span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {cats.map(([l, v]) => (
          <div key={l} className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.05)' }}>
            <div className="text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>{l}</div>
            <div className="text-xl font-bold text-white">{v}%</div>
          </div>
        ))}
      </div>
    </div>
    {p.profile?.skills?.length > 0 && (
      <div className="w-full max-w-lg rounded-3xl p-8" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.12)' }}>
        <h2 className="text-lg font-extrabold text-white mb-5">Profil de compétences</h2>
        <ProfilePanel profile={p.profile} dark />
      </div>
    )}
    <div className="w-full max-w-lg text-center space-y-3">
      <div className="flex gap-3">
        <button onClick={copy} className="flex-1 py-3 rounded-xl text-sm font-bold" style={{ background: 'linear-gradient(135deg,#F59E0B,#FBBF24)', color: '#0F172A' }}>{copied ? 'Lien copié ✓' : 'Copier le lien du passeport'}</button>
        <Link href={`/certificat/${p.code}`} className="flex-1 py-3 rounded-xl text-sm font-medium" style={{ background: 'rgba(255,255,255,0.08)', color: 'white' }}>Voir le certificat</Link>
      </div>
      <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
        Résultat obtenu à un test de compétences TalentLink. Vérifiable avec le code {p.code} sur <Link href="/verifier" className="underline">la page de vérification</Link>. Ces indicateurs aident à décider, ils ne remplacent ni un entretien ni un jugement humain.
      </p>
    </div>
  </>)
}
