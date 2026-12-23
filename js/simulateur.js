import { galaxie, SOLEIL } from './galaxie.js';
import { grand, hasard, toile, arrondi, nombre } from './outils.js';

const P = [
  { id: 'r', nom: 'Étoiles qui naissent chaque année', sym: 'R*', min: 0, max: 2, val: 0.3 },
  { id: 'fp', nom: 'Part des étoiles avec des planètes', sym: 'fp', min: -2, max: 0, val: 0, part: true },
  { id: 'ne', nom: 'Planètes habitables par système', sym: 'ne', min: -4, max: 0.7, val: -0.7 },
  { id: 'fl', nom: 'Part où la vie apparaît', sym: 'fl', min: -10, max: 0, val: -1, part: true },
  { id: 'fi', nom: 'Part où elle devient intelligente', sym: 'fi', min: -8, max: 0, val: -2, part: true },
  { id: 'fc', nom: 'Part qui émet des signaux', sym: 'fc', min: -3, max: 0, val: -1, part: true },
  { id: 'l', nom: 'Durée de vie d’une civilisation', sym: 'L', min: 2, max: 9, val: 4, ans: true },
];
const g10 = Math.log10;
export const SCENARIOS = {
  drake: ['Drake, 1961', { r: 0, fp: g10(0.5), ne: g10(2), fl: 0, fi: 0, fc: -1, l: 4 }],
  ephemere: ['Civilisations brèves', { r: 0, fp: g10(0.5), ne: g10(2), fl: 0, fi: 0, fc: -1, l: g10(300) }],
  lointain: ['Voisines lointaines', { r: 0, fp: g10(0.5), ne: g10(2), fl: -1, fi: g10(0.05), fc: -1, l: 4 }],
  prudent: ['Prudent', { r: g10(2), fp: 0, ne: g10(0.2), fl: -1, fi: -2, fc: -1, l: 4 }],
  rare: ['Terre rare', { r: g10(2), fp: 0, ne: -4, fl: -3, fi: -2, fc: -1, l: 5 }],
  filtre: ['Grand Filtre', { r: g10(2), fp: 0, ne: g10(0.2), fl: -9, fi: -1, fc: -1, l: 6 }],
  bondee: ['Galaxie bondée', { r: g10(2), fp: 0, ne: g10(0.5), fl: 0, fi: 0, fc: 0, l: 6 }],
};

const cv = document.getElementById('galaxie'), hote = document.getElementById('reglages'), boutons = document.getElementById('scenarios');
const el = id => document.getElementById(id);
const G = galaxie(7000);
// Emplacements possibles des civilisations, tirés de la même galaxie mais mélangés.
const places = galaxie(4000, 99), alea = hasard(12), phase = Float32Array.from({ length: 4000 }, () => alea());

hote.innerHTML = P.map(p => `<label for="p-${p.id}"><span>${p.nom} <small>${p.sym[0]}${p.sym[1] === '*' ? '*' : `<sub>${p.sym.slice(1)}</sub>`}</small></span><output id="o-${p.id}"></output><input type="range" id="p-${p.id}" min="${p.min}" max="${p.max}" step="0.01" value="${p.val}"></label>`).join('');
boutons.innerHTML = Object.entries(SCENARIOS).map(([k, [n]]) => `<button type="button" id="s-${k}" data-s="${k}">${n}</button>`).join('');

const valeur = p => 10 ** +el('p-' + p.id).value;
function ecrire(p, v) {
  if (p.ans) return grand(v) + '\u00a0' + (v >= 999500 ? 'd’années' : 'ans');
  if (p.part) return v >= 0.01 ? nombre(arrondi(v * 100), 1) + '\u00a0%' : '1 sur ' + grand(1 / v);
  return v < 0.01 ? '1 pour ' + grand(1 / v) : nombre(arrondi(v), 2);
}

// Distance moyenne entre voisins dans un disque de 100 000 al de diamètre et 1 000 al d'épaisseur.
export function ecart(N) {
  const A = Math.PI * 5e4 ** 2;
  return Math.max(0.5 * Math.sqrt(A / N), 0.554 * Math.cbrt(A * 1000 / N));
}

function calculer() {
  const v = {}; for (const p of P) { v[p.id] = valeur(p); el('o-' + p.id).textContent = ecrire(p, v[p.id]); el('p-' + p.id).setAttribute('aria-valuetext', ecrire(p, v[p.id])); }
  const N = v.r * v.fp * v.ne * v.fl * v.fi * v.fc * v.l, L = v.l;
  let titre, texte;
  if (N < 1.5) {
    titre = N < 0.5 ? 'Sans doute personne d’autre' : 'Une seule civilisation à la fois';
    texte = N < 0.5
      ? `Avec ces réglages, il faudrait en moyenne ${grand(1 / N)} galaxies comme la nôtre pour y trouver une civilisation qui émet en ce moment. Le silence n’a plus rien d’étonnant.`
      : 'La galaxie en abrite à peu près une à un instant donné. Et c’est peut-être nous.';
  } else {
    const d = ecart(N), ar = 2 * d;
    titre = `${grand(N)}${N >= 999500 ? ' de' : ''} civilisations`;
    texte = `La plus proche voisine serait à environ ${grand(d)} années-lumière. Une question et sa réponse prendraient ${ecrire(P[6], ar)}. `
      + (ar > L ? `Or une civilisation dure ici ${ecrire(P[6], L)} : chacune s’éteint avant d’avoir reçu une réponse.`
        : `Une civilisation dure ici ${ecrire(P[6], L)} : elle aurait le temps de dialoguer. Alors pourquoi ce silence ?`);
  }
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

const marquer = k => { for (const b of boutons.children) b.setAttribute('aria-pressed', b.dataset.s === k); };
export function scenario(k) {
  for (const p of P) el('p-' + p.id).value = SCENARIOS[k][1][p.id];
  marquer(k); calculer();
}
boutons.addEventListener('click', e => { const k = e.target.dataset?.s; if (k) scenario(k); });
hote.addEventListener('input', () => { marquer(''); calculer(); });
new ResizeObserver(() => dessiner(...dernier)).observe(cv);
document.fonts?.ready.then(() => dessiner(...dernier));
scenario('drake');
