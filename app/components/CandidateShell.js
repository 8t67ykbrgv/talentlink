import { Logo } from '@/app/components/SiteShell'

// Cadre commun du parcours candidat (test, résultats, passeport) : fond clair, logo, contenu centré.
export default function CandidateShell({ children, width = 'max-w-md', center = true, right = null }) {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--surface)' }}>
      <header className="px-6 py-4 flex items-center justify-between" style={{ background: '#fff', borderBottom: '1px solid var(--line)' }}>
        <Logo />
        {right}
      </header>
      <main className={`flex-1 flex flex-col items-center gap-5 px-5 py-8 sm:py-12 ${center ? 'justify-center' : ''}`}>
        <div className={`w-full ${width} flex flex-col gap-5`}>{children}</div>
      </main>
    </div>
  )
}
