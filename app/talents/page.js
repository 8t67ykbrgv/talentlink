import Link from 'next/link'

export const metadata = { title: 'Talents invisibles — TalentLink' }

const BLOCKS = [
  { t: 'Un CV ne dit pas tout', p: "Un parcours atypique, une reconversion, l'absence de diplôme ou un trou dans le CV écartent souvent des candidats avant même qu'on regarde ce qu'ils savent faire." },
  { t: 'Un test pour tous, les mêmes règles', p: "Chaque candidat d'une offre passe les mêmes questions, dans les mêmes conditions. Le score ne dépend ni du nom, ni de l'âge, ni de l'école, et votre identité n'est dévoilée au recruteur que si vous êtes dans la liste finale." },
  { t: 'Un passeport qui vous appartient', p: "Après le test, vous recevez un rapport détaillé, un certificat vérifiable et un passeport de compétences que vous choisissez de partager." },
  { t: 'Un plan pour progresser', p: "Vos points forts, vos axes de travail et des pistes concrètes : un résultat n'est pas un verdict, c'est un point de départ." },
]
const PARTNERS = ['Missions locales et structures d\'insertion', 'Organismes de formation et écoles de la deuxième chance', 'Associations d\'aide au retour à l\'emploi', 'Entreprises engagées dans une démarche d\'inclusion']

export default function Talents() {
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL
  const gold = { background: 'linear-gradient(135deg,#F59E0B,#FBBF24)', color: '#0F172A' }
  return (
    <main className="min-h-screen" style={{ background: 'radial-gradient(ellipse at top, #1E293B 0%, #0F172A 55%)', color: 'white' }}>
      <nav className="px-6 py-5 flex items-center justify-between max-w-5xl mx-auto">
        <Link href="/" className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-extrabold" style={gold}>TL</span>
          <span className="font-semibold">TalentLink</span>
        </Link>
        <Link href="/offres" className="text-sm" style={{ color: '#94A3B8' }}>Voir les offres</Link>
      </nav>
      <section className="max-w-3xl mx-auto px-6 pt-16 pb-12">
        <p className="text-sm uppercase tracking-widest mb-4" style={{ color: '#FBBF24' }}>Talents invisibles</p>
        <h1 className="text-4xl sm:text-6xl font-extrabold leading-tight mb-6">Ce que vous savez faire compte plus que votre parcours.</h1>
        <p className="text-lg mb-8" style={{ color: 'rgba(255,255,255,0.65)' }}>TalentLink met en avant les compétences réelles de celles et ceux que les CV laissent de côté : reconversions, parcours sans diplôme, retours à l'emploi.</p>
        <Link href="/offres" className="inline-block px-8 py-4 rounded-full font-bold" style={gold}>Passer un test gratuitement</Link>
      </section>
      <section className="max-w-4xl mx-auto px-6 py-8 grid sm:grid-cols-2 gap-5">
        {BLOCKS.map(b => (
          <div key={b.t} className="rounded-3xl p-7" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <h2 className="text-xl font-extrabold mb-2">{b.t}</h2>
            <p style={{ color: 'rgba(255,255,255,0.62)' }}>{b.p}</p>
          </div>
        ))}
      </section>
      <section className="max-w-3xl mx-auto px-6 py-14">
        <h2 className="text-3xl font-extrabold mb-3">Vous accompagnez des personnes en recherche d'emploi ?</h2>
        <p className="mb-5" style={{ color: 'rgba(255,255,255,0.62)' }}>Nous cherchons à travailler avec :</p>
        <ul className="space-y-2 mb-8" style={{ color: 'rgba(255,255,255,0.8)' }}>
          {PARTNERS.map(x => <li key={x}>• {x}</li>)}
        </ul>
        {contact
          ? <a href={`mailto:${contact}?subject=Partenariat%20TalentLink`} className="inline-block px-7 py-3 rounded-full font-bold" style={gold}>Devenir partenaire</a>
          : <p className="text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>Les contacts partenaires seront bientôt disponibles.</p>}
      </section>
      <footer className="max-w-3xl mx-auto px-6 py-10 text-sm" style={{ color: '#94A3B8' }}>
        Les résultats sont des indicateurs qui aident à décider : la décision de recrutement reste humaine.
      </footer>
    </main>
  )
}
