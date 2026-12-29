import Link from 'next/link'
import SiteShell, { display } from '@/app/components/SiteShell'

export const metadata = { title: 'Talents invisibles' }

const BLOCKS = [
  { t: 'Un CV ne dit pas tout', p: "Un parcours atypique, une reconversion, l'absence de diplôme ou un trou dans le CV écartent souvent des candidats avant même qu'on regarde ce qu'ils savent faire." },
  { t: 'Un test pour tous, les mêmes règles', p: "Chaque candidat d'une offre passe les mêmes questions, dans les mêmes conditions. Le score ne dépend ni du nom, ni de l'âge, ni de l'école, et votre identité n'est dévoilée au recruteur que si vous êtes dans la liste finale." },
  { t: 'Un passeport qui vous appartient', p: "Après le test, vous recevez un rapport détaillé, un certificat vérifiable et un passeport de compétences que vous choisissez de partager." },
  { t: 'Un plan pour progresser', p: "Vos points forts, vos axes de travail et des pistes concrètes : un résultat n'est pas un verdict, c'est un point de départ." },
]
const PARTNERS = ["Missions locales et structures d'insertion", "Organismes de formation et écoles de la deuxième chance", "Associations d'aide au retour à l'emploi", "Entreprises engagées dans une démarche d'inclusion"]

export default function Talents() {
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL
  return (
    <SiteShell>
      <section className="tl-wrap" style={{ paddingTop: 'clamp(48px,8vw,96px)', paddingBottom: 40, maxWidth: 860 }}>
        <span className="tl-eyebrow">Talents invisibles</span>
        <h1 className="tl-h1 mt-4" style={{ ...display }}>Ce que vous savez faire compte plus que votre parcours.</h1>
        <p className="tl-lead mt-5">TalentLink met en avant les compétences réelles de celles et ceux que les CV laissent de côté : reconversions, parcours sans diplôme, retours à l'emploi.</p>
        <div className="mt-8"><Link href="/offres" className="tl-btn tl-btn-gold">Passer un test gratuitement</Link></div>
      </section>
      <section className="tl-wrap grid sm:grid-cols-2 gap-5" style={{ paddingBottom: 56, maxWidth: 980 }}>
        {BLOCKS.map(b => (
          <div key={b.t} className="tl-card p-7">
            <h2 className="text-xl font-bold mb-2" style={{ ...display, color: 'var(--ink)' }}>{b.t}</h2>
            <p style={{ color: 'var(--ink-2)' }}>{b.p}</p>
          </div>
        ))}
      </section>
      <section className="tl-wrap" style={{ paddingBottom: 80, maxWidth: 860 }}>
        <div className="tl-card p-8 sm:p-10" style={{ background: 'var(--ink)', borderColor: 'var(--ink)' }}>
          <h2 className="text-2xl sm:text-3xl font-bold mb-3" style={{ ...display, color: '#fff' }}>Vous accompagnez des personnes en recherche d'emploi ?</h2>
          <p className="mb-5" style={{ color: 'rgba(255,255,255,.7)' }}>Nous cherchons à travailler avec :</p>
          <ul className="space-y-2 mb-8" style={{ color: 'rgba(255,255,255,.88)' }}>
            {PARTNERS.map(x => <li key={x}>• {x}</li>)}
          </ul>
          {contact
            ? <a href={`mailto:${contact}?subject=Partenariat%20TalentLink`} className="tl-btn tl-btn-gold">Devenir partenaire</a>
            : <p className="text-sm" style={{ color: 'rgba(255,255,255,.6)' }}>Les contacts partenaires seront bientôt disponibles.</p>}
        </div>
        <p className="text-sm mt-6" style={{ color: 'var(--ink-3)' }}>Les résultats sont des indicateurs qui aident à décider : la décision de recrutement reste humaine.</p>
      </section>
    </SiteShell>
  )
}
