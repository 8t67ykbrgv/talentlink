import LegalPage, { Section, Fill } from '@/app/components/LegalPage'
import { LEGAL } from '@/lib/legal'

export const metadata = { title: 'Politique de confidentialité — TalentLink' }

export default function Page() {
  return (
    <LegalPage title="Politique de confidentialité" updated="29 décembre 2026">
      <Section title="Qui est responsable de vos données ?">
        <p><Fill v={LEGAL.name} label="nom de la société" />, <Fill v={LEGAL.address} label="adresse du siège" />. Contact pour toute question sur vos données : <Fill v={LEGAL.contact} label="email de contact" />.</p>
      </Section>

      <Section title="Quelles données collectons-nous ?">
        <p><b>Si vous passez un test (candidat)</b> : votre nom et votre adresse email ; vos réponses (choix, textes, code) ; le temps passé sur chaque question ; le nombre de changements d’onglet et de copier-coller pendant le test, et un indicateur de confiance qui en est déduit ; vos scores par catégorie et votre score global ; le certificat éventuellement délivré, avec son code de vérification.</p>
        <p><b>Ce que nous ne faisons pas</b> : aucune caméra, aucun micro, aucun enregistrement d’écran ni analyse de visage ou de voix.</p>
        <p><b>Aménagement de temps</b> : si un recruteur a prévu du temps supplémentaire pour vous, nous conservons votre email et un coefficient (par exemple ×1,5), jamais le motif.</p>
        <p><b>Si vous êtes recruteur</b> : votre email, votre nom, votre entreprise, vos offres, vos tests et vos corrections de notes.</p>
      </Section>

      <Section title="Pourquoi, et sur quelle base ?">
        <p>Vos données servent à : faire passer le test et calculer votre score ; délivrer un certificat vérifiable ; permettre au recruteur de l’offre à laquelle vous candidatez de consulter votre résultat ; faire apparaître, si vous êtes admis, un profil pseudonymisé dans le Talent Pool consulté par des recruteurs ; envoyer l’invitation d’un recruteur ; prévenir les abus.</p>
        <p>Base juridique : <Fill v={process.env.NEXT_PUBLIC_LEGAL_BASIS} label="base juridique de chaque finalité (exécution de la démarche, intérêt légitime, consentement), à faire valider par un juriste" />.</p>
      </Section>

      <Section title="Correction assistée par intelligence artificielle">
        <p>Les réponses rédigées (questions ouvertes, mises en situation, code) peuvent être corrigées avec l’aide d’une IA, à partir d’une grille de critères. Votre nom et votre email ne lui sont pas transmis, seulement la question, la grille et votre réponse. Le recruteur voit la note proposée, sa justification, et peut la corriger. Une réponse que ni l’IA ni le recruteur n’a notée ne compte pas dans le score.</p>
        <p>L’admission au Talent Pool et la délivrance d’un certificat reposent sur un score calculé automatiquement par rapport à un seuil défini par l’offre. La décision de recruter reste prise par une personne. Pour contester une note, écrivez-nous : une personne la réexaminera.</p>
        <p>Les signaux de passation (onglets, copier-coller, vitesse de réponse) donnent un indicateur à confirmer, jamais un refus automatique : ils servent au recruteur à décider s’il veut un échange de confirmation.</p>
      </Section>

      <Section title="Qui voit vos données ?">
        <p>Dans l’espace du recruteur de l’offre, votre profil est d’abord présenté sans identité ; votre identité est communiquée à l’entreprise lorsque le recruteur dévoile la liste finale. Il peut lire vos réponses rédigées avant ce dévoilement pour les noter : votre nom, les emails, numéros de téléphone et liens y sont masqués automatiquement, mais d’autres détails que vous auriez écrits peuvent rester reconnaissables. Dans le Talent Pool, les recruteurs voient un pseudonyme et vos résultats, jamais votre email : s’ils vous invitent à un test, l’invitation part de notre serveur.</p>
        <p>Nos prestataires techniques : Supabase (base de données, Union européenne), Vercel (hébergement du site), Resend (envoi d’emails), Anthropic (correction assistée par IA). Transferts hors Union européenne et garanties : <Fill v={process.env.NEXT_PUBLIC_LEGAL_TRANSFERS} label="à documenter avec un juriste (clauses contractuelles, contrats de sous-traitance)" />.</p>
      </Section>

      <Section title="Combien de temps ?">
        <p>Durée de conservation : <Fill v={process.env.NEXT_PUBLIC_LEGAL_RETENTION} label="durée de conservation à définir" />. Vous pouvez supprimer vos données à tout moment (voir ci-dessous).</p>
        <p><b>Après une suppression</b> : pour éviter qu’un même test soit passé deux fois, nous gardons une empreinte chiffrée de votre email, liée à l’offre, pendant 6 mois à compter du passage du test. Elle ne contient ni votre nom, ni vos réponses, ni vos scores, et ne permet pas de lire votre email. Passé ce délai, elle n’est plus utilisée et elle est effacée lors du nettoyage suivant.</p>
      </Section>

      <Section title="Vos droits">
        <p>Depuis la page de résultats de votre test, vous pouvez : <b>télécharger</b> toutes les données conservées sur votre tentative (accès et portabilité) ; les <b>supprimer</b> définitivement (effacement) ; ne plus apparaître dans le <b>Talent Pool</b>. Pour la rectification, la limitation, l’opposition ou toute autre demande, écrivez à <Fill v={LEGAL.contact} label="email de contact" />.</p>
        <p>Vous pouvez aussi introduire une réclamation auprès de la CNIL (cnil.fr).</p>
      </Section>

      <Section title="Cookies et traceurs">
        <p>Le site n’utilise ni cookie publicitaire ni outil de mesure d’audience. L’espace recruteur utilise le stockage du navigateur nécessaire à la connexion.</p>
      </Section>
    </LegalPage>
  )
}
