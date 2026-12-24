import { galaxie, SOLEIL } from './galaxie.js';
import { grand, hasard, toile, arrondi, nombre } from './outils.js';

// Facteurs mesurés, fixes : étoiles formées par an, part avec planètes, planètes propices par étoile.
export const CONNU = 6 * 1 * 0.4;

// Facteurs inconnus, réglables. Les bornes sont des puissances de dix.
const P = [
  { id: 'fl', nom: 'La vie y apparaît', aide: 'Un seul cas connu : la Terre.', min: -10, max: 0, part: true },
  { id: 'fi', nom: 'Elle devient intelligente', aide: 'Sur Terre, il a fallu près de quatre milliards d’années.', min: -8, max: 0, part: true },
  { id: 'fc', nom: 'Elle émet des signaux dans l’espace', aide: 'Nous le faisons depuis un siècle environ.', min: -3, max: 0, part: true },
  { id: 'l', nom: 'Durée pendant laquelle elle émet', aide: 'Une civilisation disparue ne répond plus.', min: 2, max: 9, ans: true },
];
const g10 = Math.log10;
// [nom, le pari expliqué, valeurs, réglages qui font le scénario]
export const SCENARIOS = {
  drake: ['Le pari de 1961', 'Drake et ses collègues étaient optimistes : dès qu’une planète s’y prête, la vie apparaît et finit par penser. Une fois sur dix, elle émet, pendant 10 000 ans.', { fl: 0, fi: 0, fc: -1, l: 4 }, ['fl', 'fi']],
  ephemere: ['Elles s’éteignent vite', 'Même optimisme, mais les civilisations techniques se détruisent ou s’épuisent en 300 ans. Elles sont nombreuses au fil du temps, et presque jamais présentes en même temps.', { fl: 0, fi: 0, fc: -1, l: g10(300) }, ['l']],
  lointain: ['Voisines lointaines', 'La vie apparaît une fois sur dix et devient rarement intelligente. Il reste quelques civilisations, mais trop éloignées pour se parler de leur vivant.', { fl: -1, fi: g10(0.05), fc: -1, l: 4 }, ['fl', 'fi']],
  rare: ['Terre rare', 'Les microbes sont courants, mais il faut une chance extraordinaire pour aller plus loin : une planète vivante sur dix millions seulement voit naître l’intelligence.', { fl: g10(0.5), fi: -7, fc: -1, l: 5 }, ['fi']],
  filtre: ['Grand Filtre', 'Une étape est presque infranchissable. Ici, c’est la toute première : la vie n’apparaît que sur une planète sur un milliard.', { fl: -9, fi: -1, fc: -1, l: 6 }, ['fl']],
  bondee: ['Galaxie peuplée', 'Tout réussit partout, et les civilisations durent un million d’années. C’est le paradoxe à l’état pur : le ciel devrait bruisser de signaux.', { fl: 0, fi: 0, fc: 0, l: 6 }, ['fc', 'l']],
};

const cv = document.getElementById('galaxie'), hote = document.getElementById('reglages'), boutons = document.getElementById('scenarios');
const el = id => document.getElementById(id);
const G = galaxie(7000);
// Emplacements possibles des civilisations, tirés de la même galaxie mais mélangés.
const places = galaxie(4000, 99), alea = hasard(12), phase = Float32Array.from({ length: 4000 }, () => alea());

hote.innerHTML = P.map(p => `<label for="p-${p.id}"><span>${p.nom}</span><output id="o-${p.id}"></output><small>${p.aide}</small><input type="range" id="p-${p.id}" min="${p.min}" max="${p.max}" step="0.01" value="${p.min}"></label>`).join('');
boutons.innerHTML = Object.entries(SCENARIOS).map(([k, [n]]) => `<button type="button" id="s-${k}" data-s="${k}">${n}</button>`).join('');

const valeur = p => 10 ** +el('p-' + p.id).value;
function ecrire(p, v) {
  if (p.ans) return grand(v) + '\u00a0' + (v >= 999500 ? 'd’années' : 'ans');
  if (p.part) return v >= 0.01 ? nombre(arrondi(v * 100), 1) + '\u00a0%' : '1 sur ' + grand(1 / v);
  return nombre(arrondi(v), 2);
}

// Distance moyenne entre voisins dans un disque de 100 000 al de diamètre et 1 000 al d'épaisseur.
export function ecart(N) {
  const A = Math.PI * 5e4 ** 2;
  return Math.max(0.5 * Math.sqrt(A / N), 0.554 * Math.cbrt(A * 1000 / N));
}

