import { toile, couleur, lisse, calme, grand, nombre } from './outils.js';

// L'âge de l'Univers ramené à une année. Tout est mesuré à rebours depuis minuit, le 31 décembre.
const AGE = 13.8e9, JOUR = AGE / 365;                 // années réelles par jour de la frise
const H = 1 / 24, MIN = H / 60, S = MIN / 60;
const AN = new Date().getFullYear();

// Échelles : [nom du bouton, étendue en jours]
const ECHELLES = [['Toute l’année', 365], ['Décembre', 31], ['Le 31 décembre', 1], ['La dernière demi-heure', 30 * MIN], ['La dernière minute', MIN], ['La dernière seconde', S]];

// [nom, il y a tant d'années, texte, échelle où le regarder]
const FAITS = [
  ['Big Bang', AGE, 'L’espace, le temps et la matière commencent. Un jour de cette année durera 38 millions d’années.', 0],
  ['Premières galaxies', 13.5e9, 'Les plus lointaines que nous ayons vues brillaient déjà moins de 300 millions d’années après le Big Bang.', 0],
  ['Voie lactée', 13e9, 'Les plus vieilles étoiles de son disque sont là. La scène du paradoxe est en place, onze mois avant nous.', 0],
  ['Soleil et Terre', 4.54e9, 'Les deux tiers de l’année sont passés. D’autres étoiles ont eu tout ce temps d’avance.', 0],
  ['Premières traces de vie', 3.7e9, 'Des microbes, dans des roches du Groenland. La vie semble arriver vite, puis elle reste microscopique pendant des semaines.', 0],
  ['Animaux complexes', 539e6, 'Il a fallu attendre presque trois mois pour passer des microbes aux animaux.', 1],
  ['Fin des dinosaures', 66e6, 'Un astéroïde libère la place pour les mammifères. L’histoire aurait pu tourner autrement.', 1],
  ['Un vaisseau aurait pu partir', 10e6, 'À 1 % de la vitesse de la lumière, un vaisseau parti maintenant aurait traversé toute la galaxie à minuit. Sur une année entière, six heures suffisent.', 2],
  ['Homo sapiens', 300e3, 'Notre espèce apparaît alors qu’il reste moins de douze minutes à l’année.', 3],
  ['Écriture', 5300, 'Toute l’histoire écrite tient dans la dernière douzaine de secondes.', 4],
  ['Radio', AN - 1895, 'Depuis moins d’une demi-seconde, on peut nous entendre. Et nous écoutons depuis moins longtemps encore.', 5],
  ['Minuit, aujourd’hui', 0, 'Une civilisation née la veille aurait eu un jour entier pour un trajet de six heures. Le temps n’explique donc pas leur absence.', 2],
].map(([nom, ans, texte, e]) => ({ nom, ans, u: ans / JOUR, texte, e }));
const TRAVERSEE = 10e6 / JOUR;

const cv = document.getElementById('frise'), el = id => document.getElementById(id), pilules = el('echelles');
pilules.innerHTML = ECHELLES.map(([n], i) => `<button type="button" data-e="${i}">${n}</button>`).join('');

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const COURT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const LONG = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
function jour(u) { let d = Math.max(0, Math.min(364, Math.floor(365 - u + 1e-9))), m = 0; while (d >= LONG[m]) d -= LONG[m++]; return [d + 1, m]; }
const date = u => { const [j, m] = jour(u); return (j === 1 ? '1er' : j) + ' ' + MOIS[m]; };
function heure(u, secondes) {                          // u ≤ 1 jour avant minuit
  const s = Math.floor((1 - u) * 86400 + 1e-6), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, d = n => String(n).padStart(2, '0');
  return `${h}\u00a0h\u00a0${d(m)}` + (secondes ? `\u00a0min\u00a0${d(s % 60)}\u00a0s` : '');
}
function moment(u) {
  if (u <= 0) return '31 décembre, minuit';
  if (u < S) return nombre(u / S, 1) + ' seconde avant minuit';
  if (u <= 1) return '31 décembre, ' + heure(u, u < 2 * MIN);
  return date(u);
}

let actif = 0, u = FAITS[0].u, zoom = Math.log(365), anime = 0, boites = [];
const U = () => Math.exp(zoom);

