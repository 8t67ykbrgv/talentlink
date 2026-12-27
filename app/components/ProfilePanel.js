'use client'
import RadarChart from '@/app/components/RadarChart'

// Profil de compétences : hard skills (par compétence, avec niveau estimé) et soft skills (radar).
// dark = fond sombre (page résultats candidat) ; sinon fond clair (tableau de bord recruteur).
export default function ProfilePanel({ profile, dark = false, forRecruiter = false }) {
  const skills = profile?.skills || []
  if (skills.length === 0) return null
  const hard = skills.filter(s => s.group !== 'soft').sort((a, b) => b.pct - a.pct)
  const soft = skills.filter(s => s.group === 'soft')

  const txt = dark ? 'rgba(255,255,255,0.7)' : '#4B5563'
  const strong = dark ? 'white' : '#111827'
  const track = dark ? 'rgba(255,255,255,0.08)' : '#F3F4F6'
  const muted = dark ? 'rgba(255,255,255,0.45)' : '#9CA3AF'
  const bar = (pct) => pct >= 80 ? 'linear-gradient(90deg,#F59E0B,#FBBF24)' : pct >= 60 ? 'linear-gradient(90deg,#B45309,#F59E0B)' : pct >= 40 ? 'linear-gradient(90deg,#94A3B8,#CBD5E1)' : 'linear-gradient(90deg,#64748B,#94A3B8)'

  const Row = ({ s }) => (
    <div className="mb-3">
      <div className="flex items-center justify-between text-sm mb-1 gap-2">
        <span style={{ color: txt }}>{s.name}</span>
        <span className="flex items-center gap-2">
          {s.levelName && <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: dark ? 'rgba(245,158,11,0.15)' : '#FEF3C7', color: dark ? '#FBBF24' : '#92400E' }}>{s.levelName}</span>}
          <span className="font-semibold" style={{ color: strong }}>{s.pct}%</span>
        </span>
      </div>
      <div className="h-2 rounded-full" style={{ background: track }}>
        <div className="h-2 rounded-full" style={{ width: `${s.pct}%`, background: bar(s.pct) }}></div>
      </div>
    </div>
  )

  const radar = Object.fromEntries(soft.map(s => [s.name, s.pct]))

  return (
    <div>
      {hard.length > 0 && (
        <div className="mb-6">
          <div className="text-xs font-semibold tracking-wider uppercase mb-3" style={{ color: dark ? '#FBBF24' : '#B45309' }}>Compétences techniques et métier</div>
          {hard.map(s => <Row key={s.name} s={s} />)}
        </div>
      )}
      {soft.length > 0 && (
        <div className="mb-6">
          <div className="text-xs font-semibold tracking-wider uppercase mb-3" style={{ color: dark ? '#FBBF24' : '#B45309' }}>Profil comportemental</div>
          {soft.length >= 3 && (
            <div className="flex justify-center my-2"><RadarChart scores={radar} size={340} dark={dark} maxLabel={24} radiusFactor={0.28} labelFactor={1.22} /></div>
          )}
          {[...soft].sort((a, b) => b.pct - a.pct).map(s => <Row key={s.name} s={s} />)}
        </div>
      )}
      {(profile.strengths?.length > 0 || profile.toDevelop?.length > 0) && (
        <div className="grid sm:grid-cols-2 gap-3 mb-4">
          {profile.strengths?.length > 0 && (
            <div className="rounded-xl p-3" style={{ background: dark ? 'rgba(245,158,11,0.10)' : '#FFFBEB', border: dark ? '1px solid rgba(245,158,11,0.25)' : '1px solid #FDE68A' }}>
              <div className="text-xs font-semibold mb-1" style={{ color: dark ? '#FBBF24' : '#92400E' }}>Points forts</div>
              <div className="text-sm" style={{ color: txt }}>{profile.strengths.join(' · ')}</div>
            </div>
          )}
          {profile.toDevelop?.length > 0 && (
            <div className="rounded-xl p-3" style={{ background: dark ? 'rgba(255,255,255,0.04)' : '#F9FAFB', border: dark ? '1px solid rgba(255,255,255,0.1)' : '1px solid #E5E7EB' }}>
              <div className="text-xs font-semibold mb-1" style={{ color: txt }}>Axes de progression</div>
              <div className="text-sm" style={{ color: txt }}>{profile.toDevelop.join(' · ')}</div>
            </div>
          )}
        </div>
      )}
      <p className="text-xs" style={{ color: muted }}>
        {forRecruiter
          ? "Indicateurs d'aide à la décision, pas un verdict. Ce profil ne remplace pas un entretien : la décision finale reste humaine."
          : "Ces indicateurs décrivent vos réponses à ce test. Ils ne remplacent pas un entretien et ne constituent pas une décision automatique."}
      </p>
    </div>
  )
}
