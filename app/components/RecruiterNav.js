import Link from 'next/link'

// Barre de navigation commune de l'espace recruteur (identité marine / or).
const LINKS = [
  { href: '/recruteur', label: 'Mes offres' },
  { href: '/talent-pool', label: 'Talent Pool' },
  { href: '/recruteur/equipes', label: 'Équipes' },
  { href: '/recruteur/sur-mesure', label: 'Test sur mesure' },
]

export default function RecruiterNav({ active, subtitle }) {
  return (
    <nav className="sticky top-0 z-30 px-6 py-3.5 flex items-center justify-between gap-4 flex-wrap"
      style={{ background: 'linear-gradient(180deg,#0F172A,#111c33)', borderBottom: '1px solid rgba(251,191,36,.25)' }}>
      <Link href="/recruteur" className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#FBBF24,#B45309)' }}>
          <span className="text-sm font-extrabold" style={{ color: '#0F172A' }}>TL</span>
        </div>
        <span className="font-semibold text-white">TalentLink</span>
        {subtitle && <><span style={{ color: '#475569' }}>·</span><span className="text-sm" style={{ color: '#94A3B8' }}>{subtitle}</span></>}
      </Link>
      <div className="flex items-center gap-5">
        {LINKS.map(l => (
          <Link key={l.href} href={l.href}
            className="text-sm transition"
            style={{ color: active === l.href ? '#FBBF24' : '#94A3B8', fontWeight: active === l.href ? 600 : 400 }}>
            {l.label}
          </Link>
        ))}
        <Link href="/" className="text-sm" style={{ color: '#64748B' }}>Accueil</Link>
      </div>
    </nav>
  )
}
