# Carte du code — ScoreUp

À lire en premier. Chercher le repère avec `grep -n`, puis ne lire que ce passage : `index.html` contient de très longues lignes.

Site : https://thousandlabs.github.io/ScoreUp/ — Dépôt : https://github.com/ThousandLabs/ScoreUp

| Sujet | Fichier › repère |
|---|---|
| Accueil et annonces de nouveautés | `index.html` › `home:function`, drapeaux `DB.nvNN` |
| Guide intégré | `index.html` › `Activation et essai gratuit` et les cartes voisines |
| Traduction anglaise | `index.html` › dictionnaire `"Garde ScoreUp":` (texte français : texte anglais, `{}` pour une partie variable) |
| Bouton Retour, écran précédent et défilement | `index.html` › `hProf`, `hSync`, `popstate` ; `aide.js` › `PILE`, `retour`, `PASSE` |
| Codes d'activation | `index.html` › `licParse`, `chkCode`, `chkVie`, `unlock`, `suScan` |
| Essai de 5 jours | `index.html` › `trialStart`, `trialState`, `trialBanner` |
| Offre Examens et accès découverte | `index.html` › `EXAM`, `DEC`, `exCheck`, `exStop`, `exBanner`, `codeNon`, `decPaye` |
| Écran d'activation, formules | `index.html` › `function gate` ; achat : `TLBUY` |
| Transfert de licence | `index.html` › `suXfer`, `TLX` |
| Licence dans les réglages | `index.html` › `Licence</b>` |
| Statistiques envoyées | dernier script d'`index.html` › `function statut`, `function check` |
| Nouvelle interface, mises à jour au choix | `nouvelle-interface.js` › `updCheck` |
| Ateliers (moteur, générateurs, laboratoire HTML, rédaction) | `ateliers.js` › `AT.push`, `V.atl`, `V.lab`, `V.redac` |
| Atelier Excel : exercices, fiches, examen guidé | `atelier-excel.js` › `REF`…`RX` (exercices), `FI` (fiches), `NV` (niveaux), `juge` (correction), `V.xlex` (examen) |
| Feuille libre (tableur, .xlsx, tableaux croisés, graphiques, missions) | `feuille-excel.js` (7 sections numérotées), classeur dans `qcm_xlf` |
| Fonctions Excel supplémentaires, noms anglais | `excel-fonctions.js` › `aj`, `E0`, `XLC.versEN`, `XLC.versFR`, `XLC.decale` |
| Excel : « Insérer une fonction », aide à la frappe, souris et clavier | `excel-saisie.js` › `D` (fonctions et arguments), `xfOuvre`, `aide` |
| Calcul des formules Excel en français | `excel-calcul.js` › `FN` (fonctions connues), `lex`, `lireF` |
| Catalogue, examen blanc, annonce de version | `catalogue.js` › `V.cata`, `V.blanc`, `RB`, `WN` |
| Textes des 57 séries du catalogue | `catalogue-series.js` (une ligne par question : `question|bonne|autre|autre|autre|explication`) |
| Ateliers visibles par filière | `ateliers.js` › `FA`, `atProf` |
| Question « Quelle est ta filière ? », filière saisie à la main | `catalogue.js` › `V.filiere`, `MOTS`, `filProche` |
| Réglages (six rubriques), aide par sujets, bouton « ? » | `aide.js` › `RB`, `SUJ`, `AP` ; les textes restent dans `V.reg`, `V.info`, `V.help` |
| Écoles et filières | `index.html` › `SCHOOLS`, complétées par `PLUS` et `LIC` (licences du site de l’ISM, en tête) dans `catalogue.js` ; séries proches dans `PROCHE`, ateliers dans `FA` |
| Site de secours (copie chez un autre hébergeur, transfert des données et de la licence) | `secours.js` › `SEC` (adresse ; vide = carte masquée), `CLES` (clés reprises), `secGo`, `pose` |
| Calculatrice flottante | `calculatrice.js` |
| Hors ligne et versions | `sw.js` › `CACHE`, `AIDE` |
| Séries par code de 4 caractères | `series/` |
| Vidéo de démonstration | `video/demo.mp4` (hors cache) ; `aide.js` › `demo`, `demoLi` (la taille affichée est aussi dans le dictionnaire de `catalogue.js`) ; à refilmer si l’interface change beaucoup |
| Brochure | `brochures/data.js`, `brochures/build.js` |
| Licence en ligne (réactivation par le code, un appareil à la fois, serveur Cloudflare `licences`) | `tl-licence.js` (identique dans les 5 applis web) ; branchement : `index.html` › `suChk`, `TLC.sync`, `TLC.revoke` |