function graduations(etendue, w) {
  if (etendue > 90) { let u = 365; return LONG.map((n, i) => { const g = [u, w < 600 ? (i % 2 ? '' : COURT[i]) : COURT[i]]; u -= n; return g; }); }
  const mini = w < 600 ? 78 : 104;
  const pas = [0.1 * S, 0.2 * S, 0.5 * S, S, 5 * S, 10 * S, 15 * S, 30 * S, MIN, 2 * MIN, 5 * MIN, 10 * MIN, 15 * MIN, 30 * MIN, H, 2 * H, 3 * H, 6 * H, 12 * H, 1, 5, 10].find(p => p / etendue * w >= mini) ?? 10;
  const out = [];
  if (pas >= 1) { for (let k = 1; k <= etendue + 1e-6; k += pas) { const [j, m] = jour(k); out.push([k, `${j === 1 ? '1er' : j} ${COURT[m]}`]); } return out; }
  for (let i = 1; i * pas <= etendue * (1 + 1e-6); i++) {
    const v = i * pas;
    out.push([v, pas < 5 * S ? `−${nombre(v / S, 1)} s` : pas < MIN ? `−${Math.round(v / S)} s` : heure(v)]);
  }
  return out;
}

function dessiner() {
  const { g, w, h } = toile(cv), E = U(), m = 14, L = w - 2 * m, X = v => m + L * (1 - v / E), y = Math.round(h * 0.6);
  const encre = couleur('--encre'), doux = couleur('--doux'), note = couleur('--note'), nous = couleur('--nous'), papier = couleur('--pale');
  const petit = w < 600, police = (p, t) => g.font = `${p} ${t}px Archivo, sans-serif`;
  g.textBaseline = 'middle';

  // Durée d'une traversée de la galaxie, à l'échelle
  const xc = Math.max(m, X(u)), xt = Math.max(m, X(TRAVERSEE)), lt = Math.max(1.5, X(0) - xt);
  g.fillStyle = nous; g.globalAlpha = 0.2; g.fillRect(xt, y - 62, lt, 62); g.globalAlpha = 1; g.fillRect(xt, y - 62, lt, 2.5);
  if (E > 0.2) {
    police(600, petit ? 13 : 15); g.textAlign = lt > 330 ? 'left' : 'right';
    const t = petit ? 'Traverser la galaxie : 6 h 20' : 'Traverser la galaxie à 1 % de la vitesse de la lumière : 6 h 20';
    g.fillText(t, lt > 330 ? xt : X(0), y - 78);
  }

  else { police(600, petit ? 13 : 15); g.textAlign = 'left'; g.fillText('Le vaisseau est déjà en route', xt, y - 78); }

  // Axe et graduations (une étiquette sous le curseur s'efface)
  g.fillStyle = doux; g.fillRect(m, y, L, 1.5);
  police(500, 13); g.textAlign = 'center';
  for (const [v, t] of graduations(E, L)) {
    const x = X(v); if (x < m - 1) continue;
    g.fillStyle = doux; g.fillRect(x - 0.75, y, 1.5, 9);
    const l = g.measureText(t).width / 2; const xl = Math.max(l + 2, x); if (t && x + l < w - (E < 90 ? 58 : 2) && Math.abs(xl - xc) > l + 5) g.fillText(t, xl, y + 24);
  }
  g.fillStyle = doux; g.fillRect(X(0) - 1.5, y, 1.5, 9);
  if (E < 90 && xc < w - 56) { g.textAlign = 'right'; g.fillText('minuit', w - 2, y + 24); }

  // Temps écoulé jusqu'au curseur
  g.fillStyle = encre; g.fillRect(m, y - 2, xc - m, 5);

  // Événements
  boites = [];
  FAITS.forEach((f, i) => {
    const x = X(f.u); if (x < m - 1) return;
    boites.push([x, i]);
    g.fillStyle = papier; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill();
    g.fillStyle = note; g.beginPath(); g.arc(x, y, 5.5, 0, 7); g.fill();
  });

  // Curseur
  g.fillStyle = papier; g.beginPath(); g.arc(xc, y, 13, 0, 7); g.fill();
  g.fillStyle = nous; g.beginPath(); g.arc(xc, y, 10, 0, 7); g.fill();
  const f = FAITS.find(f => f.u === u); if (f) {
    police(700, petit ? 15 : 17); const l = g.measureText(f.nom).width, tx = Math.max(2, Math.min(w - l - 2, xc - l / 2));
    g.fillStyle = nous; g.fillRect(xc - 0.75, y + 10, 1.5, 32); g.textAlign = 'left'; g.fillStyle = encre;
    g.lineWidth = 5; g.strokeStyle = papier; g.strokeText(f.nom, tx, y + 54); g.fillText(f.nom, tx, y + 54);
  }
}

