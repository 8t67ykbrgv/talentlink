import LegalPage, { Section, Fill } from '@/app/components/LegalPage'
import { LEGAL } from '@/lib/legal'

export const metadata = { title: 'Mentions légales — TalentLink' }

export default function Page() {
  return (
    <LegalPage title="Mentions légales" updated="29 décembre 2026">
      <Section title="Éditeur du site">
        <p><Fill v={LEGAL.name} label="nom de la société" />, <Fill v={LEGAL.form} label="forme juridique" />, capital de <Fill v={LEGAL.capital} label="capital social" />.</p>
        <p>Immatriculation (SIRET) : <Fill v={LEGAL.siret} label="numéro SIRET" />. Siège social : <Fill v={LEGAL.address} label="adresse du siège" />.</p>
        <p>Directeur de la publication : <Fill v={LEGAL.director} label="nom du directeur de la publication" />.</p>
        <p>Contact : <Fill v={LEGAL.contact} label="email de contact" />.</p>
      </Section>
      <Section title="Hébergement et services techniques">
        <p>Le site est hébergé par Vercel Inc. Les données sont stockées dans une base de données Supabase, située dans l’Union européenne (Stockholm, Suède). Les emails sont envoyés via Resend.</p>
        <p>Adresses des hébergeurs : <Fill v={process.env.NEXT_PUBLIC_LEGAL_HOST_NOTE} label="adresses postales des hébergeurs, à reprendre de leurs mentions officielles" />.</p>
      </Section>
      <Section title="Propriété intellectuelle">
        <p>Les textes, questions, grilles de notation, interfaces et marques présentés sur ce site sont protégés. Toute reproduction sans autorisation écrite de l’éditeur est interdite.</p>
      </Section>
      <Section title="Signalement">
        <p>Pour signaler un contenu ou un problème, écrivez à l’adresse de contact ci-dessus.</p>
      </Section>
    </LegalPage>
  )
}
