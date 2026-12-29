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
      qcm('tech', 'Que fait la commande `git commit` ?', ["Envoie les modifications vers le dépôt distant partagé par l'équipe", "Enregistre dans l'historique local un instantané des modifications", 'Récupère les modifications du serveur et les fusionne en local', 'Crée une nouvelle branche à partir de la branche courante'], 1),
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
      qcm('metier', 'Que signifie « qualifier un prospect » ?', ['Lui envoyer une offre de prix détaillée pour accélérer sa décision', 'Vérifier son besoin, son budget, qui décide et dans quel délai', 'Lui présenter toutes les fonctionnalités du produit en détail', 'Obtenir sa signature sur un bon de commande dès le premier échange'], 1),
      qcm('metier', 'Un prospect dit « c’est trop cher ». Votre meilleure première réaction est de :', ['Baisser immédiatement le prix pour ne pas perdre la vente', 'Défendre le prix en répétant les arguments déjà présentés', 'Poser des questions pour comprendre à quoi il compare le prix', 'Lui conseiller de comparer avec la concurrence avant de revenir'], 2),
      qcm('metier', 'Que mesure le taux de conversion commercial ?', ['Le pourcentage de prospects qui deviennent clients', 'Le chiffre d’affaires moyen réalisé par chaque commercial', 'Le nombre d’appels passés par les commerciaux dans la semaine', 'Le délai moyen entre la commande et la livraison'], 0),
      qcm('tech', 'À quoi sert principalement un CRM ?', ['Rédiger et archiver les contrats juridiques de l’entreprise', 'Gérer la paie et le calcul des commissions des commerciaux', 'Concevoir et mettre en ligne les pages du site web de l’entreprise', 'Centraliser et suivre les contacts et les opportunités commerciales'], 3),
      qcm('tech', "Un commercial a un objectif annuel de 240 000 €. Après 5 mois, il a réalisé 80 000 €. Quel montant mensuel moyen doit-il réaliser sur les 7 mois restants ?", ['Environ 16 000 €', 'Environ 22 900 €', 'Environ 34 300 €', 'Environ 40 000 €'], 1),
      qcm('soft', 'Un client en colère vous appelle. Vous commencez par :', ['Lui expliquer calmement que l’erreur ne vient pas de vous', 'Lui proposer immédiatement une remise pour l’apaiser', 'L’écouter sans l’interrompre et reformuler son problème', 'Le transférer à un collègue plus expérimenté pour gagner du temps'], 2),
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
      qcm('metier', 'Que signifie le principe de la partie double ?', ['Chaque opération est saisie et contrôlée par deux personnes distinctes', 'Chaque opération est inscrite au débit d’un compte et au crédit d’un autre', 'Chaque facture est conservée en deux exemplaires, papier et numérique', 'Les comptes sont vérifiés par deux commissaires aux comptes chaque année'], 1),
      qcm('metier', 'Que présente le bilan d’une entreprise ?', ['Les produits et les charges de l’exercice, avec le résultat obtenu', 'Uniquement la trésorerie disponible et les dettes à court terme', 'Ce que l’entreprise possède (actif) et doit (passif) à une date donnée', 'Les salaires versés et les cotisations sociales de l’exercice'], 2),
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
      qcm('soft', 'Un client écrit en majuscules, très énervé. Quelle première réponse est la plus adaptée ?', ['Lui répondre aussi fermement pour garder le contrôle de l’échange', 'Reconnaître son désagrément et dire que vous prenez le problème en charge', 'Lui envoyer la FAQ du site avec les réponses aux questions fréquentes', 'Attendre quelques jours qu’il se calme avant de lui répondre'], 1),
      qcm('metier', 'Que signifie « SLA » dans le support ?', ['Service Level Agreement : engagement de niveau de service', 'Sales Lead Analysis : analyse des prospects commerciaux', 'System Login Access : droits d’accès à un système', 'Support Line Assistant : assistant de la ligne de support'], 0),
      qcm('metier', 'Vous ne savez pas résoudre un ticket. Que faites-vous ?', ['Le fermer pour ne pas dégrader les indicateurs de l’équipe', 'Demander au client de rappeler quand un collègue sera disponible', 'Le transmettre au bon service avec un résumé et en informer le client', 'Le laisser en attente jusqu’à ce que le client relance lui-même'], 2),
      qcm('metier', 'Que mesure l’indicateur CSAT ?', ['La rapidité moyenne de réponse aux demandes des clients', 'Le nombre de tickets traités par chaque conseiller', 'Le coût moyen de traitement d’un ticket pour l’entreprise', 'La satisfaction du client après un échange avec le support'], 3),
      qcm('tech', 'Quelles informations sont indispensables pour reproduire un bug signalé par un client ?', ['Son niveau de satisfaction générale et son ancienneté comme client', 'Les étapes suivies, l’appareil utilisé et le message d’erreur', 'Son adresse postale complète et son numéro de téléphone personnel', 'La date de son inscription et la liste de ses commandes passées'], 1),
      qcm('tech', 'Un client demande la suppression de toutes ses données personnelles. Que faites-vous ?', ['Répondre que la suppression est impossible car les données servent à la facturation', 'Supprimer son compte immédiatement, sans autre vérification de sa demande', 'Lui répondre au bout d’un an, une fois l’audit annuel terminé', 'Suivre la procédure interne : vérifier son identité puis transmettre la demande'], 3),
      free('situation', 'soft', "Votre erreur a retardé la livraison d'un client. Rédigez le message que vous lui envoyez."),
      free('situation', 'metier', "Trois clients urgents vous contactent en même temps. Comment priorisez-vous ?"),
      free('open', 'soft', "Décrivez une situation où vous avez dû dire non à quelqu'un tout en préservant la relation."),
      qcm('lang', 'Which reply is the most professional?', ['Hi, we got your mail. Please wait for us to reply, thanks.', 'Thank you for contacting us. I understand the issue and I am checking it now.', 'Your problem is not our problem, please contact the manufacturer directly.', 'We will maybe have a look at it when we have time next week.'], 1),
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
