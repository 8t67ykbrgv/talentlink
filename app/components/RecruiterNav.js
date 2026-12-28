import Link from 'next/link'
import { Logo } from '@/app/components/SiteShell'

// Barre de navigation commune de l'espace recruteur (même identité claire que le site public).
const LINKS = [
  { href: '/recruteur', label: 'Mes offres' },
  { href: '/talent-pool', label: 'Talent Pool' },
  { href: '/recruteur/equipes', label: 'Équipes' },
  { href: '/recruteur/sur-mesure', label: 'Test sur mesure' },
]

export default function RecruiterNav({ active, subtitle, right = null, noPrint = false }) {
  return (
    <header className={`${noPrint ? 'no-print ' : ''}sticky top-0 z-30`} style={{ background: 'rgba(255,255,255,.92)', backdropFilter: 'blur(14px) saturate(160%)', WebkitBackdropFilter: 'blur(14px) saturate(160%)', borderBottom: '1px solid var(--line)' }}>
      <div className="mx-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 sm:px-6 py-3" style={{ maxWidth: 1180 }}>
        <div className="flex items-center gap-3 min-w-0">
          <Logo />
          {subtitle && <span className="hidden md:block truncate text-sm pl-3 ml-1" style={{ color: 'var(--ink-3)', borderLeft: '1px solid var(--line)' }}>{subtitle}</span>}
        </div>
        <nav aria-label="Espace recruteur" className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto -mx-1 px-1">
          {LINKS.map(l => (
            <Link key={l.href} href={l.href}
              className="whitespace-nowrap text-sm px-3 py-1.5 rounded-full transition"
              style={active === l.href ? { background: 'var(--ink)', color: '#fff', fontWeight: 600 } : { color: 'var(--ink-2)', fontWeight: 500 }}>
              {l.label}
            </Link>
          ))}
          {right}
          <Link href="/" className="hidden sm:block whitespace-nowrap text-sm px-3 py-1.5" style={{ color: 'var(--ink-3)' }}>Accueil</Link>
        </nav>
      </div>
    </header>
  )
}
