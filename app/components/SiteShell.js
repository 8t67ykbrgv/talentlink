import Link from 'next/link'

// Cadre commun des pages publiques : barre de navigation claire, contenu, pied de page.
const NAV = [
  { href: '/offres', label: 'Offres' },
  { href: '/talents', label: 'Talents invisibles' },
  { href: '/verifier', label: 'Vérifier un certificat' },
]

export const display = { fontFamily: 'var(--font-display), system-ui, sans-serif', letterSpacing: '-0.02em' }

export function Logo({ light = false }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="TalentLink, accueil">
      <span className="grid place-items-center font-extrabold" style={{ width: 30, height: 30, borderRadius: 9, background: light ? 'var(--gold)' : 'var(--ink)', color: light ? 'var(--ink)' : 'var(--gold)', fontSize: 13 }}>TL</span>
      <span className="font-bold text-[17px]" style={{ ...display, color: light ? '#fff' : 'var(--ink)' }}>TalentLink</span>
    </Link>
  )
}

export default function SiteShell({ children, active, narrow = false, bare = false }) {
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL
  return (
    <div className="min-h-screen flex flex-col" style={{ background: bare ? 'var(--paper)' : 'var(--surface)' }}>
      <header className="sticky top-0 z-40" style={{ background: 'rgba(251,251,253,.82)', backdropFilter: 'saturate(180%) blur(16px)', WebkitBackdropFilter: 'saturate(180%) blur(16px)', borderBottom: '1px solid var(--line)' }}>
        <div className="tl-wrap flex items-center justify-between gap-4 h-16">
          <Logo />
          <nav className="flex items-center gap-1 text-sm" aria-label="Navigation principale">
            {NAV.map(n => (
              <Link key={n.href} href={n.href} className="tl-link hidden md:inline rounded-lg px-3 py-2 transition-colors hover:bg-slate-100"
                style={{ color: active === n.href ? 'var(--ink)' : 'var(--ink-2)', fontWeight: active === n.href ? 600 : 500 }}
                aria-current={active === n.href ? 'page' : undefined}>{n.label}</Link>
            ))}
            <Link href="/offres" className="tl-link md:hidden rounded-lg px-3 py-2 font-medium" style={{ color: 'var(--ink-2)' }}>Offres</Link>
            <Link href="/login" className="tl-btn tl-btn-ink ml-1 sm:ml-2 whitespace-nowrap" style={{ padding: "10px 14px", fontSize: 14, borderRadius: 10 }}>Espace recruteur</Link>
          </nav>
        </div>
      </header>

      {bare ? <main className="flex-1">{children}</main>
        : <main className="flex-1 w-full mx-auto px-6 py-12" style={{ maxWidth: narrow ? 520 : 860 }}>{children}</main>}

      <footer style={{ background: '#fff', borderTop: '1px solid var(--line)' }}>
        <div className="tl-wrap py-10 grid gap-8 sm:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-3 text-sm max-w-xs" style={{ color: 'var(--ink-3)', lineHeight: 1.6 }}>Recrutement par compétences : des tests en ligne, des scores expliqués, des certificats que l’on peut vérifier.</p>
          </div>
          <div className="text-sm flex flex-col gap-2" style={{ color: 'var(--ink-2)' }}>
            <span className="font-semibold" style={{ color: 'var(--ink)' }}>Candidats</span>
            <Link href="/offres" className="hover:underline">Passer un test</Link>
            <Link href="/talents" className="hover:underline">Talents invisibles</Link>
            <Link href="/verifier" className="hover:underline">Vérifier un certificat</Link>
          </div>
          <div className="text-sm flex flex-col gap-2" style={{ color: 'var(--ink-2)' }}>
            <span className="font-semibold" style={{ color: 'var(--ink)' }}>Recruteurs</span>
            <Link href="/login" className="hover:underline">Espace recruteur</Link>
            {contact && <a href={`mailto:${contact}`} className="hover:underline">Contact</a>}
          </div>
        </div>
        <div className="tl-wrap pb-8 text-xs" style={{ color: 'var(--ink-3)' }}>© TalentLink</div>
      </footer>
    </div>
  )
}
