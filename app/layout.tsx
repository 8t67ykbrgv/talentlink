import { Bricolage_Grotesque, Instrument_Serif, Inter } from 'next/font/google'
import './globals.css'

// Trois polices = l'identité TalentLink :
// - Bricolage Grotesque : titres (caractère, moderne)
// - Instrument Serif (italique) : mots mis en valeur, touche élégante
// - Inter : texte courant, lisible
const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-display', display: 'swap' })
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-serif', display: 'swap' })
const body = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' })

export const metadata = {
  title: { default: 'TalentLink — Recrutement par compétences', template: '%s — TalentLink' },
  description: 'TalentLink évalue les candidats sur leurs compétences, pas sur leur CV : tests en ligne, scores transparents, certificats vérifiables.',
  openGraph: {
    title: 'TalentLink — Le talent avant le CV',
    description: 'Tests de compétences, scores transparents, certificats vérifiables en ligne.',
    locale: 'fr_FR',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${display.variable} ${serif.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  )
}
