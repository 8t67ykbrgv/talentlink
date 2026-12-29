import LegalPage, { Section, Fill } from '@/app/components/LegalPage'
import { LEGAL } from '@/lib/legal'

export const metadata = { title: 'Conditions d’utilisation — TalentLink' }

export default function Page() {
  return (
    <LegalPage title="Conditions d’utilisation" updated="29 décembre 2026">
      <Section title="Le service">
        <p>TalentLink permet à des recruteurs de proposer des tests de compétences en ligne et à des candidats de les passer, d’obtenir un score expliqué et, selon leur résultat, un certificat vérifiable et une place dans un Talent Pool. Le service est édité par <Fill v={LEGAL.name} label="nom de la société" />.</p>
      </Section>
      <Section title="Pour les candidats">
        <p>Les tests sont passés à distance, sans surveillance. Le temps est limité par question et on ne revient pas en arrière. Merci de répondre seul, sans aide extérieure ni outil non autorisé, et de ne pas diffuser les questions. Le nombre de changements d’onglet et de copier-coller est enregistré et signalé au recruteur comme un indicateur à confirmer.</p>
        <p>Un score et un certificat sont une indication de compétences à un moment donné, ni un diplôme ni une promesse d’embauche. Une note proposée par une IA peut être corrigée par le recruteur ; vous pouvez demander son réexamen.</p>
      </Section>
      <Section title="Pour les recruteurs">
        <p>Les scores sont une aide à la décision, qui ne remplace ni un entretien ni votre responsabilité de recruteur. Vous vous engagez à ne pas utiliser les résultats pour une discrimination interdite par la loi, à respecter la confidentialité des données des candidats et à n’inviter que des personnes que vous avez une raison légitime de contacter. Les contenus des modèles de tests sont fournis à titre indicatif, sans validation par un expert de chaque métier : adaptez-les et relisez-les avant usage.</p>
      </Section>
      <Section title="Disponibilité et responsabilité">
        <p>Nous faisons au mieux pour que le service soit disponible, sans garantie d’absence d’interruption. Limites de responsabilité : <Fill v={process.env.NEXT_PUBLIC_LEGAL_LIABILITY} label="clauses de responsabilité, à rédiger avec un juriste" />.</p>
      </Section>
      <Section title="Tarifs">
        <p>Conditions tarifaires : <Fill v={process.env.NEXT_PUBLIC_LEGAL_PRICING} label="à définir lorsque l’offre payante existera" />.</p>
      </Section>
      <Section title="Droit applicable">
        <p><Fill v={process.env.NEXT_PUBLIC_LEGAL_LAW} label="droit applicable et juridiction compétente, à définir avec un juriste" />.</p>
      </Section>
    </LegalPage>
  )
}