function lire() {
  const i = FAITS.findIndex(f => f.u === u), f = FAITS[i];
  el('t-moment').textContent = moment(u);
  const ans = u * JOUR;
  el('t-reel').textContent = u <= 0 ? 'Aujourd’hui' : 'Il y a ' + (ans >= 1e9 ? nombre(ans / 1e9, 1) + '\u00a0milliards' : grand(ans)) + '\u00a0' + (ans >= 999500 ? 'd’années' : 'ans');
  if (f) { actif = i; el('t-nom').textContent = f.nom; el('t-texte').textContent = f.texte; }
  else {
    const p = FAITS.findLastIndex(f => f.u > u); actif = p;
    el('t-nom').textContent = 'Entre deux dates'; el('t-texte').textContent = `Après « ${FAITS[p].nom} », avant « ${FAITS[p + 1].nom} ».`;
  }
  el('t-avant').disabled = u === FAITS[0].u; el('t-apres').disabled = u === 0;
  cv.setAttribute('aria-valuenow', actif + 1); cv.setAttribute('aria-valuetext', `${moment(u)}, ${el('t-nom').textContent}`);
}

function marquer(e) {
  for (const b of pilules.children) b.setAttribute('aria-pressed', +b.dataset.e === e);
  const b = pilules.children[e]; pilules.scrollTo({ left: b.offsetLeft - pilules.offsetLeft - (pilules.clientWidth - b.offsetWidth) / 2, behavior: calme() ? 'auto' : 'smooth' });
}
// Le zoom et le curseur glissent ensemble vers leur nouvelle place.
function viser(but, e) {
  marquer(e); cancelAnimationFrame(anime);
  const z0 = zoom, z1 = Math.log(ECHELLES[e][1]), T = calme() ? 1 : 350 + 170 * Math.min(4, Math.abs(z1 - z0)); u = but; lire();
  let t0 = null; const pas = t => { t0 ??= t; const k = lisse((t - t0) / T, 0, 1); zoom = z0 + (z1 - z0) * k; dessiner(); if (k < 1) anime = requestAnimationFrame(pas); };
  anime = requestAnimationFrame(pas);
}
const aller = i => viser(FAITS[i].u, FAITS[i].e);
el('t-apres').addEventListener('click', () => aller(Math.min(FAITS.length - 1, actif + 1)));
el('t-avant').addEventListener('click', () => aller(FAITS[actif].u === u ? Math.max(0, actif - 1) : actif));
pilules.addEventListener('click', ev => {
  const e = ev.target.dataset?.e; if (e === undefined) return;
  const max = ECHELLES[e][1]; viser(u <= max ? u : FAITS.find(f => f.u <= max).u, +e);
});

function pointer(ev) {
  const q = cv.getBoundingClientRect(), x = ev.clientX - q.left, L = q.width - 28;
  const proche = boites.filter(([bx]) => Math.abs(bx - x) < 12).sort((a, b) => Math.abs(a[0] - x) - Math.abs(b[0] - x) || a[1] - b[1])[0];
  u = proche ? FAITS[proche[1]].u : Math.max(0, Math.min(1, 1 - (x - 14) / L)) * U();
  lire(); dessiner();
}
let tenu = false;
cv.addEventListener('pointerdown', e => { cancelAnimationFrame(anime); tenu = true; cv.setPointerCapture(e.pointerId); pointer(e); });
cv.addEventListener('pointermove', e => { if (tenu) pointer(e); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => tenu = false);
cv.addEventListener('keydown', e => {
  const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (d) { e.preventDefault(); el(d > 0 ? 't-apres' : 't-avant').click(); }
});

export function redessinerFrise() { dessiner(); }
new ResizeObserver(dessiner).observe(cv);
document.fonts?.ready.then(dessiner);
marquer(0); lire();
