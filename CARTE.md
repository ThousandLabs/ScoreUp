# Carte du code — ScoreUp

À lire en premier. Chercher le repère avec `grep -n`, puis ne lire que ce passage : `index.html` contient de très longues lignes.

Site : https://thousandlabs.github.io/ScoreUp/ — Dépôt : https://github.com/ThousandLabs/ScoreUp

| Sujet | Fichier › repère |
|---|---|
| Accueil et annonces de nouveautés | `index.html` › `home:function`, drapeaux `DB.nvNN` |
| Guide intégré | `index.html` › `Activation et essai gratuit` et les cartes voisines |
| Traduction anglaise | `index.html` › dictionnaire `"Garde ScoreUp":` (texte français : texte anglais, `{}` pour une partie variable) |
| Codes d'activation | `index.html` › `licParse`, `chkCode`, `chkVie`, `unlock`, `suScan` |
| Essai de 5 jours | `index.html` › `trialStart`, `trialState`, `trialBanner` |
| Offre Examens et accès découverte | `index.html` › `EXAM`, `DEC`, `exCheck`, `exStop`, `exBanner`, `codeNon`, `decPaye` |
| Écran d'activation, formules | `index.html` › `function gate` ; achat : `TLBUY` |
| Transfert de licence | `index.html` › `suXfer`, `TLX` |
| Licence dans les réglages | `index.html` › `Licence</b>` |
| Statistiques envoyées | dernier script d'`index.html` › `function statut`, `function check` |
| Nouvelle interface, mises à jour au choix | `nouvelle-interface.js` › `updCheck` |
| Calculatrice flottante | `calculatrice.js` |
| Hors ligne et versions | `sw.js` › `CACHE`, `AIDE` |
| Séries par code de 4 caractères | `series/` |
| Brochure | `brochures/data.js`, `brochures/build.js` |

## À chaque changement visible

1. `CACHE` dans `sw.js` : sans nouveau numéro, personne ne reçoit la mise à jour.
2. Une annonce `DB.nvNN` dans `home:function`, le Guide et le dictionnaire anglais.
3. La brochure si une formule, un prix ou une grande fonction change.

## Codes (créés par Thousand Admin)

- À vie : signature de l'identifiant. Examens : `E` + date + `.` + signature. Découverte (offert) : `D` + date + `.` + signature.
- Mémoire du téléphone : `qcm_act` (code), `qcm_exend` (fin : `over`, `cheat`, `dover`, `dcheat`), `qcm_paye` (une offre Examens a déjà été payée : garde le droit au passage à vie à 3 000 F).
- Un accès découverte ne doit jamais donner ce tarif, ni compter comme un achat dans les statistiques.

## Pièges connus

- Ne jamais renommer les clés `qcm_*` : données et licences des utilisateurs.
- Une ancienne version reste servie tant que l'utilisateur n'a pas accepté la mise à jour. Sur l'écran d'activation, c'est `AIDE` (`sw.js`) qui la propose.
- Plusieurs applis Thousand Labs partagent le même domaine : ne toucher qu'aux caches `scoreup-v*`.
- ScoreUp tutoie.

`.github/verifier.mjs` contrôle la page à chaque envoi. Publication : GitHub Pages depuis `main`.
