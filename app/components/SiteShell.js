import Link from 'next/link'

// Cadre commun des pages publiques : barre de navigation, fond marine, pied de page.
const NAV = [
  { href: '/offres', label: 'Offres' },
  { href: '/talents', label: 'Talents invisibles' },
  { href: '/verifier', label: 'Vérifier un certificat' },
]

export const display = { fontFamily: 'var(--font-display), system-ui, sans-serif', letterSpacing: '-0.02em' }

export default function SiteShell({ children, active, narrow = false }) {
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL
  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'radial-gradient(1200px 600px at 50% -10%, #1E293B 0%, #0F172A 55%, #0B1222 100%)' }}>
      <header className="sticky top-0 z-40" style={{ background: 'rgba(15,23,42,.72)', backdropFilter: 'saturate(180%) blur(20px)', WebkitBackdropFilter: 'saturate(180%) blur(20px)', borderBottom: '1px solid rgba(255,255,255,.10)' }}>
        <div className="mx-auto flex items-center justify-between gap-4 px-6 h-16" style={{ maxWidth: 1100 }}>
          <Link href="/" className="flex items-center gap-2.5" aria-label="TalentLink, accueil">
            <span className="grid place-items-center rounded-[9px] font-extrabold" style={{ width: 30, height: 30, background: 'linear-gradient(135deg,#F59E0B,#FBBF24)', color: '#0F172A', fontSize: 13 }}>TL</span>
            <span className="text-white font-bold text-[17px]" style={display}>TalentLink</span>
          </Link>
          <nav className="flex items-center gap-5 text-sm" aria-label="Navigation principale">
            {NAV.map(n => (
              <Link key={n.href} href={n.href} className="hidden sm:inline transition-colors hover:text-white"
                style={{ color: active === n.href ? '#FBBF24' : 'rgba(255,255,255,.72)', fontWeight: active === n.href ? 600 : 400 }}>{n.label}</Link>
            ))}
            <Link href="/offres" className="sm:hidden" style={{ color: active === '/offres' ? '#FBBF24' : 'rgba(255,255,255,.72)' }}>Offres</Link>
            <Link href="/login" className="rounded-full px-4 py-1.5 font-semibold" style={{ background: 'white', color: '#0F172A' }}>Espace recruteur</Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full mx-auto px-6 py-10" style={{ maxWidth: narrow ? 560 : 860 }}>{children}</main>

      <footer style={{ borderTop: '1px solid rgba(255,255,255,.08)' }}>
        <div className="mx-auto px-6 py-8 flex flex-wrap justify-between gap-4 text-sm" style={{ maxWidth: 1100, color: '#94A3B8' }}>
          <span>© TalentLink</span>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/offres" className="hover:text-white">Offres</Link>
            <Link href="/talents" className="hover:text-white">Talents invisibles</Link>
            <Link href="/verifier" className="hover:text-white">Vérifier un certificat</Link>
            <Link href="/login" className="hover:text-white">Espace recruteur</Link>
            {contact && <a href={`mailto:${contact}`} className="hover:text-white">Contact</a>}
          </div>
        </div>
      </footer>
    </div>
  )
}
