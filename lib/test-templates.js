import { MORE_TEMPLATES } from './test-templates-more'
import { DEEP_TEMPLATES } from './deep-templates'

// Modèles de tests TalentLink : le recruteur les copie dans son offre, puis les adapte librement.
// Catégories : tech, soft, lang, metier. Les QCM ont 4 choix ; correct_answer = numéro du bon choix (0 = premier).

const qcm = (category, content, options, correct_answer, points = 10) => ({ type: 'qcm', category, content, options, correct_answer, points })
const free = (type, category, content, points = 15) => ({ type, category, content, points, options: ['', '', '', ''], correct_answer: 0 })

const BASE_TEMPLATES = [
  {
    id: 'dev-web',
    icon: '💻',
    title: 'Développeur web',
    description: 'JavaScript, HTTP, CSS, sécurité, réflexes en production.',
    duration_minutes: 40,
    questions: [
      qcm('tech', 'En JavaScript, que renvoie `typeof null` ?', ['null', 'object', 'undefined', 'number'], 1),
      qcm('tech', "Quelle méthode de tableau renvoie un NOUVEAU tableau contenant le résultat d'une fonction appliquée à chaque élément ?", ['forEach', 'push', 'map', 'reduce'], 2),
      qcm('tech', 'Quel code de statut HTTP signifie « ressource non trouvée » ?', ['200', '301', '500', '404'], 3),
      qcm('tech', 'En CSS, quelle déclaration rend un conteneur « flexible » ?', ['display: flex', 'position: flex', 'float: flex', 'flex-mode: on'], 0),
      qcm('tech', 'Quelle est la bonne pratique principale contre les injections SQL ?', ['Écrire les requêtes en majuscules', 'Cacher le nom des tables', 'Utiliser des requêtes paramétrées', 'Limiter la longueur des champs'], 2),
      qcm('tech', 'Que fait la commande `git commit` ?', ["Envoie les modifications vers le serveur distant", "Enregistre dans l'historique local un instantané des modifications indexées", 'Récupère les modifications du serveur', 'Crée une nouvelle branche'], 1),
      free('code', 'tech', "Écrivez une fonction qui reçoit un tableau de nombres et renvoie la somme des nombres pairs (dans le langage de votre choix). Expliquez brièvement votre approche.", 20),
      free('open', 'tech', "Expliquez la différence entre une requête GET et une requête POST, et donnez un cas d'usage de chacune."),
      free('situation', 'metier', "Un bug critique est signalé en production le vendredi à 17 h. Décrivez vos premières actions, dans l'ordre."),
      free('situation', 'soft', "Un collègue critique vivement, en relecture, une de vos décisions techniques. Comment réagissez-vous ?"),
      qcm('lang', 'Which sentence is correct?', ['The build have failed because of a missing dependency.', 'The build is fail because of a missing dependency.', 'The build failing because of a missing dependency.', 'The build has failed because of a missing dependency.'], 3),
    ],
  },
  {
    id: 'commercial',
    icon: '🤝',
    title: 'Commercial / Business developer',
    description: 'Qualification, objections, suivi des objectifs, posture client.',
    duration_minutes: 35,
    questions: [
      qcm('metier', 'Que signifie « qualifier un prospect » ?', ['Lui envoyer une offre de prix', 'Vérifier son besoin, son budget, qui décide et dans quel délai', 'Lui présenter toutes les fonctionnalités du produit', 'Obtenir sa signature'], 1),
      qcm('metier', 'Un prospect dit « c’est trop cher ». Votre meilleure première réaction est de :', ['Baisser immédiatement le prix', 'Ignorer l’objection et continuer', 'Poser des questions pour comprendre à quoi il compare et ce qui compte pour lui', 'Mettre fin à l’échange'], 2),
      qcm('metier', 'Que mesure le taux de conversion commercial ?', ['Le pourcentage de prospects devenus clients', 'Le chiffre d’affaires par commercial', 'Le nombre d’appels passés', 'Le délai de livraison'], 0),
      qcm('tech', 'À quoi sert principalement un CRM ?', ['Rédiger des contrats juridiques', 'Gérer la paie', 'Concevoir des sites web', 'Centraliser et suivre les contacts et les opportunités commerciales'], 3),
      qcm('tech', "Un commercial a un objectif annuel de 240 000 €. Après 5 mois, il a réalisé 80 000 €. Quel montant mensuel moyen doit-il réaliser sur les 7 mois restants ?", ['Environ 16 000 €', 'Environ 22 900 €', 'Environ 34 300 €', 'Environ 40 000 €'], 1),
      qcm('soft', 'Un client en colère vous appelle. Vous commencez par :', ['Lui expliquer que ce n’est pas votre faute', 'Lui proposer immédiatement une remise', 'L’écouter sans l’interrompre et reformuler son problème', 'Le transférer à un collègue'], 2),
      free('open', 'metier', 'Décrivez comment vous préparez un premier rendez-vous avec un prospect.'),
      free('situation', 'metier', "Votre prospect utilise déjà un concurrent depuis 5 ans et en est plutôt satisfait. Quelle est votre approche ?"),
      free('situation', 'soft', "Vous avez manqué vos objectifs trois mois de suite alors que l'équipe est dans la moyenne. Que faites-vous ?"),
      qcm('lang', 'Which sentence is correct?', ['I look forward to hear from you.', 'I look forward to hearing from you.', 'I am looking forward hear you.', 'I look forward for hearing you.'], 1),
    ],
  },
  {
    id: 'comptable',
    icon: '📊',
    title: 'Comptable',
    description: 'Partie double, bilan, TVA, amortissement, Excel, rigueur.',
    duration_minutes: 40,
    questions: [
      qcm('metier', 'Dans le plan comptable général français, les comptes de classe 6 sont :', ['Les comptes de capitaux', 'Les comptes de produits', 'Les comptes de tiers', 'Les comptes de charges'], 3),
      qcm('metier', 'Que signifie le principe de la partie double ?', ['Chaque opération est saisie par deux personnes', 'Chaque opération est enregistrée au débit d’un compte et au crédit d’un autre, pour le même montant', 'Chaque facture est conservée en double exemplaire', 'Les comptes sont vérifiés par deux commissaires'], 1),
      qcm('metier', 'Que présente le bilan d’une entreprise ?', ['Les produits et les charges de l’exercice', 'Uniquement la trésorerie', 'Ce que l’entreprise possède (actif) et ce qu’elle doit (passif) à une date donnée', 'Les salaires versés'], 2),
      qcm('tech', 'Quel est le taux normal de TVA en France métropolitaine ?', ['5,5 %', '10 %', '20 %', '25 %'], 2),
      qcm('tech', 'Une facture est de 1 500 € hors taxes, avec une TVA à 20 %. Quel est le montant TTC ?', ['1 800 €', '1 520 €', '1 650 €', '3 000 €'], 0),
      qcm('tech', 'Une machine de 12 000 € est amortie en linéaire sur 5 ans. Quelle est la dotation annuelle ?', ['1 200 €', '2 000 €', '3 000 €', '2 400 €'], 3),
      qcm('tech', 'Quelle fonction Excel additionne les cellules qui répondent à un critère ?', ['SOMME.SI', 'NB.SI', 'RECHERCHEV', 'SI'], 0),
      free('open', 'metier', "Expliquez la différence entre une charge et une immobilisation, avec un exemple de chacune."),
      free('situation', 'soft', "À la clôture, vous découvrez une erreur dans une écriture passée par un collègue plus expérimenté. Que faites-vous ?"),
      qcm('lang', 'Which term is the English equivalent of « bilan » ?', ['Income statement', 'Balance sheet', 'Cash flow statement', 'Trial balance'], 1),
    ],
  },
  {
    id: 'support-client',
    icon: '🎧',
    title: 'Support client',
    description: 'Écoute, priorisation, SLA, RGPD, communication écrite.',
    duration_minutes: 30,
    questions: [
      qcm('soft', 'Un client écrit en majuscules, très énervé. Quelle première réponse est la plus adaptée ?', ['Lui répondre aussi fermement', 'Reconnaître son désagrément et lui dire que vous prenez son problème en charge', 'Lui envoyer la FAQ', 'Attendre qu’il se calme'], 1),
      qcm('metier', 'Que signifie « SLA » dans le support ?', ['Service Level Agreement : engagement de niveau de service', 'Sales Lead Analysis', 'System Login Access', 'Support Line Assistant'], 0),
      qcm('metier', 'Vous ne savez pas résoudre un ticket. Que faites-vous ?', ['Le fermer', 'Dire au client de rappeler plus tard', 'Le transmettre au bon interlocuteur avec un résumé clair, et en informer le client', 'Le laisser en attente'], 2),
      qcm('metier', 'Que mesure l’indicateur CSAT ?', ['La rapidité de réponse', 'Le nombre de tickets', 'Le coût par ticket', 'La satisfaction du client après une interaction'], 3),
      qcm('tech', 'Quelles informations sont indispensables pour reproduire un bug signalé par un client ?', ['Son âge', 'Les étapes réalisées, l’appareil ou le navigateur utilisé et le message d’erreur', 'Son adresse postale', 'Sa date d’inscription'], 1),
      qcm('tech', 'Un client demande la suppression de toutes ses données personnelles. Que faites-vous ?', ['Répondre que c’est impossible', 'Supprimer son compte sans vérifier son identité', 'Lui répondre dans un an', 'Suivre la procédure interne (vérification d’identité, transmission au responsable des données) et lui confirmer la prise en charge'], 3),
      free('situation', 'soft', "Votre erreur a retardé la livraison d'un client. Rédigez le message que vous lui envoyez."),
      free('situation', 'metier', "Trois clients urgents vous contactent en même temps. Comment priorisez-vous ?"),
      free('open', 'soft', "Décrivez une situation où vous avez dû dire non à quelqu'un tout en préservant la relation."),
      qcm('lang', 'Which reply is the most professional?', ['Hi, we got your mail. Wait.', 'Thank you for contacting us. I understand the issue and I am looking into it right now.', 'Your problem is not our problem.', 'We will maybe look at it.'], 1),
    ],
  },
]

const FAMILY = {
  'dev-web': 'Numérique & data',
  commercial: 'Vente & relation client',
  comptable: 'Finance & gestion',
  'support-client': 'Vente & relation client',
}

// Tous les modèles, triés par famille de métiers
export const TEST_TEMPLATES = [
  ...BASE_TEMPLATES.map(t => ({ ...t, family: FAMILY[t.id] })),
  ...MORE_TEMPLATES,
  ...DEEP_TEMPLATES,
]

export const TEMPLATE_FAMILIES = [
  'Vente & relation client',
  'Finance & gestion',
  'Ressources humaines',
  'Marketing & communication',
  'Administration & assistanat',
  'Gestion de projet & produit',
  'Logistique & achats',
  'Banque, assurance & immobilier',
  'Hôtellerie & services',
  'Numérique & data',
  'Formation & juridique',
]
