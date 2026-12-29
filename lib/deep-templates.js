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
      tech(JS, 1, "Quelle est la différence entre `let` et `var` en JavaScript ?", "`let` a une portée de bloc, `var` une portée de fonction et peut être redéclarée", "`let` ne peut pas être modifiée après sa déclaration, contrairement à `var`", "`var` est limitée au bloc, alors que `let` est visible dans tout le fichier", "`let` ne fonctionne que dans les navigateurs, `var` seulement côté serveur"),
      tech(JS, 1, "Que renvoie `'5' + 3` en JavaScript ?", "'53'", "8", "NaN", "undefined"),
      tech(JS, 2, "Que renvoie `[1, 2, 3].reduce((a, b) => a + b, 0)` ?", "6", "[1, 2, 3]", "0", "undefined"),
      tech(JS, 2, "Que fait `await` dans une fonction `async` ?", "Il suspend la fonction jusqu'à la résolution de la promesse, sans tout bloquer", "Il bloque tous les scripts de la page jusqu'à ce que la promesse soit résolue", "Il exécute la promesse dans un nouveau processus du système d'exploitation", "Il annule la promesse si elle n'est pas résolue immédiatement après l'appel"),
      tech(JS, 3, "Qu'est-ce qu'une closure ?", "Une fonction qui garde l'accès aux variables de la portée où elle est créée", "Une fonction qui se supprime automatiquement de la mémoire après son exécution", "Une variable globale protégée contre toute modification depuis l'extérieur", "Un type d'objet immuable dont aucune propriété ne peut être modifiée"),
      tech(JS, 3, "Dans quel ordre s'affichent les logs ? `console.log('A'); setTimeout(() => console.log('B'), 0); Promise.resolve().then(() => console.log('C')); console.log('D');`", "A, D, C, B", "A, B, C, D", "A, C, D, B", "A, D, B, C"),

      tech(WEB, 1, "Que signifie le code de statut HTTP 301 ?", "Redirection permanente", "Ressource non trouvée", "Erreur du serveur", "Requête réussie"),
      tech(WEB, 1, "Quelle balise HTML crée un lien hypertexte ?", "<a>", "<link>", "<href>", "<url>"),
      tech(WEB, 2, "Qu'est-ce que CORS ?", "Un mécanisme par lequel un serveur indique quelles autres origines peuvent l'appeler", "Un format de compression des images transmises entre le serveur et le navigateur", "Un protocole de chiffrement des échanges entre le navigateur et le serveur", "Un cache côté serveur qui garde en mémoire les réponses aux requêtes"),
      tech(WEB, 2, "Quelle est la différence entre un cookie et le `localStorage` ?", "Le cookie est envoyé au serveur à chaque requête, pas le localStorage", "Le localStorage est envoyé au serveur à chaque requête, pas le cookie", "Les deux sont stockés uniquement côté serveur et jamais dans le navigateur", "Le cookie est limité à 10 Ko et le localStorage à 10 Mo, sans autre différence"),
      tech(WEB, 3, "Quel en-tête HTTP indique au navigateur combien de temps il peut réutiliser une ressource sans la redemander ?", "Cache-Control", "Content-Type", "Accept", "Authorization"),
      tech(WEB, 3, "Qu'est-ce qu'une requête HTTP « idempotente » ?", "Une requête dont l'effet est identique qu'on l'envoie une ou plusieurs fois", "Une requête qui ne renvoie aucune réponse au client après son traitement", "Une requête dont le contenu est toujours chiffré avant son envoi", "Une requête qui ne peut être envoyée qu'une seule fois par utilisateur"),

      tech(SEC, 1, "Quelle commande SQL permet de lire des données ?", "SELECT", "INSERT", "UPDATE", "DROP"),
      tech(SEC, 1, "Pourquoi ne faut-il jamais stocker un mot de passe en clair ?", "Une fuite de la base exposerait directement tous les mots de passe", "Cela ralentit sensiblement les requêtes envoyées à la base de données", "Le langage SQL interdit de stocker du texte lisible dans une colonne", "Les mots de passe dépassent la taille maximale d'un champ de base"),
      tech(SEC, 2, "Quel est le rôle d'une clé étrangère (foreign key) ?", "Relier une table à une autre en garantissant la cohérence des références", "Chiffrer le contenu de la table pour en limiter l'accès aux administrateurs", "Accélérer automatiquement toutes les requêtes de lecture de la base", "Supprimer les doublons présents dans les colonnes de la table"),
      tech(SEC, 2, "Qu'est-ce qu'une faille XSS ?", "L'injection de code malveillant exécuté dans le navigateur des visiteurs", "Une saturation du serveur par un nombre excessif de requêtes simultanées", "L'interception des données échangées sur un réseau Wi-Fi non sécurisé", "L'injection de requêtes SQL pour lire ou modifier le contenu de la base"),
      tech(SEC, 3, "Comment stocker correctement un mot de passe ?", "Avec un hachage lent et salé, par exemple bcrypt ou argon2", "Avec un chiffrement réversible et une clé stockée sur le même serveur", "Avec un hachage rapide de type MD5, sans sel ni répétition", "En les encodant en base64 pour qu'ils ne soient plus lisibles"),
      tech(SEC, 3, "Qu'est-ce qu'un index dans une base de données ?", "Une structure qui accélère les recherches, au prix d'écritures plus lentes", "Une copie de sauvegarde de la table, stockée sur un autre serveur de l'hébergeur", "Une clé de chiffrement qui protège les colonnes contenant des données sensibles", "Une vue en lecture seule qui masque certaines colonnes à certains utilisateurs"),

      met(QUA, 1, "À quoi sert un test unitaire ?", "Vérifier automatiquement qu'une petite unité de code fait ce qu'on attend", "Mesurer la charge que le serveur peut supporter avant de ralentir", "Vérifier que l'interface respecte la maquette graphique validée", "Remplacer la relecture du code par un contrôle entièrement automatisé"),
      met(QUA, 1, "Que fait la commande `git pull` ?", "Elle récupère les changements distants et les intègre en local", "Elle envoie les commits locaux vers le dépôt distant partagé", "Elle supprime la branche locale courante après l'avoir fusionnée", "Elle annule le dernier commit et restaure les fichiers précédents"),
      met(QUA, 2, "Qu'est-ce qu'une revue de code ?", "La relecture d'un changement par un collègue avant son intégration", "Un test automatique de la charge supportée par l'application", "Un audit du budget consacré au développement par la direction", "Une sauvegarde complète du dépôt avant chaque mise en production"),
      met(QUA, 2, "Qu'est-ce que l'intégration continue (CI) ?", "L'exécution automatique de tests et de contrôles à chaque modification poussée", "Un déploiement effectué à la main une fois par mois, par un administrateur", "Une méthode de recrutement continu des développeurs de l'équipe", "Un langage de script servant à décrire l'infrastructure des serveurs"),
      met(QUA, 3, "Pourquoi découper une grosse fonction en plusieurs petites ?", "Pour faciliter la lecture, le test et la réutilisation du code", "Pour augmenter la taille du fichier et ainsi mieux le documenter", "Pour rendre le code plus rapide à l'exécution dans tous les cas", "Pour éviter d'avoir à écrire des tests unitaires par la suite"),
      met(QUA, 3, "Un bug n'apparaît qu'en production. Quelle démarche est la plus efficace ?", "Reproduire le problème, lire les logs et isoler la cause avant de corriger", "Corriger directement ce qui semble en cause, puis déployer sans vérifier", "Redémarrer le serveur régulièrement jusqu'à ce que le bug disparaisse", "Désactiver les logs pour que l'erreur cesse d'être enregistrée"),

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
      met(CG, 3, "En quoi consiste le principe de prudence ?", "Ne pas comptabiliser les plus-values latentes, mais provisionner les risques", "Éviter tout investissement tant que l'entreprise n'a pas remboursé ses dettes", "Comptabiliser les produits dès qu'ils sont espérés, avant leur réalisation", "Reporter toutes les charges à l'année suivante pour lisser le résultat"),

      met(TVA, 1, "Une facture de 1 200 € TTC comprend 20 % de TVA. Quel est le montant de TVA ?", "200 €", "240 €", "1 000 €", "20 €"),
      met(TVA, 1, "La TVA déductible est :", "La TVA payée sur les achats, que l'entreprise peut récupérer", "La TVA facturée aux clients et reversée à l'administration fiscale", "Un impôt calculé sur les bénéfices réalisés par l'entreprise", "Une taxe calculée sur la masse salariale de l'entreprise"),
      met(TVA, 2, "Sur une période, une entreprise a collecté 8 000 € de TVA et dispose de 5 500 € de TVA déductible. Que doit-elle faire ?", "Reverser 2 500 € à l'État", "Se faire rembourser 2 500 €", "Reverser 8 000 €", "Reverser 13 500 €"),
      met(TVA, 2, "Quelle est la différence entre l'impôt sur les sociétés (IS) et la TVA ?", "L'IS est calculé sur le bénéfice, la TVA est un impôt sur la consommation", "Ce sont deux noms différents pour désigner la même taxe sur les ventes", "L'IS est supporté par les clients de l'entreprise, la TVA par l'État", "La TVA est calculée sur le bénéfice, l'IS sur le chiffre d'affaires"),
      met(TVA, 3, "Quels sont les taux de TVA en France métropolitaine ?", "20 %, 10 %, 5,5 % et 2,1 %", "25 %, 15 %, 8 % et 1,5 %", "20 %, 15 %, 7 % et 1,5 %", "19,6 %, 7 % et 2,1 %"),
      met(TVA, 3, "Qu'est-ce que l'autoliquidation de la TVA ?", "Un mécanisme où le client déclare la TVA à la place du fournisseur", "Le paiement automatique de la TVA par prélèvement sur le compte de l'entreprise", "Une exonération de TVA accordée automatiquement aux petites entreprises", "Un remboursement de TVA versé par l'administration sur les ventes à l'export"),

      met(AF, 1, "Que représente le chiffre d'affaires ?", "Le total des ventes de biens et services hors taxes sur une période", "Le bénéfice net réalisé par l'entreprise après impôts et charges", "La trésorerie disponible sur les comptes bancaires de l'entreprise", "Les capitaux propres apportés par les associés et les réserves"),
      met(AF, 1, "Le résultat net est égal à :", "Les produits moins les charges", "Les ventes moins les achats uniquement", "La trésorerie moins les dettes", "Le chiffre d'affaires moins la TVA"),
      met(AF, 2, "Chiffre d'affaires de 500 000 €, charges variables de 300 000 €. Quel est le taux de marge sur coûts variables ?", "40 %", "60 %", "20 %", "66 %"),
      met(AF, 2, "Comment calcule-t-on le fonds de roulement net global (FRNG) ?", "Ressources stables moins emplois stables", "Actif total moins passif total", "Créances clients moins dettes fournisseurs", "Résultat net plus amortissements"),
      met(AF, 3, "Charges fixes de 120 000 €, taux de marge sur coûts variables de 40 %. Quel est le seuil de rentabilité en chiffre d'affaires ?", "300 000 €", "120 000 €", "480 000 €", "200 000 €"),
      met(AF, 3, "Qu'est-ce que le besoin en fonds de roulement (BFR) ?", "Le besoin de financement dû au décalage entre encaissements et décaissements", "Le capital minimum que les associés doivent verser à la création de la société", "Le montant des dividendes à verser aux associés sur le résultat de l'exercice", "La trésorerie excédentaire placée sur des comptes à terme après paiement des dettes"),

      tech(XL, 1, "Quelle formule additionne les cellules A1 à A10 ?", "=SOMME(A1:A10)", "=ADD(A1;A10)", "=A1+A10", "=TOTAL(A1-A10)"),
      tech(XL, 1, "Que fait la touche F4 quand on saisit une référence de cellule (Windows) ?", "Elle fixe la référence en absolu, par exemple $A$1", "Elle recopie la formule de la cellule située juste au-dessus", "Elle masque la colonne contenant la cellule sélectionnée", "Elle active le mode de calcul manuel de toutes les formules"),
      tech(XL, 2, "Que fait la formule `=SOMME.SI(A:A;\"Paris\";B:B)` ?", "Elle additionne les valeurs de B dont la cellule en A est « Paris »", "Elle compte le nombre de lignes dont la cellule de la colonne A est « Paris »", "Elle remplace chaque « Paris » de la colonne A par la valeur de la colonne B", "Elle renvoie la moyenne de B pour les lignes où la colonne A est « Paris »"),
      tech(XL, 2, "Un tableau croisé dynamique sert à :", "Synthétiser et analyser de grandes quantités de données", "Mettre en forme un long texte en colonnes avec des styles homogènes", "Envoyer automatiquement par mail les rapports aux destinataires", "Créer des formules matricielles sur plusieurs feuilles de calcul"),
      tech(XL, 3, "Quelle fonction est plus flexible que RECHERCHEV car elle ne se limite pas à la première colonne ?", "RECHERCHEX, ou la combinaison INDEX et EQUIV", "SOMME.SI.ENS avec plusieurs critères", "ARRONDI.SUP appliquée à la colonne cible", "CONCAT appliquée aux colonnes de recherche"),
      tech(XL, 3, "Quel est le moyen le plus fiable de vérifier que deux colonnes de montants sont identiques ligne à ligne ?", "Ajouter une colonne de différence (=A2-B2), puis filtrer les écarts", "Les comparer à l'œil sur l'ensemble des lignes en faisant défiler", "Trier les deux colonnes par ordre croissant et comparer les totaux", "Les imprimer côte à côte et les comparer ligne par ligne au stylo"),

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
      met(PRO, 1, "Quel est l'objectif d'un premier appel de prospection ?", "Obtenir un rendez-vous ou qualifier le besoin, pas conclure la vente", "Signer le contrat dès le premier échange avec le prospect", "Envoyer un devis chiffré avant même d'avoir compris le besoin", "Présenter l'ensemble du catalogue pour couvrir tous les besoins"),
      met(PRO, 1, "Qu'est-ce qu'un lead ?", "Un contact commercial potentiel qui a manifesté un intérêt", "Un client fidèle qui a déjà acheté plusieurs fois l'offre", "Un contrat signé avec un client après la négociation du prix", "Un concurrent direct qui s'adresse aux mêmes prospects"),
      met(PRO, 2, "Que signifie la méthode BANT ?", "Budget, Autorité, Besoin, Timing", "Base, Analyse, Négociation, Transaction", "Brief, Argument, Note, Tarif", "Besoin, Accord, Nombre, Tarif"),
      met(PRO, 2, "Un prospect dit qu'il n'a pas le temps pour un rendez-vous. Quelle réaction est la plus efficace ?", "Reconnaître sa contrainte et proposer 10 minutes avec un bénéfice clair", "Insister pour obtenir un créneau plus long en soulignant l'urgence", "Rappeler le prospect chaque jour jusqu'à ce qu'il accepte de vous voir", "Proposer immédiatement une remise pour le convaincre de vous recevoir"),
      met(PRO, 3, "Sur 10 rendez-vous obtenus, 4 deviennent clients. Quel est le taux de conversion rendez-vous → client ?", "40 %", "4 %", "10 %", "25 %"),
      met(PRO, 3, "Quel indicateur mesure le mieux la qualité d'un pipeline commercial ?", "La répartition des opportunités par étape et leur taux de passage", "Le nombre d'emails envoyés par l'équipe commerciale chaque semaine", "Le nombre d'appels passés par chaque commercial dans le mois", "Le nombre de contacts collectés lors des salons professionnels"),

      met(ARG, 1, "Quelle est la différence entre une caractéristique et un bénéfice client ?", "La caractéristique décrit le produit, le bénéfice ce que le client y gagne", "Aucune : les deux termes désignent la même chose pour un commercial", "Le bénéfice est un argument technique, la caractéristique un argument financier", "La caractéristique concerne toujours le prix, le bénéfice la qualité"),
      met(ARG, 1, "Pour découvrir le besoin d'un client, on privilégie :", "Les questions ouvertes", "Les questions fermées uniquement", "Un monologue sur le produit", "Les promesses"),
      met(ARG, 2, "Un client répond « je vais réfléchir ». Quelle réponse est la plus efficace ?", "Lui demander ce qui reste à clarifier et fixer un prochain rendez-vous", "Accepter sa réponse et attendre qu'il revienne vers vous de lui-même", "Proposer aussitôt une remise pour l'aider à se décider rapidement", "Le rappeler tous les jours jusqu'à obtenir une réponse définitive"),
      met(ARG, 2, "Que signifie l'acronyme SONCAS ?", "Sécurité, Orgueil, Nouveauté, Confort, Argent, Sympathie", "Services, Offres, Normes, Clients, Achats, Stocks", "Suivi, Objectifs, Négociation, Contrat, Accord, Signature", "Stratégie, Objectifs, Niveau, Cible, Analyse, Succès"),
      met(ARG, 3, "Un prospect compare votre offre, 15 % plus chère, à celle d'un concurrent. Quelle stratégie est la plus solide ?", "Faire ressortir la valeur différenciante (coût total, service, résultats)", "S'aligner immédiatement sur le prix du concurrent pour ne pas perdre la vente", "Critiquer ouvertement l'offre du concurrent pour décrédibiliser son prix", "Ignorer la comparaison et répéter les arguments déjà présentés"),
      met(ARG, 3, "Quelle technique consiste à explorer une objection en posant une question sur ses raisons ?", "Le questionnement, en demandant au client d'expliciter ses raisons", "Le silence prolongé jusqu'à ce que le client change d'avis", "L'interruption du client pour rétablir rapidement la vérité", "La promesse d'une remise pour lever l'objection sans l'explorer"),

      met(NEG, 1, "Que signifie conclure une vente ?", "Obtenir l'accord ferme du client et formaliser l'engagement", "Mettre fin à l'appel de manière courtoise après la présentation", "Envoyer la brochure complète au client à la fin du rendez-vous", "Remercier le client pour son temps et lui souhaiter une bonne journée"),
      met(NEG, 1, "Dans une négociation, accorder une remise sans contrepartie :", "Affaiblit généralement votre position et la valeur perçue", "Est toujours recommandé pour accélérer la décision du client", "Fidélise toujours le client et renforce la confiance mutuelle", "N'a aucune conséquence sur la suite de la relation commerciale"),
      met(NEG, 2, "En quoi consiste une concession « donnant-donnant » ?", "Accorder un avantage uniquement en échange d'une contrepartie", "Offrir au client tout ce qu'il demande pour conclure vite", "Refuser toute discussion tant que le client n'a pas signé", "Menacer de quitter la table pour obtenir un meilleur prix"),
      met(NEG, 2, "Qu'est-ce que la MESORE (ou BATNA) ?", "La meilleure solution de repli si la négociation n'aboutit pas", "Le prix catalogue de référence communiqué à tous les clients", "Le contrat idéal que vous espérez signer à l'issue de la discussion", "L'accord final obtenu une fois toutes les concessions échangées"),
      met(NEG, 3, "Prix de 10 000 € HT, coût de 7 500 €. Le client obtient 12 % de remise. Quelle est la marge en euros après remise ?", "1 300 €", "2 500 €", "1 000 €", "1 800 €"),
      met(NEG, 3, "Quel est le bon moment pour aborder le prix dans un entretien de vente ?", "Après avoir établi le besoin du client et la valeur de votre solution", "Dès la première minute pour écarter rapidement les prospects non qualifiés", "Jamais : le prix se communique uniquement par écrit après la signature", "Uniquement après la signature, quand le client ne peut plus négocier"),

      tech(PIL, 1, "Quel est l'objectif d'un tableau de bord commercial ?", "Suivre les indicateurs clés de l'activité pour mieux la piloter", "Archiver les contrats signés avec les clients de l'entreprise", "Calculer les commissions et les primes de chaque commercial", "Planifier les rendez-vous et les déplacements des commerciaux"),
      tech(PIL, 1, "Comment calcule-t-on le panier moyen ?", "Chiffre d'affaires / nombre de commandes", "Chiffre d'affaires × nombre de commandes", "Nombre de clients / chiffre d'affaires", "Marge / chiffre d'affaires"),
      tech(PIL, 2, "L'objectif annuel est de 600 000 €. À fin juin, 240 000 € sont réalisés. Quel est le taux d'atteinte à mi-année ?", "40 %", "50 %", "60 %", "24 %"),
      tech(PIL, 2, "Quel indicateur mesure la fidélité d'un portefeuille de clients ?", "Le taux de rétention des clients, ou son inverse, le churn", "Le nombre d'emails envoyés aux clients chaque mois", "Le prix moyen des produits achetés dans le portefeuille", "La marge brute dégagée sur l'ensemble du portefeuille"),
      tech(PIL, 3, "Un produit acheté 60 € HT est vendu 90 € HT. Quel est le taux de marque ?", "33,3 %", "50 %", "30 %", "66,7 %"),
      tech(PIL, 3, "Quelle est la différence entre taux de marge et taux de marque ?", "La marge est rapportée au coût d'achat, la marque au prix de vente", "Les deux se calculent sur le prix de vente, sans aucune différence", "La marque est rapportée au coût d'achat, la marge au prix de vente", "Le taux de marge est calculé toutes taxes comprises, celui de marque hors taxes"),

      H('lang', 'Anglais commercial', 1, 'Which sentence is the most appropriate in a negotiation?', 'We could offer a 5% discount if you commit to a two-year contract.', 'We give you a 5% discount, and you sign contract for two years.', 'We would to offer you a discount for two years of signing.', 'A discount is possible, if you will committing to two years.'),
      free('open', 'metier', PRO, "Décrivez votre méthode pour qualifier un prospect, étape par étape, avec les questions que vous posez."),
      free('situation', 'metier', NEG, "Un grand compte exige 20 % de remise, faute de quoi il part chez un concurrent. Déroulez votre approche."),
    ],
  },
]
