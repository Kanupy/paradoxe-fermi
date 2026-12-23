import { redessiner } from './voyage.js';
import './hypotheses.js';
import './tableau.js';
import { UA, AL } from './donnees.js';
import { distance } from './outils.js';

/* Négatif ou positif : suit l'appareil, sauf choix du visiteur */
const racine = document.documentElement, bouton = document.getElementById('tirage');
const nuit = matchMedia('(prefers-color-scheme: dark)');
const sombre = () => (racine.dataset.tirage || racine.dataset.theme || (nuit.matches ? 'dark' : 'light')) === 'dark';
const etiqueter = () => { bouton.textContent = sombre() ? 'Voir en négatif' : 'Voir en positif'; redessiner(); };
try { const t = localStorage.getItem('tirage'); if (t) racine.dataset.tirage = t; } catch {}
bouton.addEventListener('click', () => { const t = sombre() ? 'light' : 'dark'; racine.dataset.tirage = t; try { localStorage.setItem('tirage', t); } catch {} etiqueter(); });
nuit.addEventListener('change', etiqueter);
new MutationObserver(etiqueter).observe(racine, { attributes: true, attributeFilter: ['data-theme'] });
etiqueter();

/* Maquette : le Soleil réduit à un objet familier */
const OBJETS = {
  sable: [0.001, 'Proxima est à six heures de marche, et il n’y a presque rien en chemin.'],
  orange: [0.08, 'Posez l’orange à Paris : l’étoile voisine est une autre orange, un peu plus loin qu’Athènes.'],
  ballon: [20, 'Même ainsi réduite, l’étoile voisine est une fois et demie plus loin que la vraie Lune.'],
};
const choix = document.getElementById('objets');
function reduire(k) {
  const [taille, phrase] = OBJETS[k], e = taille / 1.3927e9;
  const v = { terre: 1.2742e7, soleil: UA, neptune: 30.07 * UA, proxima: 4.24 * AL, galaxie: 1e5 * AL };
  for (const n in v) document.getElementById('m-' + n).textContent = distance(v[n] * e);
  document.getElementById('m-phrase').textContent = phrase;
  for (const b of choix.children) b.setAttribute('aria-pressed', b.dataset.o === k);
}
choix.addEventListener('click', e => { const k = e.target.dataset?.o; if (k) reduire(k); });
reduire('orange');
