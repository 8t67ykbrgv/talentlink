import SiteShell, { display } from '@/app/components/SiteShell'
import { LEGAL } from '@/lib/legal'

// Valeur légale : affichée telle quelle, ou repère visible si elle n'est pas encore renseignée.
export function Fill({ v, label }) {
  if (v) return <>{v}</>
  return <mark style={{ background: '#FFF3C4', padding: '0 4px', borderRadius: 4 }}>[À compléter : {label}]</mark>
}

export function Section({ title, children }) {
  return (
    <section className="mt-8">
      <h2 className="text-xl font-bold mb-2" style={{ ...display, color: 'var(--ink)' }}>{title}</h2>
      <div className="space-y-3 text-[15px]" style={{ color: 'var(--ink-2)', lineHeight: 1.7 }}>{children}</div>
    </section>
  )
}

export default function LegalPage({ title, updated, children }) {
  return (
    <SiteShell>
      <h1 className="text-3xl font-bold" style={{ ...display, color: 'var(--ink)' }}>{title}</h1>
      <p className="text-sm mt-1" style={{ color: 'var(--ink-3)' }}>Dernière mise à jour : {updated}</p>
      {!LEGAL.reviewed && (
        <div role="note" className="mt-5 rounded-xl p-4 text-sm" style={{ background: '#FFF8E1', border: '1px solid #F2D675', color: '#5C4500' }}>
          Version provisoire : ce texte décrit le fonctionnement actuel du service, mais il n’a pas encore été validé par un juriste et certaines informations de l’éditeur restent à compléter.
        </div>
      )}
      {children}
    </SiteShell>
  )
}
