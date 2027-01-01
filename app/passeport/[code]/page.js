'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import ProfilePanel from '@/app/components/ProfilePanel'
import CandidateShell from '@/app/components/CandidateShell'

export default function Passeport() {
  const { code } = useParams()
  const [p, setP] = useState(null)
  const [error, setError] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetch(`/api/passeport/${code}`).then(r => r.ok ? r.json() : Promise.reject()).then(setP).catch(() => setError(true))
  }, [code])

  const shell = (c) => <CandidateShell width="max-w-lg" center={false}>{c}</CandidateShell>
  if (error) return shell(<p className="text-center mt-16" style={{ color: 'var(--ink-3)' }}>Passeport introuvable</p>)
  if (!p) return shell(<p className="text-center mt-16" style={{ color: 'var(--ink-3)' }}>Chargement…</p>)

  const date = new Date(p.issued_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
  async function copy() {
    try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch {}
  }
  const cats = [['Technique', p.tech], ['Soft skills', p.soft], ['Langue', p.lang], ['Métier', p.metier]].filter(([, v]) => v > 0)
  const display = { fontFamily: 'var(--font-display), system-ui', letterSpacing: '-0.03em' }

  return shell(<>
    <div className="tl-card p-7 sm:p-8" style={{ boxShadow: '0 24px 60px rgba(11,21,48,.08)' }}>
      <span className="tl-chip tl-chip-gold mb-5">Passeport de compétences</span>
      <h1 className="text-4xl font-bold" style={{ ...display, color: 'var(--ink)' }}>{p.name}</h1>
      <p className="text-sm mt-1 mb-6" style={{ color: 'var(--ink-3)' }}>Évalué le {date}</p>
      <div className="flex items-end gap-3 mb-5">
        <span className="text-6xl font-bold" style={{ ...display, color: 'var(--ink)' }}>{p.global} %</span>
        <span className="text-sm pb-2" style={{ color: 'var(--ink-2)' }}>score global{p.pending?.count > 0 ? ' provisoire' : ''}</span>
      </div>
      {p.pending?.count > 0 && <p className="text-sm mb-4" style={{ color: 'var(--ink-2)' }}>{p.pending.count > 1 ? `${p.pending.count} réponses rédigées restent` : 'Une réponse rédigée reste'} à noter par le recruteur : ce score peut changer.</p>}
      <div className="grid grid-cols-2 gap-3">
        {cats.map(([l, v]) => (
          <div key={l} className="rounded-xl p-3" style={{ background: 'var(--surface)', border: '1px solid var(--line)' }}>
            <div className="text-xs" style={{ color: 'var(--ink-3)' }}>{l}</div>
            <div className="text-xl font-bold" style={{ color: 'var(--ink)' }}>{v} %</div>
          </div>
        ))}
      </div>
    </div>
    {p.profile?.skills?.length > 0 && (
      <div className="tl-card p-7 sm:p-8">
        <h2 className="text-xl font-bold mb-5" style={{ ...display, color: 'var(--ink)' }}>Profil de compétences</h2>
        <ProfilePanel profile={p.profile} />
      </div>
    )}
    <div className="w-full text-center space-y-3">
      <div className="flex flex-col sm:flex-row gap-3">
        <button onClick={copy} className="tl-btn tl-btn-gold flex-1">{copied ? 'Lien copié ✓' : 'Copier le lien du passeport'}</button>
        <Link href={`/certificat/${p.code}`} className="tl-btn tl-btn-line flex-1">Voir le certificat</Link>
      </div>
      <p className="text-xs" style={{ color: 'var(--ink-3)' }}>
        Résultat obtenu à un test de compétences TalentLink. Vérifiable avec le code {p.code} sur <Link href="/verifier" className="underline">la page de vérification</Link>. Ces indicateurs aident à décider, ils ne remplacent ni un entretien ni un jugement humain.
      </p>
    </div>
  </>)
}
