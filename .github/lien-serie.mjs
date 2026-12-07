// Fabrique le lien d'une série ScoreUp à partir d'un fichier texte (même format que « Importer »).
// Utilisation : node .github/lien-serie.mjs serie.txt "Nom de la série" ["Matière"]
// En ouvrant le lien, la série s'ajoute directement dans ScoreUp (voir lnkRead dans index.html).
import { readFileSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';

const [fichier, nom = '', matiere = ''] = process.argv.slice(2);
if (!fichier || !nom) {
  console.error('Utilisation : node .github/lien-serie.mjs serie.txt "Nom de la série" ["Matière"]');
  process.exit(1);
}
const texte = readFileSync(fichier, 'utf8').replace(/\r\n/g, '\n').trim();
const json = JSON.stringify({ n: nom.slice(0, 80), c: matiere.slice(0, 30), t: texte });
const z = deflateRawSync(Buffer.from(json, 'utf8'), { level: 9 }).toString('base64url');
console.log('https://thousandlabs.github.io/ScoreUp/#serie=z' + z);
