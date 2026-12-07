// Range une série ScoreUp sous un code court (ex. K7F2) : series/K7F2.json.
// Utilisation : node .github/code-serie.mjs serie.txt "Nom de la série" ["Matière"]
// Puis envoyer le fichier sur GitHub. Dans l'appli : Importer › Code de série.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { randomInt } from 'node:crypto';

const [fichier, nom = '', matiere = ''] = process.argv.slice(2);
if (!fichier || !nom) {
  console.error('Utilisation : node .github/code-serie.mjs serie.txt "Nom de la série" ["Matière"]');
  process.exit(1);
}
const ALPHA = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // sans 0/O, 1/I/L : pas de confusion au clavier
const dossier = new URL('../series/', import.meta.url);
mkdirSync(dossier, { recursive: true });
let code;
do { code = Array.from({ length: 4 }, () => ALPHA[randomInt(ALPHA.length)]).join(''); }
while (existsSync(new URL(code + '.json', dossier)));
const texte = readFileSync(fichier, 'utf8').replace(/\r\n/g, '\n').trim();
writeFileSync(new URL(code + '.json', dossier), JSON.stringify({ n: nom.slice(0, 80), c: matiere.slice(0, 30), t: texte }) + '\n');
console.log(code);
