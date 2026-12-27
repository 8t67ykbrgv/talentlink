// Tests approfondis : 4 sous-compétences × 3 niveaux (1 Fondamentaux, 2 Confirmé, 3 Expert).
// La bonne réponse est écrite en premier puis placée à une position qui tourne.

let n = 0
function rot(good, bad) {
  const pos = n++ % 4
  const o = [...bad]; o.splice(pos, 0, good)
  return { options: o, correct_answer: pos }
}
const PTS = { 1: 10, 2: 15, 3: 20 }
// H(catégorie, compétence, niveau, énoncé, bonne réponse, 3 mauvaises)
const H = (category, skill, level, content, good, ...bad) => ({ type: 'qcm', category, skill, level, content, points: PTS[level], ...rot(good, bad) })
const free = (type, category, skill, content, points = 20) => ({ type, category, skill, content, points, options: ['', '', '', ''], correct_answer: 0 })

const tech = (s, l, c, g, ...b) => H('tech', s, l, c, g, ...b)
const met = (s, l, c, g, ...b) => H('metier', s, l, c, g, ...b)

const JS = 'JavaScript', WEB = 'Web & HTTP', SEC = 'Données & sécurité', QUA = 'Qualité & méthodes'
const CG = 'Comptabilité générale', TVA = 'TVA & fiscalité', AF = 'Analyse financière', XL = 'Excel & outils'
const PRO = 'Prospection & qualification', ARG = 'Argumentation & objections', NEG = 'Négociation & closing', PIL = 'Pilotage & chiffres'