function calculer() {
  const v = {}; for (const p of P) { v[p.id] = valeur(p); el('o-' + p.id).textContent = ecrire(p, v[p.id]); el('p-' + p.id).setAttribute('aria-valuetext', ecrire(p, v[p.id])); }
  const N = CONNU * v.fl * v.fi * v.fc * v.l, L = v.l;
  let titre, texte;
  if (N < 1.5) {
    titre = N < 0.5 ? 'Sans doute personne d’autre' : 'Une seule civilisation à la fois';
    texte = N < 0.5
      ? `Avec ces réglages, il faudrait en moyenne ${grand(1 / N)} galaxies comme la nôtre pour y trouver une civilisation qui émet en ce moment. Le silence n’a plus rien d’étonnant.`
      : 'La galaxie en abrite à peu près une à un instant donné. Et c’est peut-être nous.';
  } else {
    const d = ecart(N), ar = 2 * d;
    titre = `${grand(N)}${N >= 999500 ? ' de' : ''} civilisations`;
    texte = `La plus proche voisine serait à environ ${grand(d)} années-lumière. Une question et sa réponse prendraient ${ecrire(P[3], ar)}. `
      + (ar > L ? `Or une civilisation dure ici ${ecrire(P[3], L)} : chacune s’éteint avant d’avoir reçu une réponse.`
        : `Une civilisation dure ici ${ecrire(P[3], L)} : elle aurait le temps de dialoguer. Alors pourquoi ce silence ?`);
  }
  el('calcul').textContent = `${nombre(CONNU, 1)} planètes par an × ${P.map(p => ecrire(p, v[p.id])).join(' × ')}`;
  el('verdict').textContent = titre; el('explication').textContent = texte;
  dessiner(N, L);
}

let dernier = [1, 1];
function dessiner(N, L) {
  dernier = [N, L];
  const { g, w, h } = toile(cv), R = Math.min(w, h) * 0.45, cx = w / 2, cy = h / 2;
  const nous = '#ff7a5c';
  g.fillStyle = '#fff'; g.globalAlpha = 0.62;
  for (let i = 0; i < G.length; i += 3) { const t = G[i + 2] * 0.85; g.fillRect(cx + G[i] * R, cy + G[i + 1] * R, t, t); }
  const n = Math.min(4000, Math.max(0, Math.round(N) - 1));
  g.fillStyle = g.strokeStyle = nous;
  g.save(); g.beginPath(); g.arc(cx, cy, Math.min(w, h) / 2, 0, 7); g.clip();
  // Portée de leurs signaux : ils voyagent depuis une part aléatoire de leur durée de vie.
  if (n <= 1200) for (let i = 0; i < n; i++) {
    const p = Math.min(2.2, L * phase[i] / 5e4) * R; if (p < 1.5) continue;
    g.globalAlpha = Math.min(0.12, 12 / n); g.beginPath(); g.arc(cx + places[i * 3] * R, cy + places[i * 3 + 1] * R, p, 0, 7); g.fill();
    if (n <= 200) { g.globalAlpha = 0.55; g.lineWidth = 1; g.stroke(); }
  }
  g.restore(); g.globalAlpha = 1; g.fillStyle = nous; const t = n > 1500 ? 1.3 : n > 300 ? 1.9 : 3;
  for (let i = 0; i < n; i++) { g.beginPath(); g.arc(cx + places[i * 3] * R, cy + places[i * 3 + 1] * R, t, 0, 7); g.fill(); }
  // Nous
  const x = cx + SOLEIL.x * R, y = cy + SOLEIL.y * R;
  g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 6, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill();
  g.font = '600 15px Archivo, sans-serif'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = '#1c26a8'; g.strokeText('Nous', x + 12, y + 1); g.fillText('Nous', x + 12, y + 1);
  el('note-points').hidden = N < 4000;
}

function marquer(k) {
  for (const b of boutons.children) b.setAttribute('aria-pressed', b.dataset.s === k);
  for (const p of P) el('p-' + p.id).parentNode.classList.toggle('cle', !!k && SCENARIOS[k][3].includes(p.id));
  el('pari').textContent = k ? SCENARIOS[k][1] : 'Votre propre scénario. Déplacez un curseur à la fois pour voir lequel pèse le plus.';
}
export function scenario(k) {
  for (const p of P) el('p-' + p.id).value = SCENARIOS[k][2][p.id];
  marquer(k); calculer();
}
boutons.addEventListener('click', e => { const k = e.target.dataset?.s; if (k) scenario(k); });
hote.addEventListener('input', () => { marquer(''); calculer(); });
new ResizeObserver(() => dessiner(...dernier)).observe(cv);
document.fonts?.ready.then(() => dessiner(...dernier));
scenario('drake');