## À chaque changement visible

1. `CACHE` dans `sw.js` : sans nouveau numéro, personne ne reçoit la mise à jour.
2. Une annonce : nouveau numéro `WN` et texte de `nouv` dans `catalogue.js` (les deux interfaces), le Guide (`V.info` dans `catalogue.js` ou `index.html` ; un titre inconnu de `SUJ` tombe dans « Téléphone, licence et sauvegarde ») et le dictionnaire anglais.
3. La brochure si une formule, un prix ou une grande fonction change.

## Codes (créés par Thousand Admin)

- À vie : signature de l'identifiant. Examens : `E` + date + `.` + signature. Découverte (offert) : `D` + date + `.` + signature.
- Mémoire du téléphone : `qcm_act` (code), `qcm_exend` (fin : `over`, `cheat`, `dover`, `dcheat`), `qcm_paye` (une offre Examens a déjà été payée : garde le droit au passage à vie à 3 000 F).
- Un accès découverte ne doit jamais donner ce tarif, ni compter comme un achat dans les statistiques.

## Pièges connus
- Licence en ligne : ne jamais changer le préfixe `TL-LIC/v1|` ni les noms d'appli (`scoreup`, `grandline`, `budget`, `nexus`, `power`) dans `tl-licence.js` : les licences déjà enregistrées seraient perdues. Le serveur ne reçoit qu'une empreinte du code et l'identifiant aléatoire de l'appareil.

- Ordre de chargement : `ateliers.js`, `excel-calcul.js`, `atelier-excel.js`, `excel-fonctions.js` (juste après `excel-calcul.js`), `excel-saisie.js`, `feuille-excel.js`, `nouvelle-interface.js`, `catalogue.js`, `secours.js`, `aide.js`. Tout nouveau fichier doit entrer dans `ASSETS` (`sw.js`).
- `load()` garde tous les champs de `DB` : ne pas revenir à une liste fermée, sinon la progression des ateliers s’efface au redémarrage.
- Atelier Excel : une formule est jugée sur 9 feuilles tirées au hasard. Toute feuille fabriquée (`mk`) doit garder la même forme et contenir le cas limite (égalité avec le seuil).
- Une bonne réponse nettement plus longue que les autres se devine : équilibrer les choix.
- Droit du travail sénégalais : Code de septembre 2026 (loi n° 2026-18). À revérifier avant toute modification.
- Ne jamais renommer les clés `qcm_*` : données et licences des utilisateurs.
- Une ancienne version reste servie tant que l'utilisateur n'a pas accepté la mise à jour. Sur l'écran d'activation, c'est `AIDE` (`sw.js`) qui la propose.
- Plusieurs applis Thousand Labs partagent le même domaine : ne toucher qu'aux caches `scoreup-v*`.
- Toute nouvelle clé de `DB` à conserver doit être reprise dans `cleanPlus` (`index.html`), sinon elle se perd à la restauration d'une sauvegarde.
- `proto/` ne contient plus qu'une page qui renvoie vers ScoreUp : ne pas y remettre l'appli.
- ScoreUp tutoie.

`.github/verifier.mjs` contrôle la page à chaque envoi. Publication : GitHub Pages depuis `main`. Copie de secours : https://thousandlabs.pages.dev/ScoreUp/ (Cloudflare), refaite toute seule quelques minutes après chaque envoi sur `main` par le programme « miroir » du compte Cloudflare.