export const DEEP_TEMPLATES = [
  {
    id: 'deep-dev-web', icon: '💻', family: 'Numérique & data', deep: true,
    title: 'Développeur web — approfondi',
    description: '4 compétences (JavaScript, Web & HTTP, Données & sécurité, Qualité) sur 3 niveaux. Profil détaillé par compétence.',
    duration_minutes: 55,
    questions: [
      tech(JS, 1, "Quelle est la différence entre `let` et `var` en JavaScript ?", "`let` a une portée de bloc, `var` une portée de fonction", "`let` est réservé aux constantes", "`var` est plus récent que `let`", "Il n'y a aucune différence"),
      tech(JS, 1, "Que renvoie `'5' + 3` en JavaScript ?", "'53'", "8", "NaN", "undefined"),
      tech(JS, 2, "Que renvoie `[1, 2, 3].reduce((a, b) => a + b, 0)` ?", "6", "[1, 2, 3]", "0", "undefined"),
      tech(JS, 2, "Que fait `await` dans une fonction `async` ?", "Il suspend la fonction jusqu'à la résolution de la promesse, sans bloquer le reste du programme", "Il bloque tout le navigateur jusqu'à la réponse", "Il transforme la fonction en boucle", "Il annule la promesse"),
      tech(JS, 3, "Qu'est-ce qu'une closure ?", "Une fonction qui conserve l'accès aux variables de la portée où elle a été créée", "Une fonction qui se ferme automatiquement après exécution", "Une variable globale protégée", "Un type d'objet immuable"),
      tech(JS, 3, "Dans quel ordre s'affichent les logs ? `console.log('A'); setTimeout(() => console.log('B'), 0); Promise.resolve().then(() => console.log('C')); console.log('D');`", "A, D, C, B", "A, B, C, D", "A, C, D, B", "A, D, B, C"),

      tech(WEB, 1, "Que signifie le code de statut HTTP 301 ?", "Redirection permanente", "Ressource non trouvée", "Erreur du serveur", "Requête réussie"),
      tech(WEB, 1, "Quelle balise HTML crée un lien hypertexte ?", "<a>", "<link>", "<href>", "<url>"),
      tech(WEB, 2, "Qu'est-ce que CORS ?", "Un mécanisme par lequel un serveur indique quelles autres origines peuvent appeler ses ressources depuis un navigateur", "Un format de compression d'images", "Un protocole de chiffrement des mots de passe", "Un cache côté serveur"),
      tech(WEB, 2, "Quelle est la différence entre un cookie et le `localStorage` ?", "Le cookie est envoyé automatiquement au serveur à chaque requête, pas le localStorage", "Le localStorage est envoyé à chaque requête, pas le cookie", "Les deux sont stockés uniquement côté serveur", "Il n'y a aucune différence"),
      tech(WEB, 3, "Quel en-tête HTTP indique au navigateur combien de temps il peut réutiliser une ressource sans la redemander ?", "Cache-Control", "Content-Type", "Accept", "Authorization"),
      tech(WEB, 3, "Qu'est-ce qu'une requête HTTP « idempotente » ?", "Une requête qui produit le même effet côté serveur qu'on l'envoie une ou plusieurs fois", "Une requête qui ne renvoie jamais de réponse", "Une requête toujours chiffrée", "Une requête qui ne peut être envoyée qu'une fois"),

      tech(SEC, 1, "Quelle commande SQL permet de lire des données ?", "SELECT", "INSERT", "UPDATE", "DROP"),
      tech(SEC, 1, "Pourquoi ne faut-il jamais stocker un mot de passe en clair ?", "Une fuite de la base exposerait directement tous les mots de passe", "Cela ralentit la base de données", "SQL l'interdit", "Les mots de passe sont trop longs"),
      tech(SEC, 2, "Quel est le rôle d'une clé étrangère (foreign key) ?", "Relier une table à une autre en garantissant la cohérence des références", "Chiffrer la table", "Accélérer toutes les requêtes", "Supprimer les doublons"),
      tech(SEC, 2, "Qu'est-ce qu'une faille XSS ?", "L'injection de code malveillant exécuté dans le navigateur d'autres utilisateurs", "Une saturation du serveur par trop de requêtes", "Le vol physique d'un serveur", "L'interception du Wi-Fi uniquement"),
      tech(SEC, 3, "Comment stocker correctement un mot de passe ?", "Avec un hachage lent et salé (bcrypt, argon2)", "Avec un chiffrement réversible simple", "Avec un hachage MD5 sans sel", "En base64"),
      tech(SEC, 3, "Qu'est-ce qu'un index dans une base de données ?", "Une structure qui accélère les recherches sur certaines colonnes, au prix d'écritures un peu plus coûteuses", "Une copie de sauvegarde", "Une clé de chiffrement", "Une vue en lecture seule"),

      met(QUA, 1, "À quoi sert un test unitaire ?", "Vérifier automatiquement qu'une petite unité de code se comporte comme prévu", "Tester la charge du serveur", "Vérifier le design", "Remplacer la relecture de code"),
      met(QUA, 1, "Que fait la commande `git pull` ?", "Elle récupère les changements distants et les intègre à la branche locale", "Elle envoie les changements locaux", "Elle supprime la branche", "Elle annule le dernier commit"),
      met(QUA, 2, "Qu'est-ce qu'une revue de code ?", "La relecture d'un changement par un pair avant son intégration, pour détecter les erreurs et améliorer la qualité", "Un test de charge", "Un audit financier", "Une sauvegarde"),
      met(QUA, 2, "Qu'est-ce que l'intégration continue (CI) ?", "L'exécution automatique de tests et de vérifications à chaque modification poussée", "Un déploiement manuel mensuel", "Une méthode de recrutement", "Un langage de script"),
      met(QUA, 3, "Pourquoi découper une grosse fonction en plusieurs petites ?", "Pour faciliter la lecture, le test et la réutilisation de chaque partie", "Pour faire grossir le fichier", "Pour rendre le code plus rapide dans tous les cas", "Pour éviter d'écrire des tests"),
      met(QUA, 3, "Un bug n'apparaît qu'en production. Quelle démarche est la plus efficace ?", "Reproduire le problème, consulter les logs et isoler la cause avant de corriger", "Modifier le code au hasard", "Redémarrer jusqu'à disparition du bug", "Désactiver les logs"),

      H('lang', 'Anglais technique', 1, 'Which sentence is correct?', 'The build has failed because of a missing dependency.', 'The build have failed because of a missing dependency.', 'The build is fail because of a missing dependency.', 'The build failing because of a missing dependency.'),
      free('code', 'tech', JS, "Écrivez une fonction `debounce(fn, delai)` qui retarde l'exécution de `fn` tant que la fonction continue d'être appelée, et expliquez son intérêt avec un exemple d'usage."),
      free('open', 'tech', SEC, "Vous concevez une API REST qui gère des comptes utilisateurs. Décrivez les mesures de sécurité que vous mettriez en place (authentification, autorisation, données, journalisation)."),
      free('situation', 'metier', QUA, "Votre équipe doit livrer en production demain, mais un test automatique échoue sans que la cause soit claire. Décrivez votre démarche et votre décision."),
    ],
  },
  {
    id: 'deep-comptable', icon: '📊', family: 'Finance & gestion', deep: true,
    title: 'Comptable — approfondi',
    description: '4 compétences (Compta générale, TVA & fiscalité, Analyse financière, Excel) sur 3 niveaux. Profil détaillé par compétence.',
    duration_minutes: 55,
    questions: [
      met(CG, 1, "Quel compte du plan comptable général enregistre les ventes de marchandises ?", "707", "607", "401", "512"),
      met(CG, 1, "Quel journal enregistre les règlements par chèque et par virement ?", "Le journal de banque", "Le journal des achats", "Le journal des ventes", "Le journal des opérations diverses"),
      met(CG, 2, "À la clôture, une charge payée en décembre mais qui concerne janvier de l'année suivante est enregistrée en :", "Charges constatées d'avance", "Produits constatés d'avance", "Provisions pour risques", "Capital"),
      met(CG, 2, "Un client douteux doit 3 000 € HT. L'entreprise estime perdre 40 % de la créance. Quelle dépréciation constater ?", "1 200 €", "3 000 €", "1 800 €", "400 €"),
      met(CG, 3, "Une immobilisation de 30 000 € HT est amortie en linéaire sur 6 ans. Quelle est sa valeur nette comptable après 2 ans et demi (prorata mensuel) ?", "17 500 €", "12 500 €", "20 000 €", "15 000 €"),
      met(CG, 3, "En quoi consiste le principe de prudence ?", "Ne pas comptabiliser de plus-values latentes, mais provisionner les risques et pertes probables", "Éviter tout investissement", "Comptabiliser les produits dès qu'ils sont espérés", "Reporter toutes les charges à l'année suivante"),

      met(TVA, 1, "Une facture de 1 200 € TTC comprend 20 % de TVA. Quel est le montant de TVA ?", "200 €", "240 €", "1 000 €", "20 €"),
      met(TVA, 1, "La TVA déductible est :", "La TVA payée sur les achats, que l'entreprise peut récupérer", "La TVA facturée aux clients", "Un impôt sur les bénéfices", "Une taxe sur les salaires"),
      met(TVA, 2, "Sur une période, une entreprise a collecté 8 000 € de TVA et dispose de 5 500 € de TVA déductible. Que doit-elle faire ?", "Reverser 2 500 € à l'État", "Se faire rembourser 2 500 €", "Reverser 8 000 €", "Reverser 13 500 €"),
      met(TVA, 2, "Quelle est la différence entre l'impôt sur les sociétés (IS) et la TVA ?", "L'IS est calculé sur le bénéfice, la TVA est un impôt sur la consommation collecté par l'entreprise", "Ce sont deux noms de la même taxe", "L'IS est payé par les clients, la TVA par l'État", "La TVA est calculée sur le bénéfice"),
      met(TVA, 3, "Quels sont les taux de TVA en France métropolitaine ?", "20 %, 10 %, 5,5 % et 2,1 %", "25 %, 15 %, 8 % et 1 %", "20 % uniquement", "19,6 % et 7 %"),
      met(TVA, 3, "Qu'est-ce que l'autoliquidation de la TVA ?", "Un mécanisme où le client déclare et paie lui-même la TVA à la place du fournisseur, dans certains cas", "Le paiement automatique par prélèvement", "Une exonération totale de TVA", "Un remboursement de TVA à l'export"),

      met(AF, 1, "Que représente le chiffre d'affaires ?", "Le total des ventes de biens et services hors taxes sur une période", "Le bénéfice net", "La trésorerie disponible", "Les capitaux propres"),
      met(AF, 1, "Le résultat net est égal à :", "Les produits moins les charges", "Les ventes moins les achats uniquement", "La trésorerie moins les dettes", "Le chiffre d'affaires moins la TVA"),
      met(AF, 2, "Chiffre d'affaires de 500 000 €, charges variables de 300 000 €. Quel est le taux de marge sur coûts variables ?", "40 %", "60 %", "20 %", "66 %"),
      met(AF, 2, "Comment calcule-t-on le fonds de roulement net global (FRNG) ?", "Ressources stables moins emplois stables", "Actif total moins passif total", "Créances clients moins dettes fournisseurs", "Résultat net plus amortissements"),
      met(AF, 3, "Charges fixes de 120 000 €, taux de marge sur coûts variables de 40 %. Quel est le seuil de rentabilité en chiffre d'affaires ?", "300 000 €", "120 000 €", "480 000 €", "200 000 €"),
      met(AF, 3, "Qu'est-ce que le besoin en fonds de roulement (BFR) ?", "Le besoin de financement dû au décalage entre encaissements et décaissements d'exploitation (stocks + créances − dettes d'exploitation)", "Le capital minimum légal", "Les dividendes à verser", "La trésorerie excédentaire"),

      tech(XL, 1, "Quelle formule additionne les cellules A1 à A10 ?", "=SOMME(A1:A10)", "=ADD(A1;A10)", "=A1+A10", "=TOTAL(A1-A10)"),
      tech(XL, 1, "Que fait la touche F4 quand on saisit une référence de cellule (Windows) ?", "Elle fixe la référence en absolu ($A$1)", "Elle supprime la cellule", "Elle copie la cellule", "Elle ouvre l'aide"),
      tech(XL, 2, "Que fait la formule `=SOMME.SI(A:A;\"Paris\";B:B)` ?", "Elle additionne les valeurs de B dont la cellule correspondante en A est « Paris »", "Elle compte le nombre de « Paris »", "Elle remplace Paris par les valeurs de B", "Elle renvoie la moyenne de B"),
      tech(XL, 2, "Un tableau croisé dynamique sert à :", "Synthétiser et analyser de grandes quantités de données en les regroupant", "Mettre en forme un texte", "Envoyer des emails", "Créer uniquement des formules matricielles"),
      tech(XL, 3, "Quelle fonction est plus flexible que RECHERCHEV car elle ne se limite pas à la première colonne ?", "RECHERCHEX (ou INDEX/EQUIV)", "SOMME.SI", "ARRONDI", "CONCAT"),
      tech(XL, 3, "Quel est le moyen le plus fiable de vérifier que deux colonnes de montants sont identiques ligne à ligne ?", "Une colonne de contrôle avec la différence (=A2-B2), puis un filtre sur les écarts", "Les comparer à l'œil", "Les trier toutes les deux", "Les imprimer"),

      H('lang', 'Anglais comptable', 1, "Which is the English term for « charges constatées d'avance » ?", 'Prepaid expenses', 'Accrued expenses', 'Deferred income', 'Bad debt'),
      free('open', 'metier', CG, "Décrivez, étape par étape, comment vous réalisez une clôture mensuelle et quels contrôles vous effectuez avant de la valider."),
      free('situation', 'metier', AF, "Le directeur vous demande pourquoi la trésorerie baisse alors que l'entreprise affiche un bénéfice. Que lui répondez-vous et quelles analyses menez-vous ?"),
    ],
  },
  {
    id: 'deep-commercial', icon: '🤝', family: 'Vente & relation client', deep: true,
    title: 'Commercial — approfondi',
    description: '4 compétences (Prospection, Argumentation, Négociation, Pilotage & chiffres) sur 3 niveaux. Profil détaillé par compétence.',
    duration_minutes: 55,
    questions: [
      met(PRO, 1, "Quel est l'objectif d'un premier appel de prospection ?", "Obtenir un rendez-vous ou qualifier le besoin, pas conclure la vente", "Signer le contrat", "Envoyer un devis", "Présenter tout le catalogue"),
      met(PRO, 1, "Qu'est-ce qu'un lead ?", "Un contact commercial potentiel qui a manifesté un intérêt", "Un client fidèle", "Un contrat signé", "Un concurrent"),
      met(PRO, 2, "Que signifie la méthode BANT ?", "Budget, Autorité, Besoin, Timing", "Base, Analyse, Négociation, Transaction", "Brief, Argument, Note, Tarif", "Besoin, Accord, Nombre, Tarif"),
      met(PRO, 2, "Un prospect dit qu'il n'a pas le temps pour un rendez-vous. Quelle réaction est la plus efficace ?", "Reconnaître sa contrainte et proposer un format court (10 minutes) avec un bénéfice clair", "Insister lourdement", "Raccrocher", "Baisser immédiatement le prix"),
      met(PRO, 3, "Sur 10 rendez-vous obtenus, 4 deviennent clients. Quel est le taux de conversion rendez-vous → client ?", "40 %", "4 %", "10 %", "25 %"),
      met(PRO, 3, "Quel indicateur mesure le mieux la qualité d'un pipeline commercial ?", "La répartition des opportunités par étape et leur taux de passage d'une étape à l'autre", "Le nombre d'emails envoyés", "Le nombre d'appels uniquement", "Le nombre de cartes de visite"),

      met(ARG, 1, "Quelle est la différence entre une caractéristique et un bénéfice client ?", "La caractéristique décrit le produit, le bénéfice décrit ce que le client y gagne", "Il n'y en a aucune", "Le bénéfice est technique, la caractéristique est financière", "La caractéristique est toujours le prix"),
      met(ARG, 1, "Pour découvrir le besoin d'un client, on privilégie :", "Les questions ouvertes", "Les questions fermées uniquement", "Un monologue sur le produit", "Les promesses"),
      met(ARG, 2, "Un client répond « je vais réfléchir ». Quelle réponse est la plus efficace ?", "Lui demander ce qui reste à clarifier pour décider et convenir d'un prochain rendez-vous daté", "Accepter sans rien proposer", "Baisser le prix", "Le rappeler tous les jours"),
      met(ARG, 2, "Que signifie l'acronyme SONCAS ?", "Sécurité, Orgueil, Nouveauté, Confort, Argent, Sympathie : les motivations d'achat", "Services, Offres, Normes, Clients, Achats, Stocks", "Suivi, Objectifs, Négociation, Contrat, Accord, Signature", "Stratégie, Objectifs, Niveau, Cible, Analyse, Succès"),
      met(ARG, 3, "Un prospect compare votre offre, 15 % plus chère, à celle d'un concurrent. Quelle stratégie est la plus solide ?", "Faire ressortir la valeur différenciante (coût total, service, résultats) plutôt que s'aligner sur le prix", "S'aligner immédiatement sur le prix", "Critiquer le concurrent", "Ignorer la comparaison"),
      met(ARG, 3, "Quelle technique consiste à explorer une objection en posant une question sur ses raisons ?", "Le questionnement de l'objection (« Qu'est-ce qui vous fait dire que... ? »)", "Le silence total", "L'interruption", "La promesse d'une remise"),

      met(NEG, 1, "Que signifie conclure une vente ?", "Obtenir l'accord ferme du client et formaliser l'engagement", "Terminer l'appel", "Envoyer une brochure", "Remercier le client"),
      met(NEG, 1, "Dans une négociation, accorder une remise sans contrepartie :", "Affaiblit généralement votre position et la valeur perçue", "Est toujours recommandé", "Fidélise toujours le client", "N'a aucune conséquence"),
      met(NEG, 2, "En quoi consiste une concession « donnant-donnant » ?", "Accorder un avantage uniquement en échange d'une contrepartie", "Offrir tout ce que le client demande", "Refuser toute discussion", "Menacer de partir"),
      met(NEG, 2, "Qu'est-ce que la MESORE (ou BATNA) ?", "La meilleure alternative si la négociation échoue, qui détermine votre marge de manœuvre", "Le prix catalogue", "Le contrat idéal", "L'accord final"),
      met(NEG, 3, "Prix de 10 000 € HT, coût de 7 500 €. Le client obtient 12 % de remise. Quelle est la marge en euros après remise ?", "1 300 €", "2 500 €", "1 000 €", "1 800 €"),
      met(NEG, 3, "Quel est le bon moment pour aborder le prix dans un entretien de vente ?", "Après avoir établi le besoin du client et la valeur de votre solution", "Dès la première minute", "Jamais", "Après la signature"),

      tech(PIL, 1, "Quel est l'objectif d'un tableau de bord commercial ?", "Suivre les indicateurs clés pour piloter l'activité", "Décorer le bureau", "Remplacer le CRM", "Gérer la paie"),
      tech(PIL, 1, "Comment calcule-t-on le panier moyen ?", "Chiffre d'affaires / nombre de commandes", "Chiffre d'affaires × nombre de commandes", "Nombre de clients / chiffre d'affaires", "Marge / chiffre d'affaires"),
      tech(PIL, 2, "L'objectif annuel est de 600 000 €. À fin juin, 240 000 € sont réalisés. Quel est le taux d'atteinte à mi-année ?", "40 %", "50 %", "60 %", "24 %"),
      tech(PIL, 2, "Quel indicateur mesure la fidélité d'un portefeuille de clients ?", "Le taux de rétention (ou son inverse, le churn)", "Le nombre d'emails envoyés", "Le prix moyen", "La marge brute"),
      tech(PIL, 3, "Un produit acheté 60 € HT est vendu 90 € HT. Quel est le taux de marque ?", "33,3 %", "50 %", "30 %", "66,7 %"),
      tech(PIL, 3, "Quelle est la différence entre taux de marge et taux de marque ?", "Le taux de marge se calcule sur le coût d'achat, le taux de marque sur le prix de vente", "Il n'y en a aucune", "Le taux de marque se calcule sur le coût d'achat", "Le taux de marge inclut la TVA"),

      H('lang', 'Anglais commercial', 1, 'Which sentence is the most appropriate in a negotiation?', 'We could offer a 5% discount if you commit to a two-year contract.', 'We give you 5% discount, you sign contract two years.', 'We would to offer you discount for two years sign.', 'A discount is possible, if you will committing.'),
      free('open', 'metier', PRO, "Décrivez votre méthode pour qualifier un prospect, étape par étape, avec les questions que vous posez."),
      free('situation', 'metier', NEG, "Un grand compte exige 20 % de remise, faute de quoi il part chez un concurrent. Déroulez votre approche."),
    ],
  },
]
