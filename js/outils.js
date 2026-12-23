// Espace insécable pleine largeur entre les milliers : plus lisible que l'espace fine en gros caractères.
const nf = (n, d = 0) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: d }).format(n).replaceAll('\u202f', '\u00a0');
export const nombre = nf;

const NB = '\u00a0';
// Deux ou trois chiffres significatifs, puis « millions », « milliards »...
export function grand(x) {
  const u = [[1e15, 'millions de milliards'], [1e9, 'milliard'], [1e6, 'million']];
  for (const [v, nom] of u) if (x >= v * 0.9995) {
    const q = x / v, a = arrondi(q);
    return nf(a, a < 10 ? 1 : 0) + NB + (nom.endsWith('s') || a < 2 ? nom : nom + 's');
  }
  return nf(arrondi(x), x < 1 ? 3 : x < 10 ? 1 : 0);
}
export function arrondi(x, c = 2) {
  if (!x) return 0;
  const p = 10 ** (Math.floor(Math.log10(Math.abs(x))) - c + 1);
  return +(Math.round(x / p) * p).toPrecision(c + 2);
}
const lier = (x, unite) => grand(x) + NB + (x >= 999500 ? (/^[aeiouh]/i.test(unite) ? 'd’' : 'de ') : '') + unite;
const pl = (x, s, p) => (x >= 999500 || arrondi(x) >= 2 ? p : s);

export function distance(m) {
  const al = m / 9.4607e15;
  if (al >= 0.1) return lier(al, pl(al, 'année-lumière', 'années-lumière'));
  if (m >= 1000) return lier(m / 1000, 'km');
  if (m >= 1) return lier(m, 'm');
  if (m >= 0.01) return lier(m * 100, 'cm');
  return nf(arrondi(m * 1000), 3) + NB + 'mm';
}
export function duree(s) {
  if (s < 90) return lier(s, pl(s, 'seconde', 'secondes'));
  if (s < 5400) return lier(s / 60, 'minutes');
  if (s < 129600) return lier(s / 3600, 'heures');
  if (s < 3.156e7) return lier(s / 86400, 'jours');
  const a = s / 3.156e7;
  return lier(a, a >= 999500 ? 'années' : pl(a, 'an', 'ans'));
}
export const lisse = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function hasard(graine) {          // générateur pseudo-aléatoire reproductible
  let a = graine >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
export function toile(cv) {               // canevas net sur écran haute densité
  const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
  return { g, w, h };
}
// Couleur réellement affichée : light-dark() n'est résolu que sur une propriété de couleur.
export function couleur(n) {
  const e = document.createElement('i'); e.style.color = `var(${n})`; document.body.append(e);
  const c = getComputedStyle(e).color; e.remove(); return c;
}
export const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
