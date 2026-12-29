import { redessiner } from './voyage.js';
import './hypotheses.js';
import { redessinerFrise } from './temps.js';
import './signal.js';
import './tableau.js';
import { UA, AL } from './donnees.js';
import { distance } from './outils.js';

/* Négatif ou positif : suit l'appareil, sauf choix du visiteur */
const racine = document.documentElement, bouton = document.getElementById('tirage');
const nuit = matchMedia('(prefers-color-scheme: dark)');
const sombre = () => (racine.dataset.tirage || racine.dataset.theme || (nuit.matches ? 'dark' : 'light')) === 'dark';
const etiqueter = () => { bouton.textContent = sombre() ? 'Voir en négatif' : 'Voir en positif'; redessiner(); redessinerFrise(); };
try { const t = localStorage.getItem('tirage'); if (t) racine.dataset.tirage = t; } catch {}
bouton.addEventListener('click', () => { const t = sombre() ? 'light' : 'dark'; racine.dataset.tirage = t; try { localStorage.setItem('tirage', t); } catch {} etiqueter(); });
nuit.addEventListener('change', etiqueter);
new MutationObserver(etiqueter).observe(racine, { attributes: true, attributeFilter: ['data-theme'] });
etiqueter();

/* Maquette : la Terre réduite à un objet familier */
const OBJETS = {
  sable: [0.001, 'Le Soleil devient un pamplemousse à douze mètres. L’étoile voisine, elle, est au Caire si vous êtes à Paris.'],
  bille: [0.016, 'La Lune est à portée de main. L’étoile voisine, elle, est à plus d’un tour du monde.'],
  orange: [0.08, 'Le Soleil est haut comme une maison, à presque un kilomètre. L’étoile voisine se trouve aux deux tiers du chemin vers la vraie Lune.'],
};
const choix = document.getElementById('objets');
function reduire(k) {
  const [taille, phrase] = OBJETS[k], e = taille / 1.2742e7;
  const v = { lune: 3.844e8, taille: 1.3927e9, soleil: UA, neptune: 30.07 * UA, proxima: 4.24 * AL };
  for (const n in v) document.getElementById('m-' + n).textContent = distance(v[n] * e);
  document.getElementById('m-phrase').textContent = phrase;
  for (const b of choix.children) b.setAttribute('aria-pressed', b.dataset.o === k);
}
choix.addEventListener('click', e => { const k = e.target.dataset?.o; if (k) reduire(k); });
reduire('sable');
